import React, { useState } from 'react';
import { X, Flame, Clock } from 'lucide-react';

export default function PriorityModal({
  complaint,
  onClose,
  onSubmit
}) {
  const [priority, setPriority] = useState(complaint?.priority || 'Medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!complaint) return null;

  const priorityOptions = [
    { name: 'Critical', days: 1, color: 'border-red-500 bg-red-50 text-red-700', desc: 'Life-safety, electrical sparks, severe sewer flooding' },
    { name: 'High', days: 3, color: 'border-orange-500 bg-orange-50 text-orange-700', desc: 'Arterial road craters, water supply contamination' },
    { name: 'Medium', days: 5, color: 'border-blue-500 bg-blue-50 text-blue-700', desc: 'Garbage accumulation, localized streetlights' },
    { name: 'Low', days: 7, color: 'border-slate-400 bg-slate-50 text-slate-700', desc: 'General civic inquiries, tree pruning requests' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    const opt = priorityOptions.find(p => p.name === priority) || { days: 4 };
    const now = new Date();
    const slaDeadline = new Date(now.getTime() + opt.days * 24 * 3600 * 1000).toISOString();

    setIsSubmitting(true);
    try {
      await onSubmit({
        priority,
        slaDays: opt.days,
        slaDeadline
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" />
            <h3 className="font-bold text-sm">Update Grievance Priority</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-slate-600">
            Select priority level. Statutory SLA resolution deadlines will be automatically recalculated according to the Delhi Citizen Services Charter.
          </p>

          <div className="space-y-2">
            {priorityOptions.map((opt) => (
              <label
                key={opt.name}
                className={`flex items-start gap-3 p-3 rounded-xl border-2 cursor-pointer transition ${
                  priority === opt.name
                    ? `${opt.color} ring-2 ring-blue-500/20`
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="priority"
                  value={opt.name}
                  checked={priority === opt.name}
                  onChange={(e) => setPriority(e.target.value)}
                  className="mt-0.5 text-blue-600"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs">{opt.name}</span>
                    <span className="text-[10px] font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> SLA: {opt.days} {opt.days === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>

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
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition shadow-sm"
            >
              {isSubmitting ? 'Saving...' : 'Save Priority & SLA'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
