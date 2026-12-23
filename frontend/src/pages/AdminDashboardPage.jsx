import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../services/api';
import { 
  Users, FileText, CheckCircle2, Sparkles, AlertTriangle, 
  TrendingUp, BarChart3, ShieldCheck, ArrowRight 
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await adminService.getDashboard();
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-medium">Loading admin dashboard statistics...</p>
      </div>
    );
  }

  const { stats, urgentQueue, claimsQueue } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Admin Management Console
          </span>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight mt-1">
            System Administration Overview
          </h1>
          <p className="text-xs text-slate-500">
            Campus-wide recovery analytics, user management, and ownership claim moderation.
          </p>
        </div>

        <div className="flex space-x-3">
          <Link to="/admin/analytics" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Full Analytics Hub</span>
          </Link>
          <Link to="/admin/users" className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Manage Users</span>
          </Link>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="card-glass p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Users</span>
          <div className="font-heading font-extrabold text-2xl text-slate-900 mt-1">{stats.totalUsers}</div>
          <span className="text-[10px] text-slate-400">Registered</span>
        </div>

        <div className="card-glass p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Lost Items</span>
          <div className="font-heading font-extrabold text-2xl text-rose-600 mt-1">{stats.totalLost}</div>
          <span className="text-[10px] text-slate-400">Reported</span>
        </div>

        <div className="card-glass p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Found Items</span>
          <div className="font-heading font-extrabold text-2xl text-emerald-600 mt-1">{stats.totalFound}</div>
          <span className="text-[10px] text-slate-400">Turned in</span>
        </div>

        <div className="card-glass p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Strong Matches</span>
          <div className="font-heading font-extrabold text-2xl text-amber-600 mt-1">{stats.strongMatches}</div>
          <span className="text-[10px] text-slate-400">Score &gt;90%</span>
        </div>

        <div className="card-glass p-4 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Pending Claims</span>
          <div className="font-heading font-extrabold text-2xl text-indigo-600 mt-1">{stats.pendingClaims}</div>
          <span className="text-[10px] text-slate-400">Needs review</span>
        </div>

        <div className="card-glass p-4 rounded-2xl border border-emerald-200 bg-emerald-50/30">
          <span className="text-[11px] font-bold text-emerald-700 uppercase">Recovery Rate</span>
          <div className="font-heading font-extrabold text-2xl text-emerald-700 mt-1">{stats.recoveryRate}%</div>
          <span className="text-[10px] text-emerald-600 font-semibold">{stats.recoveredItems} items returned</span>
        </div>

      </div>

      {/* TWO COLUMN MODERATION QUEUE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Urgent Queue */}
        <div className="card-glass p-6 rounded-3xl border border-red-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-bold text-slate-900 text-sm flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-red-600 animate-pulse" />
              <span>Priority Urgent Items Queue</span>
            </h3>
            <Link to="/search?is_urgent=true" className="text-xs font-bold text-red-600 hover:underline">
              View All Urgent
            </Link>
          </div>

          <div className="space-y-3">
            {urgentQueue.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No active urgent items.</p>
            ) : (
              urgentQueue.map(item => (
                <div key={item.item_id} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3 truncate">
                    <img src={item.image_url} alt="" className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-slate-900 truncate">{item.item_name}</div>
                      <div className="text-slate-500">{item.category} • {item.location}</div>
                    </div>
                  </div>
                  <Link to={`/item/${item.item_id}`} className="font-bold text-blue-600 hover:underline shrink-0 ml-2">
                    Review →
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Claims Queue */}
        <div className="card-glass p-6 rounded-3xl border border-indigo-200 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-bold text-slate-900 text-sm flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-600" />
              <span>Pending Claims Review Queue</span>
            </h3>
            <Link to="/claims" className="text-xs font-bold text-indigo-600 hover:underline">
              View Claims Hub
            </Link>
          </div>

          <div className="space-y-3">
            {claimsQueue.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No pending claims awaiting review.</p>
            ) : (
              claimsQueue.map(c => (
                <div key={c.claim_id} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{c.item_name}</div>
                    <div className="text-slate-500">Claimant: {c.claimant_name}</div>
                    <div className="text-indigo-600 font-semibold">Score: {c.verification_score}%</div>
                  </div>
                  <Link to="/claims" className="font-bold text-indigo-600 hover:underline">
                    Moderate →
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
