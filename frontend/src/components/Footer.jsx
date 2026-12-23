import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, HeartHandshake, Lock, PhoneCall, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-white font-heading font-bold text-base">
              <ShieldCheck className="w-5 h-5 text-blue-500" />
              <span>Smart Lost & Found</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              AI-Powered Campus Recovery System combining weighted multi-attribute similarity matching, image feature extraction, and ownership verification questions.
            </p>
            <div className="text-[11px] text-slate-500 font-mono">
              BCA Final Year Project Demonstration 2026
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Item Recovery Lifecycle</h4>
            <ul className="space-y-2">
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                <span>1. Report Lost or Found Item</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>2. AI Weighted Similarity Engine</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                <span>3. Ownership Verification Check</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>4. Staff Handover & Recovery</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Quick Navigation</h4>
            <ul className="space-y-2">
              <li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard Overview</Link></li>
              <li><Link to="/search" className="hover:text-white transition-colors">Search Lost & Found Database</Link></li>
              <li><Link to="/matches" className="hover:text-white transition-colors">AI Potential Matches</Link></li>
              <li><Link to="/report-lost" className="hover:text-white transition-colors">Report a Lost Item</Link></li>
              <li><Link to="/report-found" className="hover:text-white transition-colors">Report a Found Item</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Campus Security Office</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <PhoneCall className="w-4 h-4 text-blue-400" />
                <span>+91 9876543210 (Ext: 402)</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-blue-400" />
                <span>lostandfound@campus.edu</span>
              </div>
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <span>Private verification data is encrypted</span>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-[11px] text-slate-500">
          <p>© 2026 Smart Lost & Found. Built for Academic Project Demonstration.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <span>React + Vite</span>
            <span>•</span>
            <span>Express REST API</span>
            <span>•</span>
            <span>PostgreSQL Schema</span>
            <span>•</span>
            <span>Python AI Engine</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
