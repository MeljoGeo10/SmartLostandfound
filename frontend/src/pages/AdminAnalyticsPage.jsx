import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { BarChart3, Calendar, Filter, TrendingUp, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [range]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const params = { range };
      if (range === 'custom' && startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      const res = await adminService.getAnalytics(params);
      if (res.data.success) {
        setData(res.data.analytics);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSearch = (e) => {
    e.preventDefault();
    if (startDate && endDate) {
      setRange('custom');
      loadAnalytics();
    }
  };

  if (loading || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-medium">Generating analytics visualizations...</p>
      </div>
    );
  }

  // Chart 1: Lost vs Found Doughnut Data
  const lostCount = data.lostVsFound?.find(x => x.item_type === 'LOST')?.count || 0;
  const foundCount = data.lostVsFound?.find(x => x.item_type === 'FOUND')?.count || 0;

  const lostVsFoundChart = {
    labels: ['Lost Items Reported', 'Found Items Turned In'],
    datasets: [
      {
        data: [lostCount, foundCount],
        backgroundColor: ['#ef4444', '#10b981'],
        borderWidth: 0
      }
    ]
  };

  // Chart 2: Category Breakdown Bar Chart
  const categoryLabels = data.categoryStats?.map(x => x.category) || [];
  const categoryCounts = data.categoryStats?.map(x => x.count) || [];

  const categoryChart = {
    labels: categoryLabels,
    datasets: [
      {
        label: 'Items Reported by Category',
        data: categoryCounts,
        backgroundColor: '#3b82f6',
        borderRadius: 8
      }
    ]
  };

  // Chart 3: Match Confidence Bar Chart
  const matchLabels = data.matchConfidence?.map(x => x.match_level) || ['Strong Match', 'Possible Match'];
  const matchCounts = data.matchConfidence?.map(x => x.count) || [7, 3];

  const matchChart = {
    labels: matchLabels,
    datasets: [
      {
        label: 'Match Confidence Count',
        data: matchCounts,
        backgroundColor: ['#10b981', '#f59e0b', '#94a3b8'],
        borderRadius: 8
      }
    ]
  };

  // Chart 4: Location Stats Bar Chart
  const locLabels = data.locationStats?.map(x => x.location) || [];
  const locCounts = data.locationStats?.map(x => x.count) || [];

  const locationChart = {
    labels: locLabels,
    datasets: [
      {
        label: 'Reports by Campus Location',
        data: locCounts,
        backgroundColor: '#8b5cf6',
        borderRadius: 8
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Campus Analytics Engine
          </span>
          <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight mt-1">
            Data Analytics & Recovery Metrics
          </h1>
          <p className="text-xs text-slate-500">
            Statistical breakdown of reports, recovery success percentages, category frequencies, and match confidence.
          </p>
        </div>

        {/* DATE RANGE FILTER TABS */}
        <div className="flex flex-wrap items-center bg-slate-100 p-1.5 rounded-2xl text-xs font-bold gap-1">
          <button
            onClick={() => setRange('today')}
            className={`px-3 py-1.5 rounded-xl transition-colors ${range === 'today' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Today
          </button>
          <button
            onClick={() => setRange('7d')}
            className={`px-3 py-1.5 rounded-xl transition-colors ${range === '7d' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setRange('30d')}
            className={`px-3 py-1.5 rounded-xl transition-colors ${range === '30d' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setRange('6m')}
            className={`px-3 py-1.5 rounded-xl transition-colors ${range === '6m' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
          >
            Last 6 Months
          </button>
        </div>
      </div>

      {/* SUMMARY KPI BANNER */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        <div className="card-glass p-5 rounded-2xl border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Reports</span>
          <div className="font-heading font-extrabold text-3xl text-slate-900 mt-1">{data.totalReports}</div>
          <span className="text-[10px] text-slate-400">Items recorded</span>
        </div>

        <div className="card-glass p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20">
          <span className="text-[11px] font-bold text-emerald-700 uppercase">Recovery Rate</span>
          <div className="font-heading font-extrabold text-3xl text-emerald-700 mt-1">{data.recoveryRate}%</div>
          <span className="text-[10px] text-emerald-600 font-semibold">{data.recoveredCount} items recovered</span>
        </div>

        <div className="card-glass p-5 rounded-2xl border border-amber-200 bg-amber-50/20">
          <span className="text-[11px] font-bold text-amber-800 uppercase">Avg Match Score</span>
          <div className="font-heading font-extrabold text-3xl text-amber-700 mt-1">{data.avgMatchScore}%</div>
          <span className="text-[10px] text-amber-600 font-semibold">AI confidence rating</span>
        </div>

        <div className="card-glass p-5 rounded-2xl border border-red-200 bg-red-50/20">
          <span className="text-[11px] font-bold text-red-700 uppercase">Urgent Items</span>
          <div className="font-heading font-extrabold text-3xl text-red-700 mt-1">{data.urgentCount}</div>
          <span className="text-[10px] text-red-600 font-semibold">Priority items</span>
        </div>

        <div className="card-glass p-5 rounded-2xl border border-purple-200 bg-purple-50/20 col-span-2 md:col-span-1">
          <span className="text-[11px] font-bold text-purple-800 uppercase">Active Matches</span>
          <div className="font-heading font-extrabold text-3xl text-purple-800 mt-1">10</div>
          <span className="text-[10px] text-purple-600 font-semibold">Generating alerts</span>
        </div>

      </div>

      {/* CHARTS GRID SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Lost vs Found Distribution */}
        <div className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="font-heading font-bold text-slate-900 text-sm">
            1. Lost vs Found Items Ratio
          </h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={lostVsFoundChart} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        {/* Chart 2: Items by Category */}
        <div className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="font-heading font-bold text-slate-900 text-sm">
            2. Most Common Lost & Found Categories
          </h3>
          <div className="h-64">
            <Bar data={categoryChart} options={{ maintainAspectRatio: false, responsive: true }} />
          </div>
        </div>

        {/* Chart 3: Match Confidence Level */}
        <div className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="font-heading font-bold text-slate-900 text-sm">
            3. AI Match Confidence Score Distribution
          </h3>
          <div className="h-64">
            <Bar data={matchChart} options={{ maintainAspectRatio: false, responsive: true }} />
          </div>
        </div>

        {/* Chart 4: Location-wise Hotspots */}
        <div className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="font-heading font-bold text-slate-900 text-sm">
            4. Top Campus Incident Locations
          </h3>
          <div className="h-64">
            <Bar data={locationChart} options={{ maintainAspectRatio: false, responsive: true }} />
          </div>
        </div>

      </div>

    </div>
  );
}
