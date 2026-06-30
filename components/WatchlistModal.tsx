
import React, { useState, useEffect } from 'react';
import { Watchlist, AssetData } from '../types';
import { fetchAssetDetails, lookupTicker } from '../services/geminiService';
import { X, Plus, Trash2, List, Edit2, Check, TrendingUp, TrendingDown, Minus, RefreshCw, Search, Loader2 } from 'lucide-react';

interface WatchlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  watchlists: Watchlist[];
  setWatchlists: (lists: Watchlist[]) => void;
}

const COLORS = [
    { name: 'Blue', class: 'bg-blue-500' },
    { name: 'Red', class: 'bg-red-500' },
    { name: 'Green', class: 'bg-green-500' },
    { name: 'Purple', class: 'bg-purple-500' },
    { name: 'Orange', class: 'bg-orange-500' },
    { name: 'Cyan', class: 'bg-cyan-500' },
    { name: 'Pink', class: 'bg-pink-500' },
    { name: 'Slate', class: 'bg-slate-500' }
];

// Major Ticker Domain Map for perfect logo matching
const DOMAIN_MAP: Record<string, string> = {
    'AAPL': 'apple.com', 'MSFT': 'microsoft.com', 'GOOGL': 'abc.xyz', 'GOOG': 'abc.xyz',
    'AMZN': 'amazon.com', 'TSLA': 'tesla.com', 'NVDA': 'nvidia.com', 'META': 'meta.com',
    'NFLX': 'netflix.com', 'DIS': 'disney.com', 'AMD': 'amd.com', 'INTC': 'intel.com',
    'F': 'ford.com', 'GM': 'gm.com', 'T': 'att.com', 'VZ': 'verizon.com',
    'KO': 'coca-colacompany.com', 'PEP': 'pepsico.com', 'COST': 'costco.com', 'WMT': 'walmart.com',
    'JPM': 'jpmorganchase.com', 'BAC': 'bankofamerica.com', 'GS': 'goldmansachs.com',
    'BTC': 'bitcoin.org', 'ETH': 'ethereum.org', 'SOL': 'solana.com',
    'BTC-USD': 'bitcoin.org', 'ETH-USD': 'ethereum.org', 'COIN': 'coinbase.com'
};

const WatchlistModal: React.FC<WatchlistModalProps> = ({ isOpen, onClose, watchlists, setWatchlists }) => {
  const [selectedListId, setSelectedListId] = useState<string | null>(watchlists[0]?.id || null);
  
  // List Creation/Editing
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListColor, setNewListColor] = useState(COLORS[0].class);
  
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  
  // Asset Management
  const [assetSearchQuery, setAssetSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<AssetData | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [assetData, setAssetData] = useState<AssetData[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(false);
  
  // Selection for Bulk Actions
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());

  // Initialize selection
  useEffect(() => {
    if (isOpen && watchlists.length > 0 && !selectedListId) {
        setSelectedListId(watchlists[0].id);
    }
  }, [isOpen, watchlists]);

  // Fetch data when selected list changes or when it opens
  useEffect(() => {
    if (!selectedListId || !isOpen) return;
    
    // Reset selection and search when changing lists
    setSelectedAssets(new Set());
    setAssetSearchQuery('');
    setSearchResult(null);

    const list = watchlists.find(l => l.id === selectedListId);
    if (list && list.symbols.length > 0) {
        loadAssetData(list.symbols);
    } else {
        setAssetData([]);
    }
  }, [selectedListId, isOpen, watchlists]);

  const loadAssetData = async (symbols: string[]) => {
      setLoadingAssets(true);
      const data = await fetchAssetDetails(symbols);
      setAssetData(data);
      setLoadingAssets(false);
  };

  const handleRefresh = () => {
      const list = watchlists.find(l => l.id === selectedListId);
      if (list && list.symbols.length > 0) {
          loadAssetData(list.symbols);
      }
  };

  // --- List Management ---

  const createWatchlist = () => {
      if (!newListName.trim()) return;
      const newList: Watchlist = {
          id: Date.now().toString(),
          name: newListName,
          symbols: [],
          color: newListColor
      };
      setWatchlists([...watchlists, newList]);
      setNewListName('');
      setNewListColor(COLORS[0].class);
      setIsCreating(false);
      setSelectedListId(newList.id);
  };

  const deleteWatchlist = (id: string) => {
      if (confirm('Are you sure you want to delete this watchlist?')) {
        const updated = watchlists.filter(w => w.id !== id);
        setWatchlists(updated);
        if (selectedListId === id) {
            setSelectedListId(updated[0]?.id || null);
        }
      }
  };

  const startEdit = (list: Watchlist) => {
      setEditingListId(list.id);
      setEditName(list.name);
      setEditColor(list.color || COLORS[0].class);
  };

  const saveEdit = () => {
      if (!editName.trim()) return;
      const updated = watchlists.map(w => w.id === editingListId ? { ...w, name: editName, color: editColor } : w);
      setWatchlists(updated);
      setEditingListId(null);
  };

  // --- Asset Management ---

  const handleAssetLookup = async () => {
    if (!assetSearchQuery.trim()) return;
    
    if (assetSearchQuery.length > 50) {
        alert("Search query too long.");
        return;
    }

    setIsSearching(true);
    setSearchResult(null);
    const result = await lookupTicker(assetSearchQuery);
    if (result) {
        setSearchResult(result);
    } else {
        alert("Could not identify a valid asset. Try the full name or ticker.");
    }
    setIsSearching(false);
  };

  const confirmAddAsset = () => {
      if (!searchResult || !selectedListId) return;

      const updated = watchlists.map(w => {
          if (w.id === selectedListId) {
              const newSymbols = Array.from(new Set([...w.symbols, searchResult.symbol]));
              return { ...w, symbols: newSymbols };
          }
          return w;
      });

      setWatchlists(updated);
      setAssetSearchQuery('');
      setSearchResult(null);
      
      // Update local view optimistically
      setAssetData(prev => [...prev.filter(p => p.symbol !== searchResult.symbol), searchResult]);
  };

  const toggleAssetSelection = (symbol: string) => {
      const next = new Set(selectedAssets);
      if (next.has(symbol)) {
          next.delete(symbol);
      } else {
          next.add(symbol);
      }
      setSelectedAssets(next);
  };

  const removeSelectedAssets = () => {
      if (!selectedListId || selectedAssets.size === 0) return;
      
      const updated = watchlists.map(w => {
          if (w.id === selectedListId) {
              return { ...w, symbols: w.symbols.filter(s => !selectedAssets.has(s)) };
          }
          return w;
      });
      setWatchlists(updated);
      
      // Remove from local view
      setAssetData(prev => prev.filter(a => !selectedAssets.has(a.symbol)));
      setSelectedAssets(new Set());
  };

  // --- Helpers ---
  
  const getAvatarColor = (symbol: string) => {
      const colors = ['bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-cyan-500'];
      let hash = 0;
      for (let i = 0; i < symbol.length; i++) {
          hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
      }
      return colors[Math.abs(hash) % colors.length];
  };

  // ROBUST LOGO FINDER
  const getLogoUrl = (asset: AssetData) => {
      // 1. Check direct map
      const mappedDomain = DOMAIN_MAP[asset.symbol.toUpperCase()];
      if (mappedDomain) return `https://logo.clearbit.com/${mappedDomain}`;

      // 2. Check API provided domain
      if (asset.domain) return `https://logo.clearbit.com/${asset.domain}`;
      
      // 3. Check API provided logo (if it's not a generic placeholder)
      if (asset.logo && asset.logo.startsWith('http')) return asset.logo;

      // 4. Smart Guess (Ticker + .com)
      return `https://logo.clearbit.com/${asset.symbol}.com`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
       <div className="absolute inset-0" onClick={onClose}></div>

       <div className="relative w-full max-w-5xl h-[85vh] flex flex-col md:flex-row rounded-2xl bg-white dark:bg-[#0b0c15] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-slideUp">
           
           {/* Sidebar: List of Watchlists */}
           <div className="w-full md:w-72 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex flex-col h-1/3 md:h-full">
               <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                   <h2 className="text-sm font-cyber font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
                       Your Lists
                   </h2>
                   
                   {!isCreating ? (
                       <button 
                         onClick={() => setIsCreating(true)}
                         className="w-full py-2 px-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center gap-2 transition-colors text-sm"
                       >
                           <Plus size={16} /> New List
                       </button>
                   ) : (
                       <div className="flex flex-col gap-2 p-2 bg-white dark:bg-black rounded-lg border border-slate-200 dark:border-slate-700">
                           <input 
                             autoFocus
                             className="w-full text-sm bg-transparent border-b border-slate-200 dark:border-slate-700 px-1 py-1 outline-none dark:text-white"
                             value={newListName}
                             onChange={(e) => setNewListName(e.target.value)}
                             placeholder="List Name..."
                             maxLength={30}
                           />
                           {/* Color Picker */}
                           <div className="flex gap-1 justify-between mt-1">
                               {COLORS.map(c => (
                                   <button 
                                     key={c.name}
                                     className={`w-4 h-4 rounded-full ${c.class} ${newListColor === c.class ? 'ring-2 ring-offset-1 ring-slate-400' : 'opacity-50 hover:opacity-100'}`}
                                     onClick={() => setNewListColor(c.class)}
                                   />
                               ))}
                           </div>
                           <div className="flex justify-end gap-2 mt-2">
                                <button onClick={() => setIsCreating(false)} className="text-xs text-slate-400 hover:text-red-500">Cancel</button>
                                <button onClick={createWatchlist} className="text-xs bg-blue-600 text-white px-2 py-1 rounded">Create</button>
                           </div>
                       </div>
                   )}
               </div>

               <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                   {watchlists.map(list => (
                       <div 
                         key={list.id}
                         onClick={() => setSelectedListId(list.id)}
                         className={`group flex items-center justify-between px-3 py-3 rounded-lg cursor-pointer transition-colors ${
                             selectedListId === list.id 
                                ? 'bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700' 
                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                         }`}
                       >
                           {editingListId === list.id ? (
                               <div className="flex flex-col gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                                    <input 
                                        className="w-full text-sm bg-white dark:bg-black border rounded px-1 dark:text-white"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        maxLength={30}
                                    />
                                    <div className="flex gap-1">
                                        {COLORS.map(c => (
                                            <button 
                                                key={c.name}
                                                className={`w-3 h-3 rounded-full ${c.class} ${editColor === c.class ? 'ring-2 ring-offset-1 ring-slate-400' : 'opacity-50'}`}
                                                onClick={() => setEditColor(c.class)}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button onClick={saveEdit} className="text-xs bg-green-500 text-white px-2 py-0.5 rounded">Save</button>
                                    </div>
                               </div>
                           ) : (
                               <>
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className={`w-2 h-2 rounded-full shrink-0 ${list.color || 'bg-slate-400'}`}></div>
                                    <span className={`truncate text-sm font-medium ${selectedListId === list.id ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                                        {list.name}
                                    </span>
                                </div>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={(e) => { e.stopPropagation(); startEdit(list); }} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"><Edit2 size={12} /></button>
                                    <button onClick={(e) => { e.stopPropagation(); deleteWatchlist(list.id); }} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-500 rounded"><Trash2 size={12} /></button>
                                </div>
                               </>
                           )}
                       </div>
                   ))}
               </div>
           </div>

           {/* Main Content: Asset List */}
           <div className="flex-1 flex flex-col bg-white dark:bg-[#0b0c15] h-2/3 md:h-full">
               
               {/* Header */}
               <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-[#0b0c15] z-10">
                   <div>
                       <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-cyber font-bold text-slate-900 dark:text-white">
                                {watchlists.find(l => l.id === selectedListId)?.name || 'Select a List'}
                            </h2>
                            <span className={`w-3 h-3 rounded-full ${watchlists.find(l => l.id === selectedListId)?.color || 'bg-slate-400'}`}></span>
                            <button onClick={handleRefresh} disabled={loadingAssets} className="ml-2 p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                <RefreshCw size={14} className={`text-slate-400 ${loadingAssets ? 'animate-spin' : ''}`} />
                            </button>
                       </div>
                       <p className="text-xs font-mono text-slate-500 mt-1">
                           {assetData.length} ASSETS TRACKED
                       </p>
                   </div>
                   <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                       <X size={24} />
                   </button>
               </div>

               {/* Add Asset Section */}
               {selectedListId && (
                   <div className="p-4 bg-slate-50 dark:bg-slate-900/30 border-b border-slate-200 dark:border-slate-800">
                       <div className="flex gap-2">
                           <div className="relative flex-1">
                               <input 
                                   className="w-full bg-white dark:bg-black border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 pr-10 text-sm font-mono placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                                   placeholder="Search Asset to Add (e.g. Tesla, BTC)..."
                                   value={assetSearchQuery}
                                   onChange={(e) => setAssetSearchQuery(e.target.value)}
                                   onKeyDown={(e) => e.key === 'Enter' && handleAssetLookup()}
                                   maxLength={50}
                               />
                               <div className="absolute right-2 top-2">
                                   {isSearching ? <Loader2 className="animate-spin text-blue-500" size={18} /> : <Search className="text-slate-400" size={18} />}
                               </div>
                           </div>
                           <button 
                             onClick={handleAssetLookup}
                             disabled={isSearching || !assetSearchQuery}
                             className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg font-bold text-xs"
                           >
                               LOOKUP
                           </button>
                       </div>

                       {/* Search Result Preview */}
                       {searchResult && (
                           <div className="mt-3 flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg animate-fadeIn">
                               <div className="flex items-center gap-3">
                                   <div className="relative w-8 h-8 rounded overflow-hidden shrink-0 bg-white dark:bg-slate-900">
                                        <div className={`absolute inset-0 flex items-center justify-center text-white font-bold text-[10px] ${getAvatarColor(searchResult.symbol)}`}>
                                            {searchResult.symbol.substring(0, 2)}
                                        </div>
                                        <img 
                                            src={getLogoUrl(searchResult) || ''} 
                                            className="absolute inset-0 w-full h-full object-contain p-0.5" 
                                            onError={(e) => e.currentTarget.style.display = 'none'} 
                                            alt=""
                                        />
                                   </div>
                                   <div>
                                       <div className="font-bold text-sm text-slate-900 dark:text-white">{searchResult.symbol}</div>
                                       <div className="text-xs text-slate-500 dark:text-slate-400">{searchResult.name}</div>
                                   </div>
                               </div>
                               <button 
                                 onClick={confirmAddAsset}
                                 className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-bold flex items-center gap-1"
                               >
                                   <Plus size={14} /> ADD
                               </button>
                           </div>
                       )}
                   </div>
               )}

               {/* Bulk Actions Bar */}
               {selectedAssets.size > 0 && (
                   <div className="px-4 py-2 bg-red-50 dark:bg-red-900/10 border-b border-red-100 dark:border-red-900/30 flex items-center justify-between">
                       <span className="text-xs font-bold text-red-600 dark:text-red-400">
                           {selectedAssets.size} ASSETS SELECTED
                       </span>
                       <button 
                         onClick={removeSelectedAssets}
                         className="flex items-center gap-1 text-xs font-bold text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 px-2 py-1 rounded transition-colors"
                       >
                           <Trash2 size={14} /> DELETE SELECTED
                       </button>
                   </div>
               )}

               {/* List View */}
               <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                   {loadingAssets ? (
                       <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
                           <RefreshCw className="animate-spin" size={32} />
                           <span className="font-mono text-sm">SYNCING MARKET DATA...</span>
                       </div>
                   ) : assetData.length > 0 ? (
                       <div className="grid grid-cols-1 gap-2">
                           {assetData.map((asset) => (
                               <div 
                                 key={asset.symbol} 
                                 className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                                     selectedAssets.has(asset.symbol)
                                     ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                     : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/40 hover:border-blue-300 dark:hover:border-slate-700'
                                 }`}
                               >
                                   <div className="flex items-center gap-4">
                                       <div className="flex items-center justify-center w-6 h-full">
                                           <input 
                                             type="checkbox"
                                             checked={selectedAssets.has(asset.symbol)}
                                             onChange={() => toggleAssetSelection(asset.symbol)}
                                             className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                           />
                                       </div>
                                       
                                       <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white dark:bg-slate-900 shadow-sm border border-slate-100 dark:border-slate-700">
                                            {/* Fallback Color Background */}
                                            <div className={`absolute inset-0 flex items-center justify-center text-white font-bold text-xs ${getAvatarColor(asset.symbol)}`}>
                                                {asset.symbol.substring(0, 2)}
                                            </div>
                                            {/* Actual Image on top (if loads) */}
                                            <img 
                                              src={getLogoUrl(asset)} 
                                              alt={asset.symbol} 
                                              className="absolute inset-0 w-full h-full object-contain p-1 bg-white dark:bg-slate-900"
                                              onError={(e) => e.currentTarget.style.display = 'none'} 
                                            />
                                       </div>

                                       <div>
                                           <h3 className="font-bold text-slate-900 dark:text-white text-sm">{asset.symbol}</h3>
                                           <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[120px] md:max-w-[200px] uppercase font-mono">{asset.name}</p>
                                       </div>
                                   </div>

                                   <div className="text-right">
                                       <p className="font-mono font-bold text-slate-800 dark:text-slate-200 text-sm">{asset.price}</p>
                                       <div className={`flex items-center justify-end gap-1 text-[10px] font-bold ${
                                           asset.trend === 'up' ? 'text-green-500' : asset.trend === 'down' ? 'text-red-500' : 'text-slate-400'
                                       }`}>
                                           {asset.trend === 'up' ? <TrendingUp size={10} /> : asset.trend === 'down' ? <TrendingDown size={10} /> : <Minus size={10} />}
                                           {asset.change}
                                       </div>
                                   </div>
                               </div>
                           ))}
                       </div>
                   ) : (
                       <div className="text-center py-20 opacity-50">
                           <List size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-700" />
                           <p className="font-mono text-slate-500">This list is empty.</p>
                           <p className="text-xs text-slate-400 mt-1">Use the search bar above to add assets.</p>
                       </div>
                   )}
               </div>

           </div>
       </div>
    </div>
  );
};

export default WatchlistModal;
