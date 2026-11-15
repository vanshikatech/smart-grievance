import React, { useState } from 'react';
import { 
  X, 
  FileCheck, 
  Eye, 
  Send, 
  CheckCircle, 
  Calendar, 
  Building2, 
  Upload, 
  Trash2, 
  ShieldCheck, 
  FileText, 
  AlertCircle,
  Printer
} from 'lucide-react';

export default function ActionTakenReportModal({
  isOpen,
  onClose,
  complaint,
  currentOfficer,
  onSubmitATR
}) {
  if (!isOpen || !complaint) return null;

  const [isPreview, setIsPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    summary: complaint.atr?.summary || `Field inspection completed and corrective measures executed for complaint #${complaint.id}.`,
    findings: complaint.atr?.findings || `Initial on-site assessment confirmed the issue reported by the citizen. Necessary workforce and departmental equipment were dispatched.`,
    resolutionDetails: complaint.atr?.resolutionDetails || `The defect/grievance has been rectified according to municipal quality guidelines. Water flow/drainage/road surface restored to standard municipal service parameters.`,
    completionDate: complaint.atr?.completionDate || new Date().toISOString().split('T')[0],
    additionalRemarks: complaint.atr?.additionalRemarks || 'Citizen notified via automated portal alert. Maintenance logs updated.',
    evidencePhotos: complaint.atr?.evidencePhotos || [
      'https://images.unsplash.com/photo-1541888946425-d0fbb1862671?w=600&auto=format&fit=crop&q=80'
    ]
  });

  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    setFormData(prev => ({
      ...prev,
      evidencePhotos: [...prev.evidencePhotos, newPhotoUrl.trim()]
    }));
    setNewPhotoUrl('');
  };

  const handleRemovePhoto = (index) => {
    setFormData(prev => ({
      ...prev,
      evidencePhotos: prev.evidencePhotos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.summary.trim() || !formData.resolutionDetails.trim()) {
      setError('Please provide both Action Taken Summary and Detailed Resolution Description.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError('');
      
      const payload = {
        summary: formData.summary,
        findings: formData.findings,
        resolutionDetails: formData.resolutionDetails,
        completionDate: formData.completionDate,
        additionalRemarks: formData.additionalRemarks,
        evidencePhotos: formData.evidencePhotos,
        officerName: currentOfficer?.name || 'Authorized Field Engineer',
        officerDesignation: currentOfficer?.designation || 'Executive Officer',
        department: currentOfficer?.department || complaint.category
      };

      await onSubmitATR(complaint.id, payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to submit Action Taken Report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden border border-slate-200 animate-fade-in flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-center justify-between border-b border-blue-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/30 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-white">
                  Action Taken Report (ATR) Submission
                </h3>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-200 border border-blue-400/30">
                  Form ATR-1
                </span>
              </div>
              <p className="text-xs text-blue-200/80">
                Grievance Ref: <span className="font-mono font-bold text-white">{complaint.id}</span> • {complaint.category}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPreview(!isPreview)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition"
            >
              {isPreview ? <FileText className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isPreview ? 'Back to Editor' : 'Official Preview'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {isPreview ? (
            /* Official ATR Letterhead Preview */
            <div className="border border-slate-300 rounded-xl p-8 bg-white text-slate-800 shadow-xs relative print:border-none print:shadow-none">
              
              {/* Government Stamp / Header */}
              <div className="text-center pb-5 border-b-2 border-slate-800">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 border border-slate-300 mb-2">
                  <ShieldCheck className="w-7 h-7 text-[#0B2545]" />
                </div>
                <h2 className="text-sm font-extrabold uppercase tracking-widest text-[#0B2545]">
                  GOVERNMENT OF NCT OF DELHI • MUNICIPAL GRIEVANCE CELL
                </h2>
                <p className="text-xs font-semibold text-slate-600 mt-0.5 uppercase tracking-wide">
                  Department of {currentOfficer?.department || complaint.category} • Ward 42
                </p>
                <div className="mt-2 inline-block px-3 py-1 bg-slate-100 text-slate-900 rounded-md font-mono text-xs font-bold border border-slate-300">
                  OFFICIAL ACTION TAKEN REPORT (ATR)
                </div>
              </div>

              {/* Document Meta Table */}
              <div className="grid grid-cols-2 gap-4 text-xs my-5 py-3 px-4 bg-slate-50 border border-slate-200 rounded-lg">
                <div>
                  <span className="text-slate-500 font-medium">ATR Reference ID:</span>
                  <p className="font-mono font-bold text-slate-900">ATR-{complaint.id.replace('GRV-', '')}-{new Date().getFullYear()}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Grievance Docket ID:</span>
                  <p className="font-mono font-bold text-blue-700">{complaint.id}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Date of Grievance:</span>
                  <p className="font-medium text-slate-900">{complaint.date || complaint.createdAt || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Date of Action Completion:</span>
                  <p className="font-medium text-slate-900">{formData.completionDate}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Citizen Name / Caller:</span>
                  <p className="font-medium text-slate-900">{complaint.citizenName || 'Protected Citizen Record'}</p>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Site Location / Landmark:</span>
                  <p className="font-medium text-slate-900">
                    {complaint.location?.landmark || complaint.location?.address || (typeof complaint.location === 'string' ? complaint.location : "Location unavailable")}
                  </p>
                </div>
              </div>

              {/* Grievance Subject */}
              <div className="mb-4">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Subject:</span>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  Resolution and compliance report for: "{complaint.title}" ({complaint.category})
                </p>
              </div>

              {/* Section 1: Executive Summary */}
              <div className="mb-4 space-y-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  1. Executive Action Summary
                </span>
                <p className="text-xs text-slate-700 bg-slate-50/60 p-3 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed">
                  {formData.summary}
                </p>
              </div>

              {/* Section 2: Field Investigation Findings */}
              <div className="mb-4 space-y-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Field Investigation Findings
                </span>
                <p className="text-xs text-slate-700 bg-slate-50/60 p-3 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed">
                  {formData.findings}
                </p>
              </div>

              {/* Section 3: Remedial Work Executed */}
              <div className="mb-4 space-y-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  3. Remedial Work & Resolution Details
                </span>
                <p className="text-xs text-slate-700 bg-slate-50/60 p-3 rounded-lg border border-slate-200 whitespace-pre-wrap leading-relaxed">
                  {formData.resolutionDetails}
                </p>
              </div>

              {/* Section 4: Photographic Evidence */}
              {formData.evidencePhotos && formData.evidencePhotos.length > 0 && (
                <div className="mb-5 space-y-2">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    4. Photographic Verification (Post-Resolution)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {formData.evidencePhotos.map((url, i) => (
                      <div key={i} className="relative rounded-lg overflow-hidden border border-slate-300 aspect-video bg-slate-100">
                        <img 
                          src={url} 
                          alt={`Evidence ${i+1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1541888946425-d0fbb1862671?w=400';
                          }}
                        />
                        <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded">
                          Evidence #{i+1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Section 5: Additional Remarks */}
              {formData.additionalRemarks && (
                <div className="mb-6 space-y-1">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    5. Remarks & Recommendations
                  </span>
                  <p className="text-xs text-slate-600 italic bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    {formData.additionalRemarks}
                  </p>
                </div>
              )}

              {/* Official Sign-off Seal & Signature Block */}
              <div className="pt-6 border-t-2 border-slate-200 flex items-end justify-between">
                <div>
                  <div className="w-20 h-20 border-2 border-dashed border-slate-300 rounded-full flex flex-col items-center justify-center text-[9px] text-slate-400 uppercase font-bold text-center leading-tight p-1">
                    <span>Departmental</span>
                    <span className="text-[#0B2545] font-extrabold">VERIFIED</span>
                    <span>Ward 42</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">Digital Hash: 8b7e21a9c40f</p>
                </div>

                <div className="text-right space-y-1">
                  <div className="font-serif italic text-base text-blue-900 font-bold border-b border-slate-400 pb-1 px-4 inline-block">
                    {currentOfficer?.name || 'Er. Sunil Sharma'}
                  </div>
                  <p className="text-xs font-bold text-slate-900">
                    {currentOfficer?.name || 'Authorized Engineer'}
                  </p>
                  <p className="text-[11px] text-slate-600 font-medium">
                    {currentOfficer?.designation || 'Senior Field Officer'}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {currentOfficer?.department || complaint.category} • Govt of NCT Delhi
                  </p>
                </div>
              </div>

            </div>
          ) : (
            /* ATR Form Editor */
            <form id="atr-form" onSubmit={handleSubmit} className="space-y-4">
              
              {/* Complaint Context Banner */}
              <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="text-blue-600 font-bold uppercase tracking-wider text-[10px]">Case In-Hand:</span>
                  <p className="font-bold text-slate-900 text-sm">{complaint.title}</p>
                  <p className="text-slate-600 text-[11px] mt-0.5">
                    {complaint.location?.landmark || complaint.location?.address || (typeof complaint.location === 'string' ? complaint.location : "Location unavailable")} • Priority: <span className="font-semibold text-blue-800">{complaint.priority}</span>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 text-[10px]">Action Officer</span>
                  <p className="font-bold text-slate-800">{currentOfficer?.name}</p>
                </div>
              </div>

              {/* Action Taken Summary */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  1. Executive Action Taken Summary <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Provide a clear, high-level summary of the action executed by the field team..."
                  className="w-full p-3 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Field Findings */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  2. Field Investigation Findings
                </label>
                <textarea
                  rows={2}
                  value={formData.findings}
                  onChange={(e) => setFormData({ ...formData, findings: e.target.value })}
                  placeholder="What was observed during the site inspection? (e.g. pipeline fissure, blocked silt, damaged cable)"
                  className="w-full p-3 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Resolution Details */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  3. Remedial Work & Technical Resolution <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.resolutionDetails}
                  onChange={(e) => setFormData({ ...formData, resolutionDetails: e.target.value })}
                  placeholder="Describe technical steps taken to solve the issue permanently, materials replaced, personnel involved..."
                  className="w-full p-3 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Completion Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Completion Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      value={formData.completionDate}
                      onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Signing Authority
                  </label>
                  <input
                    type="text"
                    disabled
                    value={`${currentOfficer?.name || 'Officer'} (${currentOfficer?.designation || 'Engineer'})`}
                    className="w-full px-3 py-2 text-xs bg-slate-100 border border-slate-200 rounded-xl text-slate-600 font-semibold"
                  />
                </div>
              </div>

              {/* Evidence Photos Management */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Photographic Evidence (Resolution Proof)
                </label>
                
                <div className="flex gap-2 mb-3">
                  <input
                    type="url"
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Paste image URL (e.g. https://... or sample work photo)"
                    className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </button>
                </div>

                {formData.evidencePhotos && formData.evidencePhotos.length > 0 && (
                  <div className="flex flex-wrap gap-2.5">
                    {formData.evidencePhotos.map((url, i) => (
                      <div key={i} className="relative group w-24 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <img 
                          src={url} 
                          alt="Evidence" 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1541888946425-d0fbb1862671?w=400';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(i)}
                          className="absolute top-1 right-1 p-1 bg-red-600/90 text-white rounded opacity-0 group-hover:opacity-100 transition shadow"
                          title="Remove photo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Additional Remarks */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                  Additional Notes / Citizen Recommendations
                </label>
                <input
                  type="text"
                  value={formData.additionalRemarks}
                  onChange={(e) => setFormData({ ...formData, additionalRemarks: e.target.value })}
                  placeholder="Any preventative steps or advisory note for citizen..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500">
              {isPreview ? 'Reviewing official draft' : 'Status will transition to "Resolved"'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting ATR...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Official ATR & Resolve</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
