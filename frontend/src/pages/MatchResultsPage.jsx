import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { matchService } from '../services/api';
import MatchConfidenceBadge from '../components/MatchConfidenceBadge';
import StatusBadge from '../components/StatusBadge';
import UrgentBadge from '../components/UrgentBadge';
import { Sparkles, CheckCircle2, ArrowRight, Filter, Layers, RefreshCw } from 'lucide-react';

export default function MatchResultsPage() {
  const [matches, setMatches] = useState([]);
  const [levelFilter, setLevelFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, [levelFilter]);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const res = await matchService.getAllMatches({ level: levelFilter });
      setMatches(res.data.matches || []);
    } catch (err) {
      console.error('Failed to load matches:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center space-x-2 bg-amber-50 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>AI Similarity Score Engine</span>
          </div>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight">
            AI Match Results Hub
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Comparing category, description, color, brand, location, date, and image features across lost and found reports.
          </p>
        </div>

        {/* Level Filter Tabs */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl text-xs font-bold">
          <button
            onClick={() => setLevelFilter('ALL')}
            className={`px-3.5 py-2 rounded-xl transition-colors ${levelFilter === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            All Matches
          </button>
          <button
            onClick={() => setLevelFilter('Strong Match')}
            className={`px-3.5 py-2 rounded-xl transition-colors ${levelFilter === 'Strong Match' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600'}`}
          >
            Strong (90%+)
          </button>
          <button
            onClick={() => setLevelFilter('Possible Match')}
            className={`px-3.5 py-2 rounded-xl transition-colors ${levelFilter === 'Possible Match' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600'}`}
          >
            Possible (70-89%)
          </button>
        </div>
      </div>

      {/* MATCHES LIST */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-medium">Running AI similarity comparisons...</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="card-glass p-12 rounded-3xl text-center space-y-3 border border-slate-200">
          <Layers className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-heading font-bold text-slate-800 text-base">No Matches Found in This Category</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try switching filter to "All Matches" or reporting new items to trigger automatic comparisons.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {matches.map(m => (
            <div key={m.match_id} className="card-glass p-6 rounded-3xl border border-slate-200 space-y-5 shadow-sm hover:shadow-md transition-shadow">
              
              {/* Top Banner: Score & Level */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3">
                  <MatchConfidenceBadge score={m.total_score} level={m.match_level} />
                  <span className="text-xs text-slate-400 font-mono">Match Pair #{m.match_id}</span>
                </div>
                <StatusBadge status={m.status} />
              </div>

              {/* Side-by-Side Comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* LOST ITEM SIDE */}
                <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-200/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="bg-rose-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">
                      LOST ITEM
                    </span>
                    <UrgentBadge isUrgent={m.lost_urgent} />
                  </div>

                  <div className="flex items-center space-x-3">
                    <img src={m.lost_image} alt="" className="w-16 h-16 rounded-xl object-cover bg-white shrink-0 border border-rose-200" />
                    <div>
                      <h4 className="font-heading font-bold text-slate-900 text-sm">{m.lost_name}</h4>
                      <p className="text-xs text-slate-500">{m.lost_category} • {m.lost_color}</p>
                      <p className="text-[11px] text-slate-400">📍 {m.lost_location} ({m.lost_date})</p>
                    </div>
                  </div>
                </div>

                {/* FOUND ITEM SIDE */}
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md">
                      FOUND ITEM
                    </span>
                    <UrgentBadge isUrgent={m.found_urgent} />
                  </div>

                  <div className="flex items-center space-x-3">
                    <img src={m.found_image} alt="" className="w-16 h-16 rounded-xl object-cover bg-white shrink-0 border border-emerald-200" />
                    <div>
                      <h4 className="font-heading font-bold text-slate-900 text-sm">{m.found_name}</h4>
                      <p className="text-xs text-slate-500">{m.found_category} • {m.found_color}</p>
                      <p className="text-[11px] text-slate-400">📍 {m.found_location} ({m.found_date})</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* WEIGHTED ATTRIBUTE SIMILARITY SCORE BREAKDOWN */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-3">
                <div className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                  Weighted Attribute Score Breakdown (Total: {m.total_score}%)
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Category (20%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.category_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Text (35%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.text_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Color (10%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.color_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Brand (10%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.brand_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Location (10%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.location_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Date (5%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.date_score}%</div>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="text-slate-400 text-[10px] block font-medium">Image (10%)</span>
                    <div className="font-extrabold text-slate-900 text-sm">{m.image_score}%</div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-2">
                <Link
                  to={`/item/${m.lost_item_id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition-colors flex items-center space-x-1.5"
                >
                  <span>Review Match & Claim</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
