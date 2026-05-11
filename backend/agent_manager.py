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
                self.browser_context = await self.browser.new_context()
                page = await self.browser_context.get_current_page()
                await page.goto("https://www.google.com")
                
                new_state = await page.screenshot()
                screenshot_b64 = base64.b64encode(new_state).decode('utf-8')
                initial_step = AgentStep(
                    step_number=0,
                    thought="Orcbot Initialized.",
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
        """Translates ugly Pydantic strings into human-readable text."""
        s = str(action_obj)
        if 'navigate' in s.lower():
            url_match = re.search(r"url='([^']+)'", s)
            return f"Navigating to {url_match.group(1)}" if url_match else "Navigating..."
        if 'click' in s.lower():
            return "Clicking on page element"
        if 'input' in s.lower() or 'type' in s.lower():
            text_match = re.search(r"text='([^']+)'", s)
            return f"Typing: \"{text_match.group(1)}\"" if text_match else "Typing..."
        if 'search' in s.lower():
            return "Searching the web"
        return "Thinking..."

    async def run_task(self, task_data: AgentTask):
        self.current_session_history = []
        
        if task_data.model_provider == 'gemini':
            llm = ChatGoogle(model=task_data.model_name, api_key=task_data.api_key)
        elif task_data.model_provider == 'ollama':
            llm = ChatOllama(model=task_data.model_name, host="http://localhost:11434", timeout=300.0)
        else:
            raise ValueError(f"Unsupported provider")

        if not self.browser:
            await self.ensure_browser_active("default")
        
        # PRE-PROCESSING: Check if it's just a chat query
        chat_keywords = ['hi', 'hello', 'who are you', 'what can you do', 'how are you']
        is_chat_only = any(kw in task_data.task.lower() for kw in chat_keywords) and len(task_data.task.split()) < 10

        enhanced_task = task_data.task
        if is_chat_only:
            enhanced_task = f"Respond directly to this query without using the browser: {task_data.task}"
        else:
            enhanced_task = f"1. Search Google for: {task_data.task}. 2. Navigate naturally like a human. 3. Summarize findings."

        async def on_step(state: Any, output: Any, step_number: int):
            # Extract clean reasoning
            thought = output.thinking if hasattr(output, 'thinking') else ""
            
            # Clean up the "Gibberish" actions
            raw_actions = output.action if hasattr(output, 'action') else []
            clean_actions = [self._clean_action_string(a) for a in raw_actions]
            action_str = " | ".join(clean_actions) if clean_actions else "Thinking..."

            observation = output.evaluation_previous_goal if (hasattr(output, 'evaluation_previous_goal') and output.evaluation_previous_goal) else f"Viewing: {state.url}"
            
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
            extend_system_message="""
            ASSISTANT PROTOCOL:
            1. You are a helpful, professional AI Assistant (Orcbot).
            2. If a task is underspecified or you are unsure of the next move, STOP and ask the user for clarification.
            3. In your 'Thinking' field, always maintain a professional, helpful tone.
            4. If you have completed the task, summarize your findings clearly for the user.
            5. Always start with a high-level plan.
            """
        )

        try:
            result = await agent.run()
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
