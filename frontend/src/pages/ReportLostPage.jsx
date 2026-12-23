import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemService } from '../services/api';
import MatchConfidenceBadge from '../components/MatchConfidenceBadge';
import { 
  AlertCircle, Upload, Plus, Trash2, ShieldCheck, Sparkles, 
  Tag, MapPin, Calendar, Clock, Lock, CheckCircle2, ArrowRight
} from 'lucide-react';

const CATEGORIES = [
  'Mobile Phone', 'Laptop', 'Bag', 'Wallet', 'ID Card', 
  'Documents', 'Keys', 'Watch', 'Electronics', 'Books', 'Accessories', 'Other'
];

export default function ReportLostPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    item_name: '',
    category: 'Mobile Phone',
    description: '',
    brand: '',
    color: '',
    model: '',
    serial_number: '',
    date: new Date().toISOString().split('T')[0],
    time: '12:00',
    location: '',
    contact_preference: 'PHONE',
    is_urgent: false
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Private Ownership Verification Questions
  const [verificationQuestions, setVerificationQuestions] = useState([
    { question: 'What is a unique mark, sticker, or lockscreen photo on this item?', answer: '' }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [matchesFound, setMatchesFound] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAddQuestion = () => {
    setVerificationQuestions([
      ...verificationQuestions,
      { question: '', answer: '' }
    ]);
  };

  const handleRemoveQuestion = (index) => {
    setVerificationQuestions(verificationQuestions.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...verificationQuestions];
    updated[index][field] = value;
    setVerificationQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });

      if (imageFile) {
        data.append('image', imageFile);
      }

      // Append verification questions JSON
      data.append('verification_questions', JSON.stringify(verificationQuestions));

      const res = await itemService.reportLost(data);

      if (res.data.success) {
        if (res.data.possible_matches && res.data.possible_matches.length > 0) {
          setMatchesFound(res.data.possible_matches);
        } else {
          navigate(`/item/${res.data.item.item_id}?reported=true`);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit lost item report.');
    } finally {
      setLoading(false);
    }
  };

  if (matchesFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl mx-auto flex items-center justify-center shadow-xl">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="font-heading font-extrabold text-2xl text-emerald-900">
            Lost Item Report Submitted & AI Matches Found!
          </h2>
          <p className="text-xs text-emerald-700 max-w-xl mx-auto">
            Our AI matching engine scanned existing found items and identified potential matches. Review the scores below to submit an ownership claim.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left pt-4">
            {matchesFound.map((m, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-md space-y-3">
                <MatchConfidenceBadge score={m.total_score} level={m.match_level} />
                <div className="text-xs text-slate-800 font-semibold">
                  Found Item Match Candidate (Score: {m.total_score}%)
                </div>
                <div className="text-xs text-slate-500 space-y-1">
                  <div>Category score: {m.category_score}%</div>
                  <div>Text score: {m.text_score}%</div>
                  <div>Color score: {m.color_score}%</div>
                </div>
                <button
                  onClick={() => navigate(`/item/${m.found_item_id}`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-xl"
                >
                  View Candidate & Verify Ownership →
                </button>
              </div>
            ))}
          </div>

          <div className="pt-6">
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-slate-900 text-white font-bold text-xs px-6 py-3 rounded-xl"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      <div className="border-b border-slate-200 pb-4">
        <span className="bg-rose-100 text-rose-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          Lost Item Report
        </span>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight mt-2">
          Report Lost Belonging
        </h1>
        <p className="text-xs text-slate-500">
          Fill in accurate details to trigger the AI matching engine against turned-in found items.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-4 rounded-xl flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Section 1: Item Basic Details */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <Tag className="w-4 h-4 text-blue-600" />
            <span>1. Basic Item Identification</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Item Name *
              </label>
              <input
                type="text"
                name="item_name"
                required
                value={formData.item_name}
                onChange={handleInputChange}
                placeholder="e.g. Black Apple iPhone 14 Pro"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Detailed Description *
            </label>
            <textarea
              name="description"
              required
              rows="3"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe distinguishing features, stickers, contents, scratches..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Color *
              </label>
              <input
                type="text"
                name="color"
                required
                value={formData.color}
                onChange={handleInputChange}
                placeholder="e.g. Black, Silver, Blue"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Brand
              </label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                placeholder="e.g. Apple, Dell, Nike"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Model / Serial No.
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleInputChange}
                placeholder="e.g. XPS 13 9310"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Time & Location */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>2. Lost Date & Campus Location</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Lost Date *
              </label>
              <input
                type="date"
                name="date"
                required
                value={formData.date}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Approximate Time
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleInputChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Campus Location *
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g. Central Library 2nd Floor"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <input
              type="checkbox"
              id="is_urgent"
              name="is_urgent"
              checked={formData.is_urgent}
              onChange={handleInputChange}
              className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
            />
            <label htmlFor="is_urgent" className="text-xs font-bold text-red-700 cursor-pointer">
              Mark as URGENT (Priority processing for ID Cards, Laptops, Wallets & Phones)
            </label>
          </div>
        </div>

        {/* Section 3: Image Upload */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <Upload className="w-4 h-4 text-purple-600" />
            <span>3. Photograph Upload</span>
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-32 h-32 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <Upload className="w-8 h-8 text-slate-400" />
              )}
            </div>

            <div className="space-y-2">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="text-[11px] text-slate-400">
                Upload clear image of the item. Supported formats: JPG, PNG, WEBP (Max 5MB).
              </p>
            </div>
          </div>
        </div>

        {/* Section 4: Hidden Ownership Verification Questions */}
        <div className="bg-gradient-to-br from-indigo-50/80 to-blue-50/80 p-6 rounded-2xl border border-indigo-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading font-bold text-indigo-950 text-base flex items-center space-x-2">
                <Lock className="w-4 h-4 text-indigo-600" />
                <span>4. Private Ownership Verification Questions (Security Feature)</span>
              </h2>
              <p className="text-xs text-indigo-700 mt-0.5">
                These questions and answers remain STRICTLY PRIVATE. Claimants must answer them to verify true ownership.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {verificationQuestions.map((vq, index) => (
              <div key={index} className="bg-white p-4 rounded-xl border border-indigo-200 shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-indigo-900">Question #{index + 1}</span>
                  {verificationQuestions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(index)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Verification Question (e.g., What was inside the bag?)"
                    value={vq.question}
                    onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs"
                  />

                  <input
                    type="text"
                    required
                    placeholder="Private Correct Answer (Hidden from public)"
                    value={vq.answer}
                    onChange={(e) => handleQuestionChange(index, 'answer', e.target.value)}
                    className="w-full px-3 py-2 bg-indigo-50/50 border border-indigo-300 rounded-lg text-xs font-semibold text-indigo-900"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddQuestion}
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-white px-3 py-2 rounded-xl border border-indigo-200 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add Another Verification Question</span>
            </button>
          </div>
        </div>

        {/* Submit CTA */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-4 px-6 rounded-2xl text-sm transition-colors shadow-xl flex items-center justify-center space-x-2"
        >
          {loading ? (
            <span>Submitting Report & Executing AI Matching...</span>
          ) : (
            <>
              <span>Submit Lost Report & Run AI Match</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

      </form>
    </div>
  );
}
