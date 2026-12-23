import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function UrgentBadge({ isUrgent }) {
  if (!isUrgent) return null;

  return (
    <span className="inline-flex items-center space-x-1 bg-red-600 text-white text-[11px] font-extrabold uppercase px-2 py-0.5 rounded shadow-sm animate-pulse tracking-wider">
      <AlertTriangle className="w-3 h-3" />
      <span>URGENT</span>
    </span>
  );
}
