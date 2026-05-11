import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CheckCircle2, Terminal, Globe, MousePointer2, Type, Brain, Activity, Cpu } from 'lucide-react';

interface Step {
  step_number: number;
  thought?: string;
  action?: string;
  observation?: string;
  screenshot?: string;
}

interface ReasoningPanelProps {
  steps: Step[];
  currentTask: string;
  activeColor: string;
  darkMode: boolean;
}

const ReasoningPanel: React.FC<ReasoningPanelProps> = ({ steps, currentTask, darkMode }) => {
  const [expandedSteps, setExpandedSteps] = useState<number[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [steps]);

  const toggleStep = (num: number) => {
    setExpandedSteps(prev => 
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num]
    );
  };

  const formatAction = (actionStr: string) => {
    if (!actionStr || actionStr === "Orchestrating...") return { icon: <Activity className="w-3 h-3" />, text: actionStr };
    if (actionStr.includes('navigate')) {
      return { icon: <Globe className="w-3 h-3" />, text: "Navigating to URL" };
    }
    if (actionStr.includes('click')) return { icon: <MousePointer2 className="w-3 h-3" />, text: `Clicking Element` };
    if (actionStr.includes('input') || actionStr.includes('type')) {
      return { icon: <Type className="w-3 h-3" />, text: `Typing Text` };
    }
    return { icon: <Terminal className="w-3 h-3" />, text: "Processing..." };
  };

  const masterPlan = useMemo(() => {
    if (steps.length > 0 && steps[0].thought) {
      const thought = steps[0].thought;
      return thought.split('\n').filter(l => l.trim().match(/^\d\.|^-|Step/i)).slice(0, 4);
    }
    return null;
  }, [steps]);

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors ${darkMode ? 'bg-[#0D0D0D]' : 'bg-gray-50'}`}>
      
      <div className="p-6 pb-2 space-y-6 flex-1 overflow-y-auto">
        <div className={`p-4 rounded-xl border ${darkMode ? 'bg-white/5 border-white/10 text-white/80' : 'bg-white border-gray-200 text-gray-700'} text-xs font-medium`}>
          {currentTask || "Standing by..."}
        </div>

        {masterPlan && (
          <div className={`p-4 rounded-xl border ${darkMode ? 'bg-blue-500/5 border-blue-500/20' : 'bg-blue-50 border-blue-200'}`}>
            <div className="flex items-center gap-2 mb-3 text-blue-500 text-[10px] font-black uppercase tracking-widest">
              <Brain className="w-3 h-3" /> Master Strategy
            </div>
            <div className="space-y-2">
              {masterPlan.map((p, i) => (
                <div key={i} className="flex gap-2 text-[11px] font-bold opacity-70">
                  <span className="text-blue-500">0{i+1}</span>
                  <span className={darkMode ? 'text-white' : 'text-blue-900'}>{p.replace(/^\d\.\s*/, '')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {steps.map((step, idx) => {
            if (step.step_number === 0) return null;
            const isLast = idx === steps.length - 1;
            const formatted = formatAction(step.action || "");
            const isExpanded = expandedSteps.includes(step.step_number) || isLast;

            return (
              <div key={idx} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isLast ? 'bg-blue-500' : 'bg-green-500/20'}`}>
                    {isLast ? <Activity className="w-3 h-3 text-white" /> : <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />}
                  </div>
                  {!isLast && <div className={`w-0.5 flex-1 my-1 ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`} />}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between cursor-pointer" onClick={() => toggleStep(step.step_number)}>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold opacity-30 uppercase tracking-tighter">Step {step.step_number}</span>
                      <span className={`text-xs font-black ${darkMode ? 'text-white/90' : 'text-gray-800'}`}>
                        {formatted.text}
                      </span>
                    </div>
                  </div>
                  {isExpanded && (
                    <div className="mt-2 space-y-2">
                      {step.thought && (
                        <div className={`text-[10px] p-3 rounded-lg italic border ${darkMode ? 'bg-white/5 border-white/5 text-white/40' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                          "{step.thought.substring(0, 200)}..."
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`h-40 border-t flex flex-col ${darkMode ? 'bg-black border-white/10' : 'bg-gray-900 border-gray-800'}`}>
        <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between">
           <div className="flex items-center gap-2 text-[9px] font-black uppercase text-white/40">
              <Cpu className="w-3 h-3" /> System Kernel
           </div>
        </div>
        <div className="flex-1 p-4 font-mono text-[9px] overflow-y-auto space-y-1 custom-scrollbar">
           {steps.slice(-5).map((s, i) => (
             <div key={i} className="flex gap-2">
                <span className="text-green-500/50">[{new Date().toLocaleTimeString()}]</span>
                <span className="text-blue-400">INFO</span>
                <span className="text-white/70">AGENT_EXEC: {s.action?.substring(0, 30)}...</span>
             </div>
           ))}
           <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
};

export default ReasoningPanel;
