import { useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import {
   Shell, Moon, Sun, Settings2, Globe, Activity, Zap, Send,
   CheckCircle2, Terminal, MousePointer2, Type, Brain, Search,
   FileText, Package, AlertCircle, MessageSquare
} from 'lucide-react';

interface Step {
   step_number: number;
   thought?: string;
   action?: string;
   observation?: string;
   screenshot?: string;
   is_question?: boolean;
}

function App() {
   const [socket, setSocket] = useState<Socket | null>(null);
   const [modelProvider, setModelProvider] = useState('ollama');
   const [modelName, setModelName] = useState('qwen3.5:4b');
   const [apiKey, setApiKey] = useState('');
   const [settingsOpen, setSettingsOpen] = useState(false);
   const [darkMode, setDarkMode] = useState(true);
   const [task, setTask] = useState('');
   const [isRunning, setIsRunning] = useState(false);
   const [status, setStatus] = useState('Ready');
   const [steps, setSteps] = useState<Step[]>([]);
   const viewportRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      const newSocket = io('http://localhost:8000');
      setSocket(newSocket);
      newSocket.on('connect', () => setStatus('Online'));
      newSocket.on('agent_step', (step: Step) => {
         if (step.step_number === 0) setSteps([step]);
         else setSteps((prev) => [...prev, step]);
      });
      newSocket.on('status', (data: { message: string }) => setStatus(data.message));
      newSocket.on('task_result', () => { setIsRunning(false); setStatus('Complete'); });
      newSocket.on('error', (data: { message: string }) => { setIsRunning(false); setStatus(`Error`); });
      return () => { newSocket.close(); };
   }, []);

   const runTask = useCallback(() => {
      if (!socket || !task.trim()) return;
      setSteps([]); setIsRunning(true); setStatus('Processing');
      socket.emit('start_task', { task, model_provider: modelProvider, model_name: modelName, api_key: apiKey, headless: true });
   }, [socket, task, modelProvider, modelName, apiKey]);

   const handleViewportClick = (e: React.MouseEvent) => {
      if (!socket || !viewportRef.current) return;
      const rect = viewportRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      socket.emit('remote_click', { x, y });
   };

   const lastStep = steps[steps.length - 1];

   // Monochrome Architect Palette
   const bg = darkMode ? '#000000' : '#ffffff';
   const card = darkMode ? '#111111' : '#f9fafb';
   const border = darkMode ? '#222222' : '#e5e7eb';
   const text = darkMode ? '#ffffff' : '#000000';
   const subText = darkMode ? '#666666' : '#999999';

   const getActionIcon = (action: string) => {
      if (action.includes('Navigating')) return <Globe size={14} />;
      if (action.includes('Typing')) return <Type size={14} />;
      if (action.includes('Clicking')) return <MousePointer2 size={14} />;
      if (action.includes('Searching')) return <Search size={14} />;
      if (action.includes('Installing')) return <Package size={14} />;
      if (action.includes('Edited')) return <FileText size={14} />;
      return <Activity size={14} />;
   };

   return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: bg, color: text, fontFamily: 'Inter, system-ui, sans-serif', overflow: 'hidden' }}>

         {/* 1. ARCHITECT SIDEBAR */}
         <aside style={{ width: '450px', borderRight: `1px solid ${border}`, display: 'flex', flexDirection: 'column', backgroundColor: card }}>
            <div style={{ padding: '24px 32px', borderBottom: `1px solid ${border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Shell style={{ width: '20px', height: '20px', color: text }} />
                  <b style={{ letterSpacing: '2px', fontWeight: 900, fontSize: '16px' }}>-.-</b>
               </div>
               <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => setDarkMode(!darkMode)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
                     {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
                  <button onClick={() => setSettingsOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>
                     <Settings2 size={18} />
                  </button>
               </div>
            </div>

            {/* ACTION HISTORY LOGS (Gemini UI Inspired) */}
            <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
               <div style={{ marginBottom: '32px' }}>
                  <div style={{ display: 'flex', itemsCenter: 'center', gap: '8px', marginBottom: '16px', fontSize: '12px', fontWeight: 700, color: text }}>
                     <Activity size={14} /> Processes
                  </div>
                  <p style={{ fontSize: '11px', color: subText, marginBottom: '24px' }}>Here are key actions taken for the task:</p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                     {steps.map((s, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '16px' }}>
                           <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                              <div style={{ width: '22px', height: '22px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: border, color: text }}>
                                 {getActionIcon(s.action || "")}
                              </div>
                           </div>
                           <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                                 <span style={{ fontSize: '11px', fontWeight: 600 }}>{s.action}</span>
                                 <CheckCircle2 size={12} style={{ color: '#10b981' }} />
                              </div>
                              {s.thought && (
                                 <div style={{ fontSize: '10px', color: subText, lineHeight: '1.5' }}>
                                    {s.thought.substring(0, 150)}
                                 </div>
                              )}
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {isRunning && (
                  <div style={{ display: 'flex', itemsCenter: 'center', gap: '12px', padding: '16px', borderRadius: '12px', border: `1px solid ${border}`, backgroundColor: bg }}>
                     <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: text, animation: 'pulse 1s infinite' }} />
                     <span style={{ fontSize: '11px', fontWeight: 600 }}>Orcbot is generating...</span>
                  </div>
               )}
            </div>

            {/* INPUT BOX */}
            <div style={{ padding: '32px', borderTop: `1px solid ${border}` }}>
               <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                     type="text" value={task} onChange={(e) => setTask(e.target.value)}
                     placeholder="How can I help you today?"
                     style={{ width: '100%', padding: '18px 60px 18px 20px', borderRadius: '16px', border: `1px solid ${border}`, outline: 'none', backgroundColor: bg, color: text, fontSize: '13px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                     onKeyDown={(e) => e.key === 'Enter' && runTask()}
                  />
                  <button onClick={runTask} style={{ position: 'absolute', right: '12px', backgroundColor: text, border: 'none', borderRadius: '12px', padding: '10px', cursor: 'pointer' }}>
                     <Send size={16} color={bg} />
                  </button>
               </div>
            </div>
         </aside>

         {/* 2. VIEWPORT */}
         <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 40px', borderBottom: `1px solid ${border}`, display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700, letterSpacing: '1px' }}>
               <span style={{ opacity: 0.5 }}>ORCBOT ASSISTANT</span>
               <span style={{ color: text }}>SESSION_{status.toUpperCase()}</span>
            </div>

            <div style={{ flex: 1, padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
               <div
                  ref={viewportRef} onClick={handleViewportClick}
                  style={{ width: '100%', height: '100%', borderRadius: '24px', overflow: 'hidden', border: `1px solid ${border}`, backgroundColor: 'black', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}
               >
                  {lastStep?.screenshot ? (
                     <img src={`data:image/png;base64,${lastStep.screenshot}`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                     <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px', opacity: 0.05 }}>
                        <Shell size={48} color={text} />
                        <span style={{ fontSize: '12px', fontWeight: 900, letterSpacing: '4px' }}>INITIALIZING</span>
                     </div>
                  )}
               </div>
            </div>
         </main>

         {/* 3. SETTINGS */}
         {settingsOpen && (
            <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', justifyContent: 'flex-end' }}>
               <div onClick={() => setSettingsOpen(false)} style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }} />
               <div style={{ position: 'relative', width: '400px', height: '100%', backgroundColor: card, padding: '48px', borderLeft: `1px solid ${border}`, boxShadow: '-10px 0 30px rgba(0,0,0,0.1)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
                     <Settings2 size={24} />
                     <h3 style={{ fontSize: '20px', fontWeight: 900 }}>System</h3>
                  </div>
                  <div style={{ marginBottom: '24px' }}>
                     <label style={{ fontSize: '10px', fontWeight: 800, opacity: 0.4, marginBottom: '8px', display: 'block', textTransform: 'uppercase' }}>Provider</label>
                     <select value={modelProvider} onChange={(e) => setModelProvider(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '12px', backgroundColor: bg, border: `1px solid ${border}`, color: 'inherit' }}>
                        <option value="ollama">Ollama (Local)</option>
                        <option value="gemini">Gemini (Cloud)</option>
                     </select>
                  </div>
                  <div style={{ marginBottom: '40px' }}>
                     <label style={{ fontSize: '10px', fontWeight: 800, opacity: 0.4, marginBottom: '8px', display: 'block', textTransform: 'uppercase' }}>Model ID</label>
                     <input type="text" value={modelName} onChange={(e) => setModelName(e.target.value)} style={{ width: '100%', padding: '14px', borderRadius: '12px', backgroundColor: bg, border: `1px solid ${border}`, color: 'inherit' }} />
                  </div>
                  <button onClick={() => setSettingsOpen(false)} style={{ width: '100%', padding: '16px', backgroundColor: text, color: bg, fontWeight: 900, borderRadius: '14px', cursor: 'pointer', border: 'none' }}>LOCK SETTINGS</button>
               </div>
            </div>
         )}
      </div>
   );
}

export default App;
