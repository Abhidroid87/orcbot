import React, { useState } from 'react';
import { 
  Settings, 
  Cpu, 
  History, 
  Play, 
  Trash2, 
  ChevronRight, 
  Layers, 
  Zap, 
  Globe, 
  Search,
  BookOpen,
  News,
  Download
} from 'lucide-react';

interface SidebarProps {
  modelProvider: string;
  setModelProvider: (v: string) => void;
  modelName: string;
  setModelName: (v: string) => void;
  apiKey: string;
  setApiKey: (v: string) => void;
  darkMode: boolean;
  onRunPreset: (task: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  modelProvider, setModelProvider, 
  modelName, setModelName, 
  apiKey, setApiKey, 
  darkMode,
  onRunPreset
}) => {
  const [activeTab, setActiveTab] = useState<'config' | 'demo' | 'history'>('config');

  const presets = [
    { name: 'AI News Search', task: 'Find the latest news on OpenAI and Gemini from the last 24 hours', icon: <News className="w-4 h-4" /> },
    { name: 'Wikipedia Deep Dive', task: 'Search for "DeepMind" on Wikipedia and summarize their mission', icon: <BookOpen className="w-4 h-4" /> },
    { name: 'Price Comparison', task: 'Search for "NVIDIA RTX 4090" and find the price on Amazon vs Newegg', icon: <Search className="w-4 h-4" /> }
  ];

  return (
    <div className={`flex flex-col h-full border-r transition-colors ${darkMode ? 'bg-[#0A0A0A] border-white/5' : 'bg-gray-50 border-gray-200'}`}>
      
      {/* Sidebar Header */}
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-lg font-black tracking-tighter ${darkMode ? 'text-white' : 'text-black'}`}>SYNAPSE</h1>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold opacity-40 uppercase tracking-widest">v2.0 Beta</span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className={`p-1 rounded-xl flex gap-1 ${darkMode ? 'bg-white/5' : 'bg-gray-200'}`}>
          <button 
            onClick={() => setActiveTab('config')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'config' ? (darkMode ? 'bg-white/10 text-white shadow-xl' : 'bg-white text-black shadow-sm') : 'opacity-40 hover:opacity-100'}`}
          >
            <Settings className="w-3 h-3" /> Config
          </button>
          <button 
            onClick={() => setActiveTab('demo')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'demo' ? (darkMode ? 'bg-white/10 text-white shadow-xl' : 'bg-white text-black shadow-sm') : 'opacity-40 hover:opacity-100'}`}
          >
            <Play className="w-3 h-3" /> Demo
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-4 space-y-8">
        
        {activeTab === 'config' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block">Core Engine</label>
              <select 
                value={modelProvider}
                onChange={(e) => setModelProvider(e.target.value)}
                className={`w-full p-4 rounded-2xl border outline-none text-sm font-bold transition-all ${darkMode ? 'bg-white/5 border-white/5 text-white focus:border-blue-500/50' : 'bg-white border-gray-200 focus:border-blue-500'}`}
              >
                <option value="ollama">Ollama (Local)</option>
                <option value="gemini">Gemini (Cloud)</option>
              </select>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block">Model Sequence</label>
              <input 
                type="text"
                placeholder="e.g. qwen2.5:7b"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className={`w-full p-4 rounded-2xl border outline-none text-sm font-mono transition-all ${darkMode ? 'bg-white/5 border-white/5 text-white focus:border-blue-500/50' : 'bg-white border-gray-200 focus:border-blue-500'}`}
              />
            </div>

            {modelProvider === 'gemini' && (
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block">API Auth Key</label>
                <input 
                  type="password"
                  placeholder="Enter API Key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className={`w-full p-4 rounded-2xl border outline-none text-sm transition-all ${darkMode ? 'bg-white/5 border-white/5 text-white focus:border-blue-500/50' : 'bg-white border-gray-200 focus:border-blue-500'}`}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'demo' && (
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase opacity-40 tracking-widest block">Quick Launch Presets</label>
            <div className="space-y-3">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => onRunPreset(p.task)}
                  className={`w-full p-5 rounded-2xl border text-left group transition-all hover:scale-[1.02] active:scale-95 ${darkMode ? 'bg-white/5 border-white/5 hover:bg-blue-500/10 hover:border-blue-500/20' : 'bg-white border-gray-100 hover:bg-blue-50'}`}
                >
                  <div className="flex items-center gap-3 mb-1">
                    <div className="text-blue-500">{p.icon}</div>
                    <span className={`text-xs font-black ${darkMode ? 'text-white' : 'text-black'}`}>{p.name}</span>
                  </div>
                  <p className={`text-[10px] opacity-40 leading-relaxed font-bold`}>{p.task.substring(0, 45)}...</p>
                </button>
              ))}
            </div>
            
            <div className={`mt-8 p-5 rounded-2xl border border-dashed ${darkMode ? 'border-white/10 bg-white/5' : 'border-gray-300 bg-gray-50'}`}>
               <div className="flex items-center gap-2 mb-2 text-green-500">
                  <Download className="w-3 h-3" />
                  <span className="text-[10px] font-black uppercase">Auto-Archive Active</span>
               </div>
               <p className="text-[9px] opacity-40 font-bold leading-relaxed">
                 All successful sessions are saved to /history. Use these files to replay your demo if the network is unstable.
               </p>
            </div>
          </div>
        )}
      </div>

      <div className="p-8">
        <div className={`p-4 rounded-2xl flex items-center gap-4 ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
             <Cpu className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex-1">
             <div className="flex items-center justify-between">
                <span className={`text-[10px] font-black uppercase ${darkMode ? 'text-white' : 'text-black'}`}>System OK</span>
                <span className="text-[10px] font-bold text-green-500">100%</span>
             </div>
             <div className={`w-full h-1 rounded-full mt-1 ${darkMode ? 'bg-white/10' : 'bg-gray-200'}`}>
                <div className="w-full h-full bg-green-500 rounded-full" />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
