import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { itemService } from '../services/api';
import MatchConfidenceBadge from '../components/MatchConfidenceBadge';
import { 
  AlertCircle, Upload, Sparkles, Tag, MapPin, 
  CheckCircle2, ArrowRight, PlusCircle
} from 'lucide-react';

const CATEGORIES = [
  'Mobile Phone', 'Laptop', 'Bag', 'Wallet', 'ID Card', 
  'Documents', 'Keys', 'Watch', 'Electronics', 'Books', 'Accessories', 'Other'
];

export default function ReportFoundPage() {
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

      const res = await itemService.reportFound(data);

      if (res.data.success) {
        if (res.data.possible_matches && res.data.possible_matches.length > 0) {
          setMatchesFound(res.data.possible_matches);
        } else {
          navigate(`/item/${res.data.item.item_id}?reported=true`);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit found item report.');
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
            Found Item Report Submitted & Owner Candidates Identified!
          </h2>
          <p className="text-xs text-emerald-700 max-w-xl mx-auto">
            The AI engine matched this turned-in item against active lost item reports. Notifications have been dispatched to candidate owners.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left pt-4">
            {matchesFound.map((m, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-md space-y-3">
                <MatchConfidenceBadge score={m.total_score} level={m.match_level} />
                <div className="text-xs text-slate-800 font-semibold">
                  Lost Item Match Pair (Confidence: {m.total_score}%)
                </div>
                <button
                  onClick={() => navigate(`/item/${m.lost_item_id}`)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 rounded-xl"
                >
                  View Lost Report & Initiate Review →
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
        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          Found Item Turn-In Report
        </span>
        <h1 className="font-heading font-extrabold text-3xl text-slate-900 tracking-tight mt-2">
          Report Found Item
        </h1>
        <p className="text-xs text-slate-500">
          Turned in a misplaced item? Submit details to allow true owners to discover and claim it.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-4 rounded-xl flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Section 1 */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <Tag className="w-4 h-4 text-emerald-600" />
            <span>1. Found Item Information</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Found Item Name *
              </label>
              <input
                type="text"
                name="item_name"
                required
                value={formData.item_name}
                onChange={handleInputChange}
                placeholder="e.g. Silver Dell XPS Laptop"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Description *
            </label>
            <textarea
              name="description"
              required
              rows="3"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe where it was found, visible stickers or color..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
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
                placeholder="e.g. Silver, Black"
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
                placeholder="e.g. Dell, Sony"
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
                placeholder="Model code if visible"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 2 */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>2. Found Time & Location</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Found Date *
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
                Found Location *
              </label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g. Computer Lab B3"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 pt-2">
            <input
              type="checkbox"
              id="is_urgent_found"
              name="is_urgent"
              checked={formData.is_urgent}
              onChange={handleInputChange}
              className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
            />
            <label htmlFor="is_urgent_found" className="text-xs font-bold text-slate-700 cursor-pointer">
              Mark as High Priority Item (ID Cards, Laptops, Wallets)
            </label>
          </div>
        </div>

        {/* Section 3 */}
        <div className="card-glass p-6 rounded-2xl border border-slate-200 space-y-4">
          <h2 className="font-heading font-bold text-slate-900 text-base flex items-center space-x-2">
            <Upload className="w-4 h-4 text-purple-600" />
            <span>3. Item Photo</span>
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
                className="text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
              />
              <p className="text-[11px] text-slate-400">
                Upload clear photograph of the found item.
              </p>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-6 rounded-2xl text-sm transition-colors shadow-xl flex items-center justify-center space-x-2"
        >
          {loading ? (
            <span>Submitting Found Item & Running AI Match...</span>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>Submit Found Item Report</span>
            </>
          )}
        </button>

      </form>
    </div>
  );
}
