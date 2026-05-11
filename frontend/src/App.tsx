import { useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

interface Step {
  step_number: number;
  thought?: string;
  action?: string;
  observation?: string;
  screenshot?: string;
}

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [modelProvider, setModelProvider] = useState('ollama');
  const [modelName, setModelName] = useState('qwen3.5:4b');
  const [apiKey, setApiKey] = useState('');
  const [task, setTask] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState('Idle');
  const [steps, setSteps] = useState<Step[]>([]);
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:8000');
    setSocket(newSocket);
    newSocket.on('connect', () => setStatus('Ready'));
    newSocket.on('agent_step', (step: Step) => {
       if (step.step_number === 0) setSteps([step]);
       else setSteps((prev) => [...prev, step]);
    });
    newSocket.on('status', (data: { message: string }) => setStatus(data.message));
    newSocket.on('task_result', () => { setIsRunning(false); setStatus('Complete'); });
    newSocket.on('error', (data: { message: string }) => { setIsRunning(false); setStatus('Error'); });
    return () => { newSocket.close(); };
  }, []);

  const runTask = () => {
    if (!socket || !task.trim()) return;
    setSteps([]);
    setIsRunning(true);
    setStatus('Running');
    socket.emit('start_task', { task, model_provider: modelProvider, model_name: modelName, api_key: apiKey });
  };

  const handleViewportClick = (e: React.MouseEvent) => {
    if (!socket || !viewportRef.current) return;
    const rect = viewportRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    socket.emit('remote_click', { x, y });
  };

  const lastStep = steps[steps.length - 1];

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#111', color: '#fff' }}>
      <div style={{ width: '400px', padding: '20px', borderRight: '1px solid #333', overflowY: 'auto' }}>
        <h2>Agent Control</h2>
        <div style={{ marginBottom: '20px' }}>
          <label>Task: </label>
          <input 
            style={{ width: '100%', padding: '10px', background: '#222', border: '1px solid #444', color: '#fff' }}
            value={task} onChange={(e) => setTask(e.target.value)} 
          />
          <button onClick={runTask} style={{ marginTop: '10px', padding: '10px 20px', cursor: 'pointer' }}>RUN TASK</button>
        </div>
        <hr />
        <h3>Reasoning Logs</h3>
        {steps.map((s, i) => (
          <div key={i} style={{ fontSize: '12px', marginBottom: '10px', borderBottom: '1px solid #222' }}>
            <b>Step {s.step_number}</b>: {s.action}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, padding: '20px', position: 'relative' }}>
        <h3>Browser Viewport ({status})</h3>
        <div 
          ref={viewportRef} onClick={handleViewportClick}
          style={{ width: '100%', height: 'calc(100% - 60px)', background: '#000', borderRadius: '8px', overflow: 'hidden' }}
        >
          {lastStep?.screenshot && (
            <img src={`data:image/png;base64,${lastStep.screenshot}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
