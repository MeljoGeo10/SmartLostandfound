import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { itemService } from '../services/api';
import ItemCard from '../components/ItemCard';
import { User, Mail, Phone, BadgeCheck, Shield, FileText } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadUserItems();
    }
  }, [user]);

  const loadUserItems = async () => {
    setLoading(true);
    try {
      const res = await itemService.getItems({ user_id: user.user_id });
      setMyItems(res.data.items || []);
    } catch (err) {
      console.error('Failed to load user items:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Profile Card Header */}
      <div className="card-glass p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-6">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center text-white font-extrabold text-3xl shadow-xl">
          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>

        <div className="space-y-1 text-center md:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <h1 className="font-heading font-extrabold text-2xl text-slate-900">{user.name}</h1>
            <span className="bg-blue-100 text-blue-800 text-xs font-extrabold px-3 py-0.5 rounded-full border border-blue-300">
              {user.role} ROLE
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500 pt-1">
            <div className="flex items-center space-x-1">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>{user.phone}</span>
            </div>
            <div className="flex items-center space-x-1">
              <BadgeCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Roll/ID: {user.student_staff_id}</span>
            </div>
          </div>
        </div>
      </div>

      {/* User Personal Report History */}
      <div className="space-y-4">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="font-heading font-extrabold text-xl text-slate-900 flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span>My Reported Items History ({myItems.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            List of lost and found items you have submitted to the campus system.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400">
            <div className="w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-xs">Loading report history...</p>
          </div>
        ) : myItems.length === 0 ? (
          <div className="card-glass p-8 rounded-2xl text-center text-slate-500 text-xs">
            You have not submitted any item reports yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {myItems.map(item => (
              <ItemCard key={item.item_id} item={item} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
