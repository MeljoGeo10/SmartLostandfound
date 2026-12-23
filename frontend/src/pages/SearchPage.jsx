import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { itemService } from '../services/api';
import ItemCard from '../components/ItemCard';
import { Search, Filter, RefreshCw, AlertTriangle, Layers, Grid, List } from 'lucide-react';

const CATEGORIES = [
  'ALL', 'Mobile Phone', 'Laptop', 'Bag', 'Wallet', 'ID Card', 
  'Documents', 'Keys', 'Watch', 'Electronics', 'Books', 'Accessories', 'Other'
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [itemType, setItemType] = useState(searchParams.get('item_type') || 'ALL');
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [isUrgent, setIsUrgent] = useState(searchParams.get('is_urgent') === 'true');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFilteredItems();
  }, [searchQuery, category, itemType, status, isUrgent]);

  const fetchFilteredItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (category !== 'ALL') params.category = category;
      if (itemType !== 'ALL') params.item_type = itemType;
      if (status !== 'ALL') params.status = status;
      if (isUrgent) params.is_urgent = 'true';

      const res = await itemService.getItems(params);
      setItems(res.data.items || []);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategory('ALL');
    setItemType('ALL');
    setStatus('ALL');
    setIsUrgent(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight">
            Search Lost & Found Belongings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Filter through reported campus items by keyword, category, location, and priority urgency.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, description, brand, location..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-2xl text-xs shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* FILTER CONTROLS BAR */}
      <div className="card-glass p-5 rounded-2xl border border-slate-200 space-y-4">
        
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Item Type Filter (ALL, LOST, FOUND) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setItemType('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${itemType === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              All Types
            </button>
            <button
              onClick={() => setItemType('LOST')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${itemType === 'LOST' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600'}`}
            >
              Lost Only
            </button>
            <button
              onClick={() => setItemType('FOUND')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${itemType === 'FOUND' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'}`}
            >
              Found Only
            </button>
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-600">Category:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-600">Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Statuses</option>
              <option value="REPORTED">Reported</option>
              <option value="POSSIBLE_MATCH">Possible Match</option>
              <option value="CLAIM_SUBMITTED">Claim Submitted</option>
              <option value="RECOVERED">Recovered / Claimed</option>
            </select>
          </div>

          {/* Urgent Checkbox */}
          <label className="flex items-center space-x-2 bg-red-50 text-red-700 px-3 py-1.5 rounded-xl border border-red-200 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={isUrgent}
              onChange={(e) => setIsUrgent(e.target.checked)}
              className="w-3.5 h-3.5 text-red-600 rounded"
            />
            <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
            <span>Urgent Only</span>
          </label>

          {/* Reset Filters */}
          <button
            onClick={handleResetFilters}
            className="ml-auto text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>

        </div>
      </div>

      {/* RESULTS COUNT & ITEMS GRID */}
      <div>
        <div className="flex justify-between items-center mb-4 text-xs text-slate-500">
          <div>Found <span className="font-bold text-slate-900">{items.length}</span> matching item reports</div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-400 space-y-3">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-medium">Searching items database...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="card-glass p-12 rounded-3xl text-center space-y-3 border border-slate-200">
            <Layers className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="font-heading font-bold text-slate-800 text-base">No Matching Reports Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search query, selecting "All Categories", or clearing filter constraints.
            </p>
            <button
              onClick={handleResetFilters}
              className="mt-2 bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-xl"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map(item => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
