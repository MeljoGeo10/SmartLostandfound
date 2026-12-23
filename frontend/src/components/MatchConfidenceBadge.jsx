import React from 'react';
import { Sparkles } from 'lucide-react';

export default function MatchConfidenceBadge({ score, level }) {
  const numScore = parseFloat(score || 0);

  let matchLevel = level;
  if (!matchLevel) {
    if (numScore >= 90) matchLevel = 'Strong Match';
    else if (numScore >= 70) matchLevel = 'Possible Match';
    else matchLevel = 'Weak Match';
  }

  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-300';
  if (matchLevel === 'Strong Match') {
    badgeStyle = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
  } else if (matchLevel === 'Possible Match') {
    badgeStyle = 'bg-amber-100 text-amber-900 border-amber-300 font-semibold';
  } else {
    badgeStyle = 'bg-slate-100 text-slate-600 border-slate-200';
  }

  return (
    <div className="inline-flex items-center space-x-1.5">
      <span className={`px-2.5 py-1 rounded-lg text-xs border flex items-center space-x-1 ${badgeStyle}`}>
        <Sparkles className="w-3.5 h-3.5" />
        <span>MATCH SCORE: {numScore}%</span>
      </span>
      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">({matchLevel})</span>
    </div>
  );
}
