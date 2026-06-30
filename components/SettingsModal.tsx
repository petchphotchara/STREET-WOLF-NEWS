
import React, { useState, useEffect } from 'react';
import { SystemSettings, ProviderSetting, DataMode, DataStrategy, CacheStrategy, ScoringWeights, ScoreConfig } from '../types';
import { settingsService } from '../services/settingsService';
import { X, Save, Layers, Zap, Database, Clock, DollarSign, Globe, Activity, TrendingUp, MoveUp, MoveDown, ToggleRight, ToggleLeft, Newspaper, Signal, Plus, Trash2, ShieldCheck, Download, Upload, RotateCcw, Terminal } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TABS = ['General', 'Data Channels', 'Scoring Logic', 'Trust Network', 'Filters', 'Debug'];
const SCORING_CONTEXTS = ['Dashboard', 'Topic Search', 'Ticker Deep Dive'];

// Logic Groups for UI Organization
const GROUP_TRIGGERS = ['earnings', 'mergers', 'macro', 'regulatory', 'partnership', 'layoffs', 'upgrade'];
const GROUP_BOOSTERS = ['source', 'recency', 'impact', 'relevance'];

type UpdateFn = (section: keyof SystemSettings, key: string, value: any) => void;

// --- SUB COMPONENTS ---

const GeneralTab: React.FC<{ settings: SystemSettings, updateSetting: UpdateFn, updateCache: (k: keyof CacheStrategy, v: number) => void }> = ({ settings, updateSetting, updateCache }) => (
    <div className="space-y-8 animate-fadeIn">
        {/* Fetch Config */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Zap size={18} className="text-yellow-500" /> API Pipeline Config</h3>
            <div>
                <div className="flex justify-between mb-2">
                    <div className="flex flex-col">
                        <label className="text-sm font-bold text-slate-300">News Fetch Limit (Batch Size)</label>
                        <span className="text-[10px] text-slate-500">Controls data depth. Higher = slower but deeper.</span>
                    </div>
                    <span className="text-2xl font-mono text-white">{settings.system.newsFetchLimit}</span>
                </div>
                <input 
                    type="range" min="10" max="100" step="10"
                    value={settings.system.newsFetchLimit}
                    onChange={(e) => updateSetting('system', 'newsFetchLimit', Number(e.target.value))}
                    className="w-full accent-yellow-500 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-600 mt-1">
                    <span>MIN (10)</span>
                    <span>MAX (100)</span>
                </div>
            </div>
        </div>

        {/* Cache Config */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Database size={18} className="text-blue-500" /> Cache Strategy</h3>
            <p className="text-xs text-slate-500 mb-6 font-mono">ADJUST DATA PERSISTENCE TTL (TIME-TO-LIVE).</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Price Cache */}
                <div className="bg-black/40 p-4 rounded-lg border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-green-400">
                        <DollarSign size={16} />
                        <span className="font-bold text-sm">Prices</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                        <Clock size={12} className="text-slate-500" />
                        <span className="text-2xl font-mono text-white">{settings.system.cacheStrategy.prices}</span>
                        <span className="text-xs text-slate-500">mins</span>
                    </div>
                    <input 
                        type="range" min="1" max="60" step="1"
                        value={settings.system.cacheStrategy.prices}
                        onChange={(e) => updateCache('prices', Number(e.target.value))}
                        className="w-full accent-green-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                {/* News Cache */}
                <div className="bg-black/40 p-4 rounded-lg border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-indigo-400">
                        <Globe size={16} />
                        <span className="font-bold text-sm">News Feed</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                        <Clock size={12} className="text-slate-500" />
                        <span className="text-2xl font-mono text-white">{settings.system.cacheStrategy.news}</span>
                        <span className="text-xs text-slate-500">mins</span>
                    </div>
                    <input 
                        type="range" min="5" max="240" step="5"
                        value={settings.system.cacheStrategy.news}
                        onChange={(e) => updateCache('news', Number(e.target.value))}
                        className="w-full accent-indigo-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                {/* Macro Cache */}
                <div className="bg-black/40 p-4 rounded-lg border border-slate-800">
                    <div className="flex items-center gap-2 mb-2 text-pink-400">
                        <Activity size={16} />
                        <span className="font-bold text-sm">Macro Data</span>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                        <Clock size={12} className="text-slate-500" />
                        <span className="text-2xl font-mono text-white">
                            {settings.system.cacheStrategy.macro >= 24 
                                ? Math.floor(settings.system.cacheStrategy.macro / 24) 
                                : settings.system.cacheStrategy.macro}
                        </span>
                        <span className="text-xs text-slate-500">
                            {settings.system.cacheStrategy.macro >= 24 ? 'days' : 'hours'}
                        </span>
                    </div>
                    <input 
                        type="range" min="1" max="168" step="1"
                        value={settings.system.cacheStrategy.macro}
                        onChange={(e) => updateCache('macro', Number(e.target.value))}
                        className="w-full accent-pink-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="text-[9px] text-slate-600 mt-1 text-center font-mono">1 DAY = 24H</div>
                </div>
            </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">System Utilities</h3>
            <div className="flex items-center gap-2">
                <input 
                    type="checkbox" 
                    checked={settings.system.debugMode}
                    onChange={(e) => updateSetting('system', 'debugMode', e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-800 border-slate-600 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-slate-300 font-mono">ENABLE_DEBUG_VIEW (SHOW RAW JSON LOGS)</span>
            </div>
        </div>
    </div>
);

const DataChannelsTab: React.FC<{ 
    settings: SystemSettings, 
    updateStrategy: (key: keyof DataStrategy, mode: DataMode) => void, 
    toggleProvider: (id: string) => void,
    moveProvider: (idx: number, dir: 1 | -1) => void 
}> = ({ settings, updateStrategy, toggleProvider, moveProvider }) => (
    <div className="space-y-8 animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
            <div>
                <h3 className="text-xl font-bold text-white">Data Strategy</h3>
                <p className="text-xs text-slate-400 font-mono">CONFIGURE DATA ACQUISITION PIPELINES.</p>
            </div>
            <div className="flex gap-2">
                <span className="px-2 py-1 bg-green-500/10 text-green-400 text-[10px] rounded border border-green-500/30 font-mono">API: FAST</span>
                <span className="px-2 py-1 bg-purple-500/10 text-purple-400 text-[10px] rounded border border-purple-500/30 font-mono">ORACLE: AI SEARCH</span>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Indices Strategy */}
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><TrendingUp size={20}/></div>
                    <div>
                        <h4 className="font-bold text-slate-200">Indices & Sidebar</h4>
                        <p className="text-[10px] text-slate-500 font-mono">S&P 500, BTC, GOLD</p>
                    </div>
                </div>
                <div className="flex gap-1 bg-black rounded-lg p-1 border border-slate-800">
                    {(['HYBRID', 'API', 'ORACLE'] as DataMode[]).map(mode => (
                        <button 
                            key={mode}
                            onClick={() => updateStrategy('indices', mode)}
                            className={`flex-1 py-1.5 text-[10px] font-mono font-bold rounded transition-all
                                ${settings.dataStrategy.indices === mode ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}
                            `}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* News Strategy */}
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400"><Globe size={20}/></div>
                    <div>
                        <h4 className="font-bold text-slate-200">News Intelligence</h4>
                        <p className="text-[10px] text-slate-500 font-mono">DASHBOARD & SEARCH</p>
                    </div>
                </div>
                <div className="flex gap-1 bg-black rounded-lg p-1 border border-slate-800">
                    {(['HYBRID', 'API', 'ORACLE'] as DataMode[]).map(mode => (
                        <button 
                            key={mode}
                            onClick={() => updateStrategy('news', mode)}
                            className={`flex-1 py-1.5 text-[10px] font-mono font-bold rounded transition-all
                                ${settings.dataStrategy.news === mode ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}
                            `}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Assets Strategy */}
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-500/20 rounded-lg text-green-400"><DollarSign size={20}/></div>
                    <div>
                        <h4 className="font-bold text-slate-200">Asset Quotes</h4>
                        <p className="text-[10px] text-slate-500 font-mono">PRICES, VOLUME, CAP</p>
                    </div>
                </div>
                <div className="flex gap-1 bg-black rounded-lg p-1 border border-slate-800">
                    {(['HYBRID', 'API', 'ORACLE'] as DataMode[]).map(mode => (
                        <button 
                            key={mode}
                            onClick={() => updateStrategy('assets', mode)}
                            className={`flex-1 py-1.5 text-[10px] font-mono font-bold rounded transition-all
                                ${settings.dataStrategy.assets === mode ? 'bg-green-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}
                            `}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {/* Macro & Sentiment */}
            <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-xl flex flex-col justify-between">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400"><Activity size={20}/></div>
                    <div>
                        <h4 className="font-bold text-slate-200">Macro & Sentiment</h4>
                        <p className="text-[10px] text-slate-500 font-mono">FED, CPI, FEAR/GREED</p>
                    </div>
                </div>
                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Macro Data</span>
                        <div className="flex gap-1 bg-black rounded p-0.5 border border-slate-800">
                            {(['HYBRID', 'ORACLE'] as DataMode[]).map(mode => (
                                <button key={mode} onClick={() => updateStrategy('macro', mode)} className={`px-2 py-0.5 rounded ${settings.dataStrategy.macro === mode ? 'bg-pink-600 text-white' : 'text-slate-500'}`}>{mode}</button>
                            ))}
                        </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Fear & Greed</span>
                        <div className="flex gap-1 bg-black rounded p-0.5 border border-slate-800">
                            {(['HYBRID', 'ORACLE'] as DataMode[]).map(mode => (
                                <button key={mode} onClick={() => updateStrategy('fearGreed', mode)} className={`px-2 py-0.5 rounded ${settings.dataStrategy.fearGreed === mode ? 'bg-pink-600 text-white' : 'text-slate-500'}`}>{mode}</button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Providers List */}
        <div className="mt-8 border-t border-slate-800 pt-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">API Supply Chain</h3>
                <p className="text-xs font-mono text-slate-500">PRIORITY QUEUE</p>
            </div>
            <div className="space-y-3">
                {settings.providers.map((provider, idx) => (
                    <div key={provider.id} className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${provider.enabled ? 'bg-slate-900/80 border-slate-700' : 'bg-slate-900/30 border-slate-800 opacity-60'}`}>
                        <div className="flex flex-col gap-1">
                            <button onClick={() => moveProvider(idx, -1)} disabled={idx === 0} className="text-slate-500 hover:text-white disabled:opacity-30"><MoveUp size={14} /></button>
                            <button onClick={() => moveProvider(idx, 1)} disabled={idx === settings.providers.length - 1} className="text-slate-500 hover:text-white disabled:opacity-30"><MoveDown size={14} /></button>
                        </div>
                        
                        <div className="flex-1">
                            <div className="flex items-center gap-3">
                                <h4 className="font-bold text-white text-sm">{provider.name}</h4>
                                <span className="text-[10px] font-mono bg-slate-800 text-cyan-400 px-2 py-0.5 rounded">PRIORITY {idx + 1}</span>
                            </div>
                            <p className="text-[10px] text-slate-500">{provider.limitDesc}</p>
                        </div>

                        <button onClick={() => toggleProvider(provider.id)} className={`text-2xl transition-colors ${provider.enabled ? 'text-green-500' : 'text-slate-600'}`}>
                            {provider.enabled ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const ScoringLogicTab: React.FC<{ 
    activeContext: string, 
    setActiveContext: (c: string) => void, 
    config: ScoreConfig, 
    customSignals: {term:string, score:number}[],
    updateWeight: (ctx: string, key: string, val: number) => void,
    updateThreshold: (ctx: string, val: number) => void,
    addSignal: (term: string, score: number) => void,
    removeSignal: (idx: number) => void
}> = ({ activeContext, setActiveContext, config, customSignals, updateWeight, updateThreshold, addSignal, removeSignal }) => {
    const [term, setTerm] = useState('');
    const [score, setScore] = useState(10);

    const renderSlider = (key: string, val: number, color: string) => (
        <div key={key} className="mb-4">
            <div className="flex justify-between mb-1.5 items-center">
                <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">{key.replace(/([A-Z])/g, ' $1').trim()}</label>
                <span className={`text-xs font-bold ${color}`}>+{val} pts</span>
            </div>
            <input 
                type="range" min="0" max="100" step="5"
                value={val}
                onChange={(e) => updateWeight(activeContext, key, Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                style={{ accentColor: color.replace('text-', '').replace('-400', '') }}
            />
        </div>
    );

    return (
        <div className="space-y-8 animate-fadeIn">
            {/* Context Switcher */}
            <div className="flex bg-black rounded-lg p-1 border border-slate-800 mb-6">
                {SCORING_CONTEXTS.map(ctx => (
                    <button
                        key={ctx}
                        onClick={() => setActiveContext(ctx)}
                        className={`flex-1 py-2 text-xs font-bold font-mono rounded transition-all uppercase
                            ${activeContext === ctx 
                                ? 'bg-blue-600 text-white shadow shadow-blue-500/20' 
                                : 'text-slate-500 hover:text-slate-300'
                            }`}
                    >
                        {ctx}
                    </button>
                ))}
            </div>

            <div className="flex justify-between items-center mb-4 px-1">
                <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        {activeContext} Algorithm
                    </h3>
                    <p className="text-[10px] font-mono text-slate-500">TUNING WEIGHTS FOR {activeContext.toUpperCase()}</p>
                </div>
                <div className="text-right">
                    <div className="text-[10px] font-mono text-slate-400 mb-1">STRICTNESS THRESHOLD</div>
                    <div className="flex items-center gap-2 justify-end">
                        <input 
                            type="number" 
                            value={config.minScoreThreshold}
                            onChange={(e) => updateThreshold(activeContext, Number(e.target.value))}
                            className="w-12 bg-black border border-slate-700 rounded text-center text-sm text-white"
                        />
                        <span className="text-xs text-slate-500">/ 100</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Group 1: Content Triggers */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4 text-blue-400">
                        <Newspaper size={18} />
                        <h4 className="font-bold text-sm uppercase tracking-wider">Content Triggers</h4>
                    </div>
                    <div className="space-y-4">
                        {GROUP_TRIGGERS.map(key => {
                            const val = config.weights[key as keyof ScoringWeights];
                            return renderSlider(key, val, 'text-blue-400');
                        })}
                    </div>
                </div>

                {/* Group 2: Signal Boosters */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
                    <div className="flex items-center gap-2 mb-4 text-purple-400">
                        <Signal size={18} />
                        <h4 className="font-bold text-sm uppercase tracking-wider">Signal Boosters</h4>
                    </div>
                    <div className="space-y-4">
                        {GROUP_BOOSTERS.map(key => {
                            const val = config.weights[key as keyof ScoringWeights];
                            return renderSlider(key, val, 'text-purple-400');
                        })}
                    </div>
                </div>
            </div>

            {/* Signal Injection */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mt-4">
                <h3 className="text-lg font-bold text-white mb-4">Global Signal Injection</h3>
                <p className="text-xs text-slate-500 mb-4">CUSTOM KEYWORDS THAT BOOST SCORE ACROSS ALL CONTEXTS.</p>
                
                <div className="flex gap-2 mb-4">
                    <input 
                        type="text" 
                        placeholder="Keyword (e.g. Lithium)" 
                        value={term}
                        onChange={(e) => setTerm(e.target.value)}
                        className="flex-1 bg-black border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                    />
                    <input 
                        type="number" 
                        placeholder="Score" 
                        value={score}
                        onChange={(e) => setScore(Number(e.target.value))}
                        className="w-20 bg-black border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 outline-none"
                    />
                    <button 
                        onClick={() => { if(term.trim()) { addSignal(term, score); setTerm(''); } }} 
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 rounded-lg"
                    >
                        <Plus size={18}/>
                    </button>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                    {customSignals.map((sig, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-800 px-3 py-2 rounded-lg border border-slate-700">
                            <span className="text-sm font-mono text-slate-300">{sig.term}</span>
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-green-400">+{sig.score}</span>
                                <button onClick={() => removeSignal(idx)} className="text-slate-500 hover:text-red-500"><Trash2 size={14}/></button>
                            </div>
                        </div>
                    ))}
                    {customSignals.length === 0 && <p className="text-xs text-slate-600 italic">No custom signals injected.</p>}
                </div>
            </div>
        </div>
    );
};

const TrustNetworkTab: React.FC<{ trustedDomains: string[], addDomain: (d: string) => void, removeDomain: (d: string) => void }> = ({ trustedDomains, addDomain, removeDomain }) => {
    const [domain, setDomain] = useState('');
    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><ShieldCheck size={18} className="text-blue-500"/> Trusted Intelligence Sources</h3>
                <p className="text-xs text-slate-500 mb-6 font-mono">
                    DOMAINS LISTED HERE RECEIVE A <span className="text-blue-400">+30 POINT 'SOURCE' BONUS</span>.
                </p>

                <div className="flex gap-2 mb-6">
                    <input 
                        type="text" 
                        placeholder="Add Trusted Domain (e.g. bloomberg.com)" 
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Enter' && domain.trim()) { addDomain(domain); setDomain(''); } }}
                        className="flex-1 bg-black border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:border-blue-500 outline-none"
                    />
                    <button 
                        onClick={() => { if(domain.trim()) { addDomain(domain); setDomain(''); } }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg font-bold text-xs flex items-center gap-2"
                    >
                        <Plus size={16}/> ADD SOURCE
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto custom-scrollbar p-1">
                    {trustedDomains?.map((d) => (
                        <div key={d} className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded px-3 py-2">
                            <span className="text-xs font-mono text-slate-300">{d}</span>
                            <button onClick={() => removeDomain(d)} className="text-slate-500 hover:text-red-500 transition-colors">
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
                <div className="mt-4 text-[10px] text-slate-600 font-mono text-center">
                    {trustedDomains?.length || 0} SOURCES ACTIVE
                </div>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('Scoring Logic');
  const [settings, setSettings] = useState<SystemSettings>(settingsService.get());
  const [tempNoiseRegex, setTempNoiseRegex] = useState('');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [activeScoringContext, setActiveScoringContext] = useState('Dashboard');
  const [importText, setImportText] = useState('');

  useEffect(() => {
    if (isOpen) {
        const current = settingsService.get();
        setSettings(current);
        setTempNoiseRegex(current.filters.noiseRegex);
        setUnsavedChanges(false);
    }
  }, [isOpen]);

  const handleSave = () => {
    const finalSettings = {
        ...settings,
        filters: { ...settings.filters, noiseRegex: tempNoiseRegex }
    };
    settingsService.save(finalSettings);
    setUnsavedChanges(false);
    onClose();
    window.location.reload(); 
  };

  const handleReset = () => {
      if (confirm('Reset ALL system settings to factory defaults? This cannot be undone.')) {
          settingsService.reset();
          window.location.reload();
      }
  };

  const resetSection = (sectionName: string) => {
      if(!confirm(`Reset settings for ${sectionName} to default?`)) return;
      const defaults = settingsService.getDefaults();
      
      switch(sectionName) {
          case 'General':
              setSettings(prev => ({ ...prev, system: defaults.system }));
              break;
          case 'Data Channels':
              setSettings(prev => ({ ...prev, dataStrategy: defaults.dataStrategy, providers: defaults.providers }));
              break;
          case 'Scoring Logic':
              setSettings(prev => ({ ...prev, scoring: defaults.scoring }));
              break;
          case 'Trust Network':
              setSettings(prev => ({ ...prev, filters: { ...prev.filters, trustedDomains: defaults.filters.trustedDomains } }));
              break;
          case 'Filters':
              setSettings(prev => ({ ...prev, filters: { ...prev.filters, noiseRegex: defaults.filters.noiseRegex } }));
              setTempNoiseRegex(defaults.filters.noiseRegex);
              break;
      }
      setUnsavedChanges(true);
  };

  // Generic updaters to pass down
  const updateSetting = (section: keyof SystemSettings, key: string, value: any) => {
    setSettings(prev => ({ ...prev, [section]: { ...prev[section] as any, [key]: value } }));
    setUnsavedChanges(true);
  };

  const updateCache = (key: keyof CacheStrategy, value: number) => {
      setSettings(prev => ({ ...prev, system: { ...prev.system, cacheStrategy: { ...prev.system.cacheStrategy, [key]: value } } }));
      setUnsavedChanges(true);
  };

  const updateStrategy = (key: keyof DataStrategy, mode: DataMode) => {
      setSettings(prev => ({ ...prev, dataStrategy: { ...prev.dataStrategy, [key]: mode } }));
      setUnsavedChanges(true);
  };

  const toggleProvider = (id: string) => {
      const updated = settings.providers.map(p => p.id === id ? { ...p, enabled: !p.enabled } : p);
      setSettings(prev => ({ ...prev, providers: updated }));
      setUnsavedChanges(true);
  };

  const moveProvider = (index: number, direction: -1 | 1) => {
      const newIndex = index + direction;
      if (newIndex < 0 || newIndex >= settings.providers.length) return;
      const updated = [...settings.providers];
      const [moved] = updated.splice(index, 1);
      updated.splice(newIndex, 0, moved);
      const reindexed = updated.map((p, i) => ({ ...p, priority: i + 1 }));
      setSettings(prev => ({ ...prev, providers: reindexed }));
      setUnsavedChanges(true);
  };

  const updateScoringWeight = (context: string, key: string, value: number) => {
      const contextKey = context === 'Dashboard' ? 'dashboard' : context === 'Topic Search' ? 'topic' : 'ticker';
      setSettings(prev => ({ ...prev, scoring: { ...prev.scoring, [contextKey]: { ...prev.scoring[contextKey], weights: { ...prev.scoring[contextKey].weights, [key]: value } } } }));
      setUnsavedChanges(true);
  };

  const updateScoringThreshold = (context: string, value: number) => {
      const contextKey = context === 'Dashboard' ? 'dashboard' : context === 'Topic Search' ? 'topic' : 'ticker';
      setSettings(prev => ({ ...prev, scoring: { ...prev.scoring, [contextKey]: { ...prev.scoring[contextKey], minScoreThreshold: value } } }));
      setUnsavedChanges(true);
  };

  const addSignal = (term: string, score: number) => {
      const updated = [...settings.scoring.customSignals, { term, score }];
      setSettings(prev => ({ ...prev, scoring: { ...prev.scoring, customSignals: updated } }));
      setUnsavedChanges(true);
  };

  const removeSignal = (idx: number) => {
      const updated = settings.scoring.customSignals.filter((_, i) => i !== idx);
      setSettings(prev => ({ ...prev, scoring: { ...prev.scoring, customSignals: updated } }));
      setUnsavedChanges(true);
  };

  const addTrustDomain = (d: string) => {
      const domain = d.trim().toLowerCase();
      if (!settings.filters.trustedDomains.includes(domain)) {
          setSettings(prev => ({ ...prev, filters: { ...prev.filters, trustedDomains: [...prev.filters.trustedDomains, domain] } }));
          setUnsavedChanges(true);
      }
  };

  const removeTrustDomain = (d: string) => {
      setSettings(prev => ({ ...prev, filters: { ...prev.filters, trustedDomains: prev.filters.trustedDomains.filter(item => item !== d) } }));
      setUnsavedChanges(true);
  };

  const handleImport = () => {
      if (!importText) return;
      if (settingsService.import(importText)) {
          alert('Configuration Imported Successfully. Rebooting...');
          window.location.reload();
      } else {
          alert('Invalid Configuration JSON.');
      }
  };

  if (!isOpen) return null;

  const currentScoringConfig = activeScoringContext === 'Dashboard' ? settings.scoring.dashboard :
                               activeScoringContext === 'Topic Search' ? settings.scoring.topic :
                               settings.scoring.ticker;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-5xl h-[90vh] bg-[#0b0c15] border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slideUp relative">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600 rounded-lg">
                        <Terminal className="text-white" size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-cyber font-bold text-white tracking-widest">WOLF OS COMMAND CENTER</h2>
                        <div className="flex items-center gap-2">
                            <p className="text-xs font-mono text-slate-400">SYSTEM CONFIGURATION v3.9</p>
                            <span className="px-1.5 py-0.5 rounded bg-purple-900/50 border border-purple-500/30 text-[9px] text-purple-300 font-mono">DEV MODE ACTIVE</span>
                        </div>
                    </div>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Tabs */}
                <div className="w-48 bg-slate-900/30 border-r border-slate-800 flex flex-col p-2 gap-1">
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-3 rounded-lg text-left text-xs font-bold font-mono transition-all flex items-center justify-between uppercase
                                ${activeTab === tab 
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>}
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-black/20 flex flex-col">
                    <div className="flex-1">
                        {activeTab === 'General' && (
                            <GeneralTab settings={settings} updateSetting={updateSetting} updateCache={updateCache} />
                        )}
                        {activeTab === 'Data Channels' && (
                            <DataChannelsTab 
                                settings={settings} 
                                updateStrategy={updateStrategy} 
                                toggleProvider={toggleProvider} 
                                moveProvider={moveProvider} 
                            />
                        )}
                        {activeTab === 'Scoring Logic' && (
                            <ScoringLogicTab 
                                activeContext={activeScoringContext}
                                setActiveContext={setActiveScoringContext}
                                config={currentScoringConfig}
                                customSignals={settings.scoring.customSignals}
                                updateWeight={updateScoringWeight}
                                updateThreshold={updateScoringThreshold}
                                addSignal={addSignal}
                                removeSignal={removeSignal}
                            />
                        )}
                        {activeTab === 'Trust Network' && (
                            <TrustNetworkTab 
                                trustedDomains={settings.filters.trustedDomains} 
                                addDomain={addTrustDomain} 
                                removeDomain={removeTrustDomain} 
                            />
                        )}
                        {activeTab === 'Filters' && (
                            <div className="space-y-6 animate-fadeIn">
                                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                                    <h3 className="text-lg font-bold text-white mb-2">Noise Cancellation Regex</h3>
                                    <p className="text-xs text-slate-500 mb-4 font-mono">GLOBAL FILTER. HEADLINES MATCHING THIS PATTERN ARE INSTANTLY DISCARDED.</p>
                                    <textarea 
                                        value={tempNoiseRegex}
                                        onChange={(e) => { setTempNoiseRegex(e.target.value); setUnsavedChanges(true); }}
                                        className="w-full h-48 bg-black border border-slate-700 rounded-xl p-4 font-mono text-xs text-green-400 focus:border-green-500 focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}
                        {activeTab === 'Debug' && (
                            <div className="space-y-8 animate-fadeIn">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Download size={18} className="text-green-500" /> Export Configuration</h3>
                                            <p className="text-xs text-slate-500 mb-4">Download your current tuning settings as a JSON file.</p>
                                        </div>
                                        <textarea 
                                            readOnly 
                                            className="w-full h-32 bg-black/50 border border-slate-800 rounded p-2 text-[10px] font-mono text-slate-400 mb-3"
                                            value={JSON.stringify(settings, null, 2)}
                                        />
                                        <button 
                                            onClick={() => {
                                                const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json" });
                                                const url = URL.createObjectURL(blob);
                                                const a = document.createElement('a');
                                                a.href = url;
                                                a.download = `streetwolf_config_${Date.now()}.json`;
                                                a.click();
                                            }}
                                            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-bold transition-colors"
                                        >
                                            DOWNLOAD JSON
                                        </button>
                                    </div>
                                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2"><Upload size={18} className="text-blue-500" /> Import Configuration</h3>
                                            <p className="text-xs text-slate-500 mb-4">Paste a JSON config to overwrite system settings.</p>
                                        </div>
                                        <textarea 
                                            className="w-full h-32 bg-black border border-slate-700 rounded p-2 text-[10px] font-mono text-white mb-3 focus:border-blue-500 outline-none"
                                            placeholder="{ ... paste config here ... }"
                                            value={importText}
                                            onChange={(e) => setImportText(e.target.value)}
                                        />
                                        <button 
                                            onClick={handleImport}
                                            disabled={!importText}
                                            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition-colors disabled:opacity-50"
                                        >
                                            IMPORT & REBOOT
                                        </button>
                                    </div>
                                </div>
                                <div className="bg-red-900/20 border border-red-900/50 rounded-xl p-6 text-center">
                                    <h3 className="text-red-500 font-bold mb-2">DANGER ZONE</h3>
                                    <button onClick={handleReset} className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg flex items-center gap-2 mx-auto"><RotateCcw size={16} /> FACTORY RESET</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {activeTab !== 'Debug' && (
                        <div className="mt-4 flex justify-end pt-4 border-t border-slate-800">
                            <button 
                                onClick={() => resetSection(activeTab)}
                                className="text-[10px] font-mono text-slate-500 hover:text-yellow-500 flex items-center gap-1 transition-colors"
                            >
                                <RotateCcw size={10} /> RESET {activeTab.toUpperCase()} DEFAULTS
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex justify-between items-center">
                <span className="text-xs font-mono text-slate-500">
                    {unsavedChanges ? '⚠ UNSAVED CHANGES' : 'ALL SYSTEMS NOMINAL'}
                </span>
                <div className="flex gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white transition-colors">CANCEL</button>
                    <button 
                        onClick={handleSave}
                        disabled={!unsavedChanges}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold font-cyber rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <Save size={16} /> REBOOT SYSTEM
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default SettingsModal;
