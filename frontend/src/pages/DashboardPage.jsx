import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemService, matchService, claimService } from '../services/api';
import ItemCard from '../components/ItemCard';
import MatchConfidenceBadge from '../components/MatchConfidenceBadge';
import { 
  FileText, Sparkles, AlertTriangle, CheckCircle2, Search, PlusCircle, 
  ArrowRight, ShieldAlert, TrendingUp, Clock, HelpCircle
} from 'lucide-react';

export default function DashboardPage() {
  const { user, isStaff } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalLost: 0,
    totalFound: 0,
    possibleMatches: 0,
    claimedRecovered: 0,
    urgentItems: 0
  });

  const [recentItems, setRecentItems] = useState([]);
  const [recentMatches, setRecentMatches] = useState([]);
  const [urgentItemsList, setUrgentItemsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch items
      const itemsRes = await itemService.getItems({ limit: 100 });
      const items = itemsRes.data.items || [];

      const lostCount = items.filter(i => i.item_type === 'LOST').length;
      const foundCount = items.filter(i => i.item_type === 'FOUND').length;
      const recoveredCount = items.filter(i => ['RECOVERED', 'RETURNED', 'CLAIMED'].includes(i.status)).length;
      const urgentCount = items.filter(i => i.is_urgent && !['RECOVERED', 'RETURNED', 'CLOSED'].includes(i.status)).length;

      // 2. Fetch matches
      const matchesRes = await matchService.getAllMatches({ limit: 10 });
      const matches = matchesRes.data.matches || [];

      setStats({
        totalLost: lostCount,
        totalFound: foundCount,
        possibleMatches: matches.length,
        claimedRecovered: recoveredCount,
        urgentItems: urgentCount
      });

      setRecentItems(items.slice(0, 6));
      setRecentMatches(matches.slice(0, 4));
      setUrgentItemsList(items.filter(i => i.is_urgent).slice(0, 3));

    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center space-x-2 bg-blue-500/20 text-blue-300 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/30 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Campus Recovery Protocol Active</span>
            </div>
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white tracking-tight">
              Hello, {user?.name || 'Student'} 👋
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Report lost belongings, register found items, and let our weighted AI similarity engine identify high-confidence recovery matches.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/report-lost"
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-3 rounded-xl text-xs flex items-center space-x-2 transition-all shadow-lg hover:shadow-red-600/25"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Report Lost Item</span>
            </Link>

            <Link
              to="/report-found"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl text-xs flex items-center space-x-2 transition-all shadow-lg hover:shadow-emerald-600/25"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Report Found Item</span>
            </Link>
          </div>
        </div>
      </div>

      {/* CLICKABLE METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div 
          onClick={() => navigate('/search?item_type=LOST')}
          className="card-glass p-5 rounded-2xl border border-slate-200 cursor-pointer card-hover hover:border-red-300 group"
        >
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Lost Items</span>
            <div className="p-2 bg-rose-50 rounded-xl group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-extrabold text-3xl text-slate-900">{stats.totalLost}</div>
          <p className="text-[11px] text-slate-500 mt-1">Reported on campus</p>
        </div>

        <div 
          onClick={() => navigate('/search?item_type=FOUND')}
          className="card-glass p-5 rounded-2xl border border-slate-200 cursor-pointer card-hover hover:border-emerald-300 group"
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Found Items</span>
            <div className="p-2 bg-emerald-50 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <PlusCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-extrabold text-3xl text-slate-900">{stats.totalFound}</div>
          <p className="text-[11px] text-slate-500 mt-1">Turned in by staff/students</p>
        </div>

        <div 
          onClick={() => navigate('/matches')}
          className="card-glass p-5 rounded-2xl border border-slate-200 cursor-pointer card-hover hover:border-amber-300 group"
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">AI Matches</span>
            <div className="p-2 bg-amber-50 rounded-xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-extrabold text-3xl text-slate-900">{stats.possibleMatches}</div>
          <p className="text-[11px] text-slate-500 mt-1">Similarity confidence score &gt;70%</p>
        </div>

        <div 
          onClick={() => navigate('/claims')}
          className="card-glass p-5 rounded-2xl border border-slate-200 cursor-pointer card-hover hover:border-teal-300 group"
        >
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Recovered</span>
            <div className="p-2 bg-teal-50 rounded-xl group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="font-heading font-extrabold text-3xl text-slate-900">{stats.claimedRecovered}</div>
          <p className="text-[11px] text-slate-500 mt-1">Verified & returned items</p>
        </div>

        <div 
          onClick={() => navigate('/search?is_urgent=true')}
          className="card-glass p-5 rounded-2xl border border-red-200 bg-red-50/30 cursor-pointer card-hover hover:border-red-400 group col-span-2 lg:col-span-1"
        >
          <div className="flex items-center justify-between text-red-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">Urgent Items</span>
            <div className="p-2 bg-red-100 rounded-xl group-hover:bg-red-600 group-hover:text-white transition-colors">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
          </div>
          <div className="font-heading font-extrabold text-3xl text-red-700">{stats.urgentItems}</div>
          <p className="text-[11px] text-red-600 mt-1">Prioritized matching queue</p>
        </div>

      </div>

      {/* URGENT ITEMS ALERT TICKER */}
      {urgentItemsList.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center space-x-2 text-red-700 font-heading font-bold text-sm mb-3">
            <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
            <span>Priority Urgent Items Requiring Immediate Attention</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {urgentItemsList.map(item => (
              <div key={item.item_id} className="bg-white p-3.5 rounded-xl border border-red-200 shadow-sm flex items-center space-x-3">
                <img src={item.image_url} alt="" className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                <div className="truncate flex-1">
                  <div className="text-xs font-bold text-slate-900 truncate">{item.item_name}</div>
                  <div className="text-[11px] text-slate-500 truncate">{item.location}</div>
                  <Link to={`/item/${item.item_id}`} className="text-[10px] font-bold text-red-600 hover:underline">
                    View Priority Item →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN TWO-COLUMN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Recent Reports */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading font-extrabold text-xl text-slate-900">Recent Campus Reports</h2>
              <p className="text-xs text-slate-500">Latest lost and found items reported across campus</p>
            </div>
            <Link to="/search" className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1">
              <span>View All Items</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentItems.map(item => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        </div>

        {/* Right Column: AI Matches & Workflow Summary */}
        <div className="space-y-6">
          
          {/* AI Matches Ticker Widget */}
          <div className="card-glass p-6 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h3 className="font-heading font-bold text-slate-900 text-sm">Top AI Matches</h3>
              </div>
              <Link to="/matches" className="text-xs font-bold text-blue-600 hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-3">
              {recentMatches.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">No active matches generated yet.</p>
              ) : (
                recentMatches.map(m => (
                  <div key={m.match_id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <MatchConfidenceBadge score={m.total_score} level={m.match_level} />
                      <span className="text-[10px] text-slate-400 font-mono">Pair #{m.match_id}</span>
                    </div>

                    <div className="text-xs text-slate-700 space-y-1">
                      <div className="font-semibold text-slate-900 truncate">
                        Lost: {m.lost_name}
                      </div>
                      <div className="text-slate-600 truncate">
                        Found: {m.found_name}
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span>{m.lost_category}</span>
                      <Link to={`/item/${m.lost_item_id}`} className="font-bold text-blue-600 hover:underline">
                        Review Match →
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Academic Workflow Explainer */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200">
            <h3 className="font-heading font-bold text-blue-900 text-sm mb-2">How Ownership Verification Works</h3>
            <p className="text-xs text-blue-700 leading-relaxed mb-4">
              To prevent fraudulent claims, owners define private verification details (e.g. wallpaper photos, internal contents, unique markings) when submitting a report.
            </p>
            <div className="space-y-2 text-xs text-blue-900 font-medium">
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">1</span>
                <span>Claimant submits hidden detail answers</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">2</span>
                <span>System scores verification response</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">3</span>
                <span>Campus Staff verifies and approves handover</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
