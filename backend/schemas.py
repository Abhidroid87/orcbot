from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class AgentTask(BaseModel):
    task: str
    model_provider: str  # 'ollama' or 'gemini'
    model_name: str
    api_key: Optional[str] = None
    headless: bool = False

class AgentStep(BaseModel):
    step_number: int
    thought: Optional[str] = None
    action: Optional[str] = None
    observation: Optional[str] = None
    screenshot: Optional[str] = None  # Base64 encoded screenshot
