import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import UrgentBadge from './UrgentBadge';
import { MapPin, Calendar, Tag, ArrowRight, ShieldAlert } from 'lucide-react';

export default function ItemCard({ item }) {
  const isLost = item.item_type === 'LOST';

  return (
    <div className={`card-glass card-hover rounded-2xl overflow-hidden flex flex-col justify-between border ${item.is_urgent ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200'}`}>
      
      <div>
        {/* Card Header Image */}
        <div className="relative h-48 bg-slate-100 overflow-hidden">
          <img
            src={item.image_url || '/uploads/demo_iphone14.jpg'}
            alt={item.item_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=60'; }}
          />

          <div className="absolute top-3 left-3 flex items-center space-x-1.5">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider text-white shadow-md ${isLost ? 'bg-rose-600' : 'bg-emerald-600'}`}>
              {item.item_type}
            </span>
            <UrgentBadge isUrgent={item.is_urgent} />
          </div>

          <div className="absolute bottom-3 right-3">
            <StatusBadge status={item.status} />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5">
          <div className="flex items-center space-x-2 text-xs text-blue-600 font-semibold mb-1">
            <Tag className="w-3.5 h-3.5" />
            <span>{item.category}</span>
          </div>

          <h3 className="font-heading font-bold text-slate-900 text-base line-clamp-1 mb-2">
            {item.item_name}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {item.description}
          </p>

          <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
            <div className="flex items-center space-x-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{item.location}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{item.date} {item.time ? `at ${item.time}` : ''}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer Actions */}
      <div className="px-5 pb-5 pt-0 flex items-center justify-between">
        {item.brand && (
          <span className="text-[11px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded">
            {item.brand}
          </span>
        )}
        
        <Link
          to={`/item/${item.item_id}`}
          className="ml-auto inline-flex items-center space-x-1 text-xs font-bold text-blue-600 hover:text-blue-700 group"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

    </div>
  );
}
