import React, { useState } from 'react';
import { X, UserCheck, Building2, ArrowRight } from 'lucide-react';

export default function ReassignModal({
  complaint,
  departments = [],
  officers = [],
  onClose,
  onSubmit
}) {
  const [selectedDeptId, setSelectedDeptId] = useState(complaint?.departmentId || '');
  const [selectedOfficerId, setSelectedOfficerId] = useState(complaint?.assignedOfficerId || '');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!complaint) return null;

  // Filter officers based on selected department
  const filteredOfficers = officers.filter(o => !selectedDeptId || o.departmentId === selectedDeptId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOfficerId) return;

    const dept = departments.find(d => d.id === selectedDeptId);
    const officer = officers.find(o => o.id === selectedOfficerId);

    setIsSubmitting(true);
    try {
      await onSubmit({
        departmentId: selectedDeptId,
        departmentName: dept ? dept.name : complaint.departmentName,
        officerId: selectedOfficerId,
        officerName: officer ? officer.name : 'Assigned Officer',
        reason: reason.trim() || 'Workload balancing and area jurisdiction allocation'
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
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-300" />
            <h3 className="font-bold text-sm">Reassign Grievance Officer</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Current State Info */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 text-xs space-y-1">
          <div className="text-slate-500 font-mono font-bold">{complaint.id}</div>
          <div className="font-bold text-slate-800 line-clamp-1">{complaint.title}</div>
          <div className="text-slate-600">
            Currently assigned to: <strong className="text-slate-800">{complaint.assignedOfficer || 'Unassigned'}</strong> ({complaint.departmentName})
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Department Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Department
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => {
                setSelectedDeptId(e.target.value);
                setSelectedOfficerId('');
              }}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
              required
            >
              <option value="">-- Choose Department --</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          {/* Officer Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Field / Nodal Officer
            </label>
            <select
              value={selectedOfficerId}
              onChange={(e) => setSelectedOfficerId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
              required
            >
              <option value="">-- Choose Officer --</option>
              {filteredOfficers.map(o => (
                <option key={o.id} value={o.id}>
                  {o.name} • {o.designation} (Active: {o.activeComplaintsCount || 0}, Score: {o.performanceScore || 90}%)
                </option>
              ))}
            </select>
            {filteredOfficers.length === 0 && (
              <p className="text-[11px] text-amber-600 mt-1">
                No active officers found for this department. Please choose another department or add officers.
              </p>
            )}
          </div>

          {/* Justification / Reason */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Reassignment Justification (Optional)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Area jurisdiction mismatch; specialized technical sewer inspection team dispatched."
              rows={3}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
            />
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
              disabled={isSubmitting || !selectedOfficerId}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition shadow-sm flex items-center gap-1.5"
            >
              {isSubmitting ? 'Updating...' : 'Confirm Reassignment'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
