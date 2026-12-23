import React from 'react';

export default function StatusBadge({ status, type }) {
  const s = (status || '').toUpperCase();

  let styles = 'bg-slate-100 text-slate-700 border-slate-300';

  if (type === 'LOST') {
    styles = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
  } else if (type === 'FOUND') {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold';
  }

  if (s === 'POSSIBLE_MATCH') {
    styles = 'bg-amber-50 text-amber-800 border-amber-300 font-semibold';
  } else if (s === 'CLAIM_SUBMITTED') {
    styles = 'bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold';
  } else if (s === 'RECOVERED' || s === 'RETURNED' || s === 'CLAIMED') {
    styles = 'bg-teal-50 text-teal-800 border-teal-300 font-bold';
  } else if (s === 'UNDER_REVIEW') {
    styles = 'bg-blue-50 text-blue-700 border-blue-200 font-medium';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs border ${styles}`}>
      {type ? `${type}: ` : ''}{s.replace(/_/g, ' ')}
    </span>
  );
}
