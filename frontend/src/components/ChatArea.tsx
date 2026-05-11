import React from 'react';
import { Send, Zap } from 'lucide-react';

interface ChatAreaProps {
  task: string;
  setTask: (v: string) => void;
  onRun: () => void;
  isRunning: boolean;
  status: string;
  activeColor: string;
  darkMode: boolean;
}

const ChatArea: React.FC<ChatAreaProps> = ({ task, setTask, onRun, isRunning, darkMode }) => {
  return (
    <div className="relative">
      <div className="relative flex items-center group">
        <div className={`absolute left-5 transition-colors ${isRunning ? 'text-blue-500 animate-pulse' : 'opacity-20 group-hover:opacity-40'}`}>
           <Zap className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          placeholder="Sync new task..."
          className={`w-full border-none rounded-2xl py-5 pl-12 pr-14 text-sm transition-all focus:ring-2 focus:ring-blue-500/20 font-medium ${
            darkMode 
            ? 'bg-black text-white placeholder-white/20' 
            : 'bg-[#f3f4f6] text-black placeholder-[#9ca3af]'
          }`}
          disabled={isRunning}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              onRun();
            }
          }}
        />
        <button
          onClick={onRun}
          disabled={isRunning || !task.trim()}
          className={`absolute right-3 w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
            isRunning 
            ? 'bg-blue-500/10' 
            : 'bg-blue-500 text-white shadow-lg shadow-blue-500/20 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:bg-[#9ca3af] disabled:shadow-none'
          }`}
        >
          {isRunning ? (
             <div className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          ) : (
             <Send className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export default ChatArea;
