import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { claimService } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { FileText, CheckCircle2, XCircle, Clock, Lock, ShieldCheck, User, AlertCircle } from 'lucide-react';

export default function ClaimsPage() {
  const { user, isStaff, isAdmin } = useAuth();
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  // Review modal state for staff/admin
  const [reviewingClaim, setReviewingClaim] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [handoverLocation, setHandoverLocation] = useState('Main Security & Student Affairs Office');
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const res = await claimService.getClaims();
      setClaims(res.data.claims || []);
    } catch (err) {
      setError('Failed to load claims list.');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (claimId) => {
    setSubmittingAction(true);
    try {
      const res = await claimService.approveClaim(claimId, {
        admin_notes: adminNotes || 'Ownership verified and approved by staff.',
        handover_location: handoverLocation
      });
      if (res.data.success) {
        setActionMsg('Claim approved successfully! Item status updated to RECOVERED and recovery record generated.');
        setReviewingClaim(null);
        loadClaims();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve claim.');
    } finally {
      setSubmittingAction(false);
    }
  };

  const handleReject = async (claimId) => {
    setSubmittingAction(true);
    try {
      const res = await claimService.rejectClaim(claimId, {
        admin_notes: adminNotes || 'Verification answers did not match.'
      });
      if (res.data.success) {
        setActionMsg('Claim rejected.');
        setReviewingClaim(null);
        loadClaims();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject claim.');
    } finally {
      setSubmittingAction(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <div className="border-b border-slate-200 pb-4">
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight">
          {isStaff ? 'Campus Ownership Claims Moderation' : 'My Recovery Claims'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isStaff 
            ? 'Review claimant verification responses against hidden correct details and approve item handovers.'
            : 'Track the status and ownership verification scores of claims you submitted for items.'}
        </p>
      </div>

      {actionMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-4 rounded-2xl flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-4 rounded-2xl flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-medium">Loading claims queue...</p>
        </div>
      ) : claims.length === 0 ? (
        <div className="card-glass p-12 rounded-3xl text-center space-y-3 border border-slate-200">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="font-heading font-bold text-slate-800 text-base">No Active Claims Found</h3>
          <p className="text-xs text-slate-500">
            Submit a claim on any lost or found item details page to trigger verification.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map(claim => (
            <div key={claim.claim_id} className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
              
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-3">
                  <span className="font-bold text-slate-900 text-sm">Claim #{claim.claim_id}</span>
                  <StatusBadge status={claim.status} />
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    Verification Score: {claim.verification_score}%
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  Submitted: {new Date(claim.created_at).toLocaleDateString()}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                
                {/* Item Details */}
                <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                  <img src={claim.image_url} alt="" className="w-14 h-14 rounded-xl object-cover bg-white shrink-0" />
                  <div className="truncate">
                    <div className="font-bold text-slate-900 truncate">{claim.item_name}</div>
                    <div className="text-slate-500">Category: {claim.category}</div>
                    <div className="text-slate-500 truncate">📍 {claim.location}</div>
                  </div>
                </div>

                {/* Claimant Details */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900 flex items-center space-x-1">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>Claimant: {claim.claimant_name}</span>
                  </div>
                  <div className="text-slate-500">{claim.claimant_email}</div>
                  <div className="text-slate-500">Roll/ID: {claim.claimant_code}</div>
                </div>

                {/* Verification Status Summary */}
                <div className="bg-indigo-50/50 p-3.5 rounded-2xl border border-indigo-200/60 space-y-1">
                  <div className="font-bold text-indigo-950 flex items-center space-x-1">
                    <Lock className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Security Verification Result</span>
                  </div>
                  <div className="text-indigo-900 font-semibold">
                    Status: {claim.verification_status}
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-2">
                    Comments: "{claim.comments || 'No additional comments.'}"
                  </p>
                </div>

              </div>

              {/* Staff/Admin Moderation Controls */}
              {isStaff && (
                <div className="flex justify-end space-x-3 pt-2 border-t border-slate-100">
                  <button
                    onClick={() => {
                      setReviewingClaim(claim);
                      setAdminNotes(claim.admin_notes || '');
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition-colors"
                  >
                    Review Answers & Decide Claim →
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      )}

      {/* STAFF / ADMIN CLAIM REVIEW MODAL */}
      {reviewingClaim && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-heading font-bold text-slate-900 text-base">
                  Claim Moderation Review (Claim #{reviewingClaim.claim_id})
                </h3>
                <p className="text-xs text-slate-500">
                  Calculated Verification Match Score: <b className="text-emerald-600">{reviewingClaim.verification_score}%</b>
                </p>
              </div>
              <button onClick={() => setReviewingClaim(null)} className="text-slate-400 hover:text-slate-700 font-bold text-sm">
                ✕
              </button>
            </div>

            {/* ANSWERS COMPARISON */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                Claimant Answers vs Official Hidden Answers
              </h4>

              {reviewingClaim.official_verification_questions && reviewingClaim.official_verification_questions.length > 0 ? (
                reviewingClaim.official_verification_questions.map((vq, idx) => {
                  const claimantAns = (reviewingClaim.parsed_answers && (reviewingClaim.parsed_answers[vq.question_id] || reviewingClaim.parsed_answers[String(vq.question_id)])) || 'No answer submitted';
                  return (
                    <div key={idx} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs space-y-2">
                      <div className="font-bold text-slate-900">Q: {vq.question}</div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-white p-2 rounded-xl border border-slate-200">
                          <span className="text-[10px] text-slate-400 block font-medium">Claimant Answer</span>
                          <span className="font-bold text-blue-700">{claimantAns}</span>
                        </div>
                        <div className="bg-indigo-50 p-2 rounded-xl border border-indigo-200">
                          <span className="text-[10px] text-indigo-400 block font-medium">Official Hidden Answer</span>
                          <span className="font-bold text-indigo-900">{vq.correct_answer}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-500">No hidden verification questions were set by original reporter.</p>
              )}
            </div>

            {/* Handover Location & Admin Notes */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Handover Location
                </label>
                <input
                  type="text"
                  value={handoverLocation}
                  onChange={(e) => setHandoverLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Admin Notes / Remarks
                </label>
                <textarea
                  rows="2"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Notes regarding physical ID check or approval..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                ></textarea>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                disabled={submittingAction}
                onClick={() => handleReject(reviewingClaim.claim_id)}
                className="w-1/2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl shadow"
              >
                Reject Claim
              </button>

              <button
                type="button"
                disabled={submittingAction}
                onClick={() => handleApprove(reviewingClaim.claim_id)}
                className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow"
              >
                Approve & Mark Recovered
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
