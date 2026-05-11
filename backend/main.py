import os
import asyncio
import base64
import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import socketio
from .schemas import AgentTask, AgentStep
from .agent_manager import AgentManager
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Socket.io setup
sio = socketio.AsyncServer(async_mode='asgi', cors_allowed_origins='*')
socket_app = socketio.ASGIApp(sio, app)

# Agent manager
async def on_agent_step(step: AgentStep):
    await sio.emit('agent_step', step.model_dump())

agent_manager = AgentManager(step_callback=on_agent_step)

@sio.event
async def connect(sid, environ):
    print(f"Client connected: {sid}")
    # Initialize browser immediately for "Playground" feel
    asyncio.create_task(agent_manager.ensure_browser_active(sid))

@sio.on('remote_click')
async def handle_remote_click(sid, data):
    # data: { x: float, y: float } (0-1 range)
    try:
        if agent_manager.browser:
            # We need to access the playwright page directly
            # This is a bit of a hack but necessary for "Playground" mode
            if hasattr(agent_manager.browser, 'playwright_browser') and agent_manager.browser.playwright_browser:
                contexts = agent_manager.browser.playwright_browser.contexts
                if contexts and contexts[0].pages:
                    page = contexts[0].pages[0]
                    viewport = page.viewport_size or {'width': 1280, 'height': 720}
                    pixel_x = data['x'] * viewport['width']
                    pixel_y = data['y'] * viewport['height']
                    await page.mouse.click(pixel_x, pixel_y)
                    
                    # Force a screenshot update
                    state = await page.screenshot()
                    screenshot_b64 = base64.b64encode(state).decode('utf-8')
                    await sio.emit('agent_step', {'screenshot': screenshot_b64}, to=sid)
    except Exception as e:
        print(f"Remote click error: {e}")

@sio.event
async def disconnect(sid):
    print(f"Client disconnected: {sid}")

@sio.event
async def start_task(sid, data):
    print(f"Starting task for {sid}: {data}")
    try:
        task_data = AgentTask(**data)
        await sio.emit('status', {'message': 'Agent started...'}, to=sid)
        
        result = await agent_manager.run_task(task_data)
        
        await sio.emit('status', {'message': 'Task completed!'}, to=sid)
        await sio.emit('task_result', {'history': str(result)}, to=sid)
    except Exception as e:
        print(f"Error running task: {e}")
        await sio.emit('error', {'message': str(e)}, to=sid)

if __name__ == "__main__":
    uvicorn.run(socket_app, host="0.0.0.0", port=8000)
