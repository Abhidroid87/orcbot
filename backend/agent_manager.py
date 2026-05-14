import os
import json
import asyncio
import base64
import logging
import re
from datetime import datetime
from typing import Optional, Callable, Any
from browser_use import Agent, Browser, ChatGoogle, ChatOllama
from .schemas import AgentTask, AgentStep

logger = logging.getLogger(__name__)

class AgentManager:
    def __init__(self, step_callback: Callable[[AgentStep], Any]):
        self.step_callback = step_callback
        self.browser = None
        self.browser_context = None
        self.current_session_history = []
        os.makedirs("history", exist_ok=True)

    async def ensure_browser_active(self, sid):
        try:
            if not self.browser:
                self.browser = Browser()
                # Try to create a context, if it fails, the browser might manage it differently
                try:
                    self.browser_context = await self.browser.new_context()
                except AttributeError:
                    self.browser_context = self.browser
                
                page = await self.browser_context.get_current_page()
                await page.goto("https://www.google.com")
                
                new_state = await page.screenshot()
                screenshot_b64 = base64.b64encode(new_state).decode('utf-8')
                initial_step = AgentStep(
                    step_number=0,
                    thought="Orcbot Core Online. Abyssal systems active.",
                    action="Ready",
                    observation="Ready",
                    screenshot=screenshot_b64
                )
                await self._emit_step(initial_step)
        except Exception as e:
            logger.error(f"Playground initialization failed: {e}")

    async def _emit_step(self, step):
        if asyncio.iscoroutinefunction(self.step_callback):
            await self.step_callback(step)
        else:
            self.step_callback(step)

    def _clean_action_string(self, action_obj: Any) -> str:
        s = str(action_obj)
        if 'navigate' in s.lower():
            url_match = re.search(r"url='([^']+)'", s)
            return f"Navigating to {url_match.group(1)}" if url_match else "Navigating..."
        if 'click' in s.lower():
            return "Clicking UI Element"
        if 'input' in s.lower() or 'type' in s.lower():
            text_match = re.search(r"text='([^']+)'", s)
            return f"Inputting: \"{text_match.group(1)}\"" if text_match else "Inputting..."
        if 'search' in s.lower():
            return "Searching the Abyss"
        return "Thinking..."

    async def run_task(self, task_data: AgentTask):
        self.current_session_history = []
        
        # INCREASED TIMEOUT for local models
        timeout = 300.0 
        
        if task_data.model_provider == 'gemini':
            llm = ChatGoogle(model=task_data.model_name, api_key=task_data.api_key)
        elif task_data.model_provider == 'ollama':
            # Use 'host' instead of 'base_url' for compatibility
            llm = ChatOllama(
                model=task_data.model_name, 
                host="http://localhost:11434", 
                timeout=timeout
            )
        else:
            raise ValueError(f"Unsupported provider")

        if not self.browser:
            await self.ensure_browser_active("default")
        
        # SMART WRAPPER: Force the agent to follow human logic
        chat_keywords = ['hi', 'hello', 'who are you', 'what can you do', 'how are you']
        is_chat_only = any(kw in task_data.task.lower() for kw in chat_keywords) and len(task_data.task.split()) < 10

        enhanced_task = task_data.task
        if is_chat_only:
            enhanced_task = f"Answer this query directly without using the browser: {task_data.task}"
        else:
            # ENFORCE GOOGLE SEARCH for discovery (prevents dumb guessing)
            enhanced_task = f"1. Use Google to search for: {task_data.task}. 2. Open relevant links. 3. Finalize answer."

        async def on_step(state: Any, output: Any, step_number: int):
            thought = output.thinking if hasattr(output, 'thinking') else ""
            raw_actions = output.action if hasattr(output, 'action') else []
            clean_actions = [self._clean_action_string(a) for a in raw_actions]
            action_str = " | ".join(clean_actions) if clean_actions else "Analyzing state..."
            observation = output.evaluation_previous_goal if (hasattr(output, 'evaluation_previous_goal') and output.evaluation_previous_goal) else f"URL: {state.url}"
            
            screenshot_b64 = None
            if hasattr(state, 'screenshot') and state.screenshot:
                screenshot_b64 = base64.b64encode(state.screenshot).decode('utf-8') if not isinstance(state.screenshot, str) else state.screenshot

            step = AgentStep(
                step_number=step_number,
                thought=thought,
                action=action_str,
                observation=observation,
                screenshot=screenshot_b64
            )
            self.current_session_history.append(step.model_dump())
            await self._emit_step(step)

        agent = Agent(
            task=enhanced_task,
            llm=llm,
            browser_context=self.browser_context, 
            register_new_step_callback=on_step,
            use_thinking=True,
            enable_planning=True,
            # THE "ANTI-AMNESIA" SYSTEM PROMPT
            extend_system_message="""
            ORCBOT OPERATIONAL PROTOCOL:
            1. PERSISTENCE: At the start of every step, recap what you just did and what you still need to find. 
            2. NO GUESSING: Never type a URL directly unless specifically told. Always use a search engine to discover links.
            3. STAGNATION CHECK: If an action fails (e.g., page didn't change), do NOT repeat it. Try a different approach or scroll down.
            4. ASSISTANT MODE: If the user is just chatting, do not open the browser.
            5. ARCHIVE: If you find the answer, stop immediately and summarize it clearly.
            """
        )

        try:
            # Added long timeout for the entire run
            result = await agent.run(max_steps=25)
            self.save_session_to_file(task_data.task)
            return result
        except Exception as e:
            logger.error(f"Agent Run Error: {e}")
            raise e

    def save_session_to_file(self, task_name: str):
        try:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            with open(f"history/session_{timestamp}.json", "w") as f:
                json.dump({"task": task_name, "steps": self.current_session_history}, f, indent=2)
        except: pass

    async def close(self):
        if self.browser:
            await self.browser.close()
