import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { itemService, claimService, matchService } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import UrgentBadge from '../components/UrgentBadge';
import MatchConfidenceBadge from '../components/MatchConfidenceBadge';
import { 
  Tag, MapPin, Calendar, Clock, User, Phone, Mail, 
  ShieldCheck, Lock, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, Upload
} from 'lucide-react';

export default function ItemDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isStaff } = useAuth();

  const [item, setItem] = useState(null);
  const [verificationQuestions, setVerificationQuestions] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Claim Modal State
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimAnswers, setClaimAnswers] = useState({});
  const [claimComments, setClaimComments] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [claimSubmitting, setClaimSubmitting] = useState(false);
  const [claimSuccessMsg, setClaimSuccessMsg] = useState('');

  useEffect(() => {
    loadItemDetails();
  }, [id]);

  const loadItemDetails = async () => {
    setLoading(true);
    try {
      const res = await itemService.getItemById(id);
      if (res.data.success) {
        setItem(res.data.item);
        setVerificationQuestions(res.data.verification_questions || []);
        setMatches(res.data.matches || []);
      }
    } catch (err) {
      setError('Item not found or error loading details.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAnswerChange = (questionId, value) => {
    setClaimAnswers({
      ...claimAnswers,
      [questionId]: value
    });
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setClaimSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('item_id', item.item_id);
      formData.append('answers', JSON.stringify(claimAnswers));
      formData.append('comments', claimComments);

      if (proofImage) {
        formData.append('proof_image', proofImage);
      }

      const res = await claimService.submitClaim(formData);
      if (res.data.success) {
        setClaimSuccessMsg(`Claim submitted successfully! Computed verification score: ${res.data.verification_score}%. Staff review pending.`);
        setClaimModalOpen(false);
        loadItemDetails();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit ownership claim.');
    } finally {
      setClaimSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <p className="text-xs font-medium">Loading item details...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
        <h2 className="font-heading font-bold text-xl text-slate-900">{error || 'Item not found'}</h2>
        <Link to="/search" className="inline-block bg-blue-600 text-white text-xs font-bold px-4 py-2 rounded-xl">
          Return to Item Search
        </Link>
      </div>
    );
  }

  const isLost = item.item_type === 'LOST';

  // Lifecycle Steps
  const steps = isLost 
    ? ['Reported', 'Under Review', 'Possible Match', 'Match Confirmed', 'Claim Submitted', 'Verified', 'Recovered']
    : ['Found', 'Reported', 'Under Review', 'Possible Match', 'Owner Identified', 'Claim Verification', 'Returned'];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Previous Page</span>
      </button>

      {claimSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-4 rounded-2xl flex items-center space-x-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{claimSuccessMsg}</span>
        </div>
      )}

      {/* Main Grid: Item Visuals & Meta */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left: Large Photograph */}
        <div className="space-y-4">
          <div className="relative h-96 bg-slate-900 rounded-3xl overflow-hidden shadow-xl border border-slate-200">
            <img
              src={item.image_url || '/uploads/demo_iphone14.jpg'}
              alt={item.item_name}
              className="w-full h-full object-cover"
              onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=60'; }}
            />
            <div className="absolute top-4 left-4 flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-xl text-xs font-extrabold uppercase tracking-wider text-white shadow-lg ${isLost ? 'bg-rose-600' : 'bg-emerald-600'}`}>
                {item.item_type} REPORT
              </span>
              <UrgentBadge isUrgent={item.is_urgent} />
            </div>

            <div className="absolute bottom-4 right-4">
              <StatusBadge status={item.status} />
            </div>
          </div>

          {/* Reporter Information Widget */}
          <div className="card-glass p-5 rounded-2xl border border-slate-200 text-xs space-y-2">
            <div className="flex items-center space-x-2 text-slate-800 font-bold">
              <User className="w-4 h-4 text-blue-600" />
              <span>Reported By: {item.reporter_name}</span>
            </div>
            <div className="text-slate-500 pl-6 space-y-1">
              <div className="flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{item.reporter_email}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>Contact via: {item.contact_preference}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Meta & Details */}
        <div className="space-y-6">
          
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 mb-1">
              <Tag className="w-4 h-4" />
              <span>{item.category}</span>
            </div>
            <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight">
              {item.item_name}
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-mono">Report ID: #{item.item_id}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
            <h3 className="font-bold text-slate-900 mb-1">Description</h3>
            <p>{item.description}</p>
          </div>

          {/* Attributes Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-400 block font-medium">Color</span>
              <span className="font-bold text-slate-900">{item.color}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-400 block font-medium">Brand & Model</span>
              <span className="font-bold text-slate-900">{item.brand || 'N/A'} {item.model ? `(${item.model})` : ''}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-400 block font-medium">Location</span>
              <span className="font-bold text-slate-900">{item.location}</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
              <span className="text-slate-400 block font-medium">Date & Time</span>
              <span className="font-bold text-slate-900">{item.date} at {item.time || '12:00'}</span>
            </div>
          </div>

          {/* Claim Action Button */}
          {user && (
            <div className="pt-2">
              <button
                onClick={() => setClaimModalOpen(true)}
                disabled={item.status === 'RECOVERED' || item.status === 'RETURNED'}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-bold py-3.5 px-6 rounded-2xl text-xs transition-colors shadow-lg flex items-center justify-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {item.status === 'RECOVERED' ? 'Item Already Recovered' : 'Submit Ownership Claim & Verify'}
                </span>
              </button>
            </div>
          )}

        </div>

      </div>

      {/* ITEM LIFECYCLE PROGRESS TRACKER */}
      <div className="card-glass p-6 rounded-3xl border border-slate-200 space-y-4">
        <h3 className="font-heading font-bold text-slate-900 text-sm flex items-center space-x-2">
          <Clock className="w-4 h-4 text-blue-600" />
          <span>Item Recovery Lifecycle Status Flow</span>
        </h3>

        <div className="flex items-center justify-between overflow-x-auto py-2">
          {steps.map((stepName, idx) => {
            const isCurrent = item.status.replace(/_/g, ' ').toUpperCase().includes(stepName.toUpperCase());
            return (
              <div key={idx} className="flex items-center space-x-2 shrink-0 px-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${isCurrent ? 'bg-blue-600 text-white ring-4 ring-blue-100' : 'bg-slate-200 text-slate-600'}`}>
                  {idx + 1}
                </div>
                <span className={`text-xs font-semibold ${isCurrent ? 'text-blue-600' : 'text-slate-500'}`}>
                  {stepName}
                </span>
                {idx < steps.length - 1 && (
                  <div className="w-8 h-0.5 bg-slate-200"></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* AI MATCH CANDIDATES LIST */}
      {matches.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-slate-900 text-lg flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>AI Generated Potential Matches</span>
            </h3>
            <Link to="/matches" className="text-xs font-bold text-blue-600 hover:underline">
              View All Matches Hub →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map(m => (
              <div key={m.match_id} className="card-glass p-5 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <MatchConfidenceBadge score={m.total_score} level={m.match_level} />
                  <span className="text-[10px] text-slate-400 font-mono">Match #{m.match_id}</span>
                </div>

                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-900">
                    Candidate: {isLost ? m.found_name : m.lost_name}
                  </div>
                  <div className="text-slate-500">
                    Category: {isLost ? m.found_category : m.lost_category}
                  </div>
                </div>

                {/* Weighted Breakdown */}
                <div className="grid grid-cols-4 gap-1 text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                  <div>Category: <b className="text-slate-800">{m.category_score}%</b></div>
                  <div>Text: <b className="text-slate-800">{m.text_score}%</b></div>
                  <div>Color: <b className="text-slate-800">{m.color_score}%</b></div>
                  <div>Brand: <b className="text-slate-800">{m.brand_score}%</b></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CLAIM & OWNERSHIP VERIFICATION MODAL */}
      {claimModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full rounded-3xl p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center space-x-2 text-indigo-900 font-heading font-bold text-base">
                <Lock className="w-5 h-5 text-indigo-600" />
                <span>Ownership Verification Questions</span>
              </div>
              <button onClick={() => setClaimModalOpen(false)} className="text-slate-400 hover:text-slate-700 font-bold text-sm">
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Answer the private verification questions below set by the owner. System will compute a verification score.
            </p>

            <form onSubmit={handleClaimSubmit} className="space-y-4">
              
              {verificationQuestions.length === 0 ? (
                <div className="text-xs text-amber-800 bg-amber-50 p-3.5 rounded-xl border border-amber-200">
                  No hidden verification questions defined for this item. Submit comments or proof image to proceed.
                </div>
              ) : (
                verificationQuestions.map((vq, idx) => (
                  <div key={vq.question_id || idx} className="space-y-1.5 bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <label className="block text-xs font-bold text-slate-800">
                      Question #{idx + 1}: {vq.question}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Type your answer..."
                      value={claimAnswers[vq.question_id] || ''}
                      onChange={(e) => handleClaimAnswerChange(vq.question_id, e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
                    />
                  </div>
                ))
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Additional Proof / Comments
                </label>
                <textarea
                  rows="2"
                  value={claimComments}
                  onChange={(e) => setClaimComments(e.target.value)}
                  placeholder="Provide purchase invoice number, serial receipt, or context..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Upload Proof Image (Optional)
                </label>
                <input
                  type="file"
                  onChange={(e) => setProofImage(e.target.files[0])}
                  className="text-xs text-slate-600"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimModalOpen(false)}
                  className="w-1/2 bg-slate-100 text-slate-700 font-bold text-xs py-3 rounded-xl"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={claimSubmitting}
                  className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl shadow-lg"
                >
                  {claimSubmitting ? 'Calculating Score...' : 'Submit Claim & Answers'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
