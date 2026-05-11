from browser_use import Agent, Browser
from browser_use import ChatOllama
import asyncio

async def run_agent():
    browser = Browser(headless=False)
    llm = ChatOllama(model="qwen3:4b", host="http://localhost:11434")
    agent = Agent(task="Open Youtube and search on how we can fix the paper plag", llm=llm, browser=browser)
    history = await agent.run()
    return history

if __name__ == "__main__":
    result = asyncio.run(run_agent())
    print(result)
