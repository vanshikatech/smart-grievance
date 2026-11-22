import React, { useState } from 'react';
import { X, AlertOctagon, AlertTriangle } from 'lucide-react';

export default function RejectModal({
  complaint,
  onClose,
  onSubmit
}) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!complaint) return null;

  const quickReasons = [
    "Private civil property dispute between individuals without municipal right-of-way encroachment.",
    "Jurisdiction falls under Central Defense / Cantt Board; advised citizen to file with Cantonment Board.",
    "Duplicate grievance record already under active engineering execution in this ward.",
    "Complainant failed to furnish accurate physical landmark or access permissions for site inspection."
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim() || reason.trim().length < 10) return;

    setIsSubmitting(true);
    try {
      await onSubmit({ reason: reason.trim() });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-rose-700 to-rose-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-300" />
            <h3 className="font-bold text-sm">Formal Grievance Rejection</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info */}
        <div className="p-4 bg-rose-50 border-b border-rose-200 text-xs text-rose-900 space-y-1">
          <div className="font-bold">Grievance: {complaint.id} • {complaint.citizenName}</div>
          <p className="text-[11px] leading-relaxed text-rose-800">
            Under municipal administrative guidelines, any rejection must provide a clear, factual justification that will be issued to the citizen in their official resolution summary.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Standard Justification Templates
            </label>
            <div className="space-y-1.5">
              {quickReasons.map((qr, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setReason(qr)}
                  className="w-full text-left p-2 rounded-lg text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 transition"
                >
                  {qr}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Official Rejection Finding & Citizen Guidance *
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="State clear reasons why the complaint cannot be redressed by this department and specify recommended legal recourse..."
              rows={4}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600 transition"
              required
            />
            <p className="text-[10px] text-slate-400 mt-1">
              Minimum 10 characters required.
            </p>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || reason.trim().length < 10}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition shadow-sm"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Rejection'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
