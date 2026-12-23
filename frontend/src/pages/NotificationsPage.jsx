import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { notificationService } from '../services/api';
import { Bell, Sparkles, AlertTriangle, CheckCircle2, Info, ArrowRight } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getNotifications();
      setNotifications(res.data.notifications || []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      loadNotifications();
    } catch (err) {}
  };

  const getIcon = (type) => {
    if (type === 'MATCH_ALERT') return <Sparkles className="w-5 h-5 text-amber-500" />;
    if (type === 'URGENT_ALERT') return <AlertTriangle className="w-5 h-5 text-red-500" />;
    if (type === 'SUCCESS') return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    return <Info className="w-5 h-5 text-blue-500" />;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight flex items-center space-x-2">
          <Bell className="w-7 h-7 text-blue-600" />
          <span>System Alerts & Notifications</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Receive real-time match alerts, claim approval updates, and priority urgent report notifications.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-medium">Loading notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="card-glass p-12 rounded-3xl text-center space-y-3 border border-slate-200">
          <Bell className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-heading font-bold text-slate-800 text-base">No Notifications Yet</h3>
          <p className="text-xs text-slate-500">
            System alerts regarding AI matches and claim updates will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => (
            <div
              key={n.notification_id}
              className={`p-5 rounded-2xl border transition-all flex items-start space-x-4 ${n.is_read ? 'bg-white border-slate-200 opacity-80' : 'bg-blue-50/50 border-blue-200 shadow-sm'}`}
            >
              <div className="p-2.5 bg-white rounded-xl shadow-sm shrink-0">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-slate-900 text-sm">{n.title}</h3>
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>

                {n.link_url && (
                  <div className="pt-2 flex items-center space-x-4">
                    <Link
                      to={n.link_url}
                      onClick={() => handleMarkAsRead(n.notification_id)}
                      className="text-xs font-bold text-blue-600 hover:underline inline-flex items-center space-x-1"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    {!n.is_read && (
                      <button
                        onClick={() => handleMarkAsRead(n.notification_id)}
                        className="text-[11px] text-slate-500 hover:text-slate-900"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
