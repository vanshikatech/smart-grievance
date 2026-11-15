import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  User, 
  Building2, 
  Lock, 
  Eye, 
  Send, 
  CheckCircle, 
  FileText, 
  Camera, 
  History, 
  ArrowRight, 
  Sparkles,
  FileCheck,
  ShieldCheck,
  Phone,
  MessageSquare,
  AlertOctagon
} from 'lucide-react';

export default function OfficerInvestigationModal({
  isOpen,
  onClose,
  complaint,
  currentOfficer,
  onUpdateStatus,
  onAddInvestigation,
  onOpenATRModal
}) {
  if (!isOpen || !complaint) return null;

  const [activeTab, setActiveTab] = useState('investigation'); // 'investigation' | 'timeline' | 'citizen-history'
  const [statusRemark, setStatusRemark] = useState('');
  const [selectedNextStatus, setSelectedNextStatus] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Investigation Form State
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [sitePhotos, setSitePhotos] = useState([]);
  const [newPhotoInput, setNewPhotoInput] = useState('');
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);
  const [formFeedback, setFormFeedback] = useState({ type: '', message: '' });

  // State machine helper for valid status transitions
  const getAvailableStatusTransitions = (currentStatus) => {
    const transitions = {
      'Pending': ['Acknowledged', 'In Progress', 'Assigned', 'Escalated'],
      'Assigned': ['Acknowledged', 'In Progress', 'More Information Required', 'Escalated'],
      'Acknowledged': ['In Progress', 'Action Taken', 'More Information Required', 'Escalated'],
      'In Progress': ['Action Taken', 'Resolved', 'More Information Required', 'Escalated'],
      'More Information Required': ['Acknowledged', 'In Progress', 'Resolved', 'Escalated'],
      'Action Taken': ['Resolved', 'In Progress', 'Escalated'],
      'Resolved': ['Reopened'],
      'Escalated': ['Acknowledged', 'In Progress', 'Action Taken', 'Resolved'],
      'Reopened': ['Acknowledged', 'In Progress', 'Action Taken', 'Resolved']
    };
    return transitions[currentStatus] || ['Acknowledged', 'In Progress', 'Action Taken', 'Resolved', 'Escalated'];
  };

  const availableNextStatuses = getAvailableStatusTransitions(complaint.status);

  // Calculate SLA countdown or overdue state
  const calculateSlaDetails = () => {
    if (!complaint.slaDeadline) {
      return { label: 'SLA 48h Standard', color: 'text-slate-600 bg-slate-100', isOverdue: false };
    }
    const deadline = new Date(complaint.slaDeadline).getTime();
    const now = Date.now();
    const diffHours = Math.round((deadline - now) / (1000 * 60 * 60));

    if (complaint.status === 'Resolved') {
      return { label: 'Resolved within SLA', color: 'text-emerald-700 bg-emerald-100 border-emerald-300', isOverdue: false };
    }
    if (diffHours < 0) {
      return { 
        label: `SLA Breached by ${Math.abs(diffHours)}h`, 
        color: 'text-red-700 bg-red-100 border-red-300 font-bold', 
        isOverdue: true 
      };
    }
    if (diffHours <= 24) {
      return { 
        label: `${diffHours}h remaining (Urgent)`, 
        color: 'text-amber-800 bg-amber-100 border-amber-300 font-bold animate-pulse', 
        isOverdue: false 
      };
    }
    return { 
      label: `${diffHours}h remaining`, 
      color: 'text-blue-800 bg-blue-100 border-blue-200', 
      isOverdue: false 
    };
  };

  const slaInfo = calculateSlaDetails();

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!selectedNextStatus) return;

    if (selectedNextStatus === 'Resolved') {
      // Prompt officer to file ATR or close with confirmation
      onOpenATRModal(complaint);
      return;
    }

    try {
      setIsUpdatingStatus(true);
      setFormFeedback({ type: '', message: '' });
      await onUpdateStatus(complaint.id, selectedNextStatus, statusRemark);
      setFormFeedback({ type: 'success', message: `Status transitioned to "${selectedNextStatus}" successfully.` });
      setStatusRemark('');
      setSelectedNextStatus('');
    } catch (err) {
      setFormFeedback({ type: 'error', message: err.message || 'Status update failed.' });
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddSitePhoto = () => {
    if (!newPhotoInput.trim()) return;
    setSitePhotos([...sitePhotos, newPhotoInput.trim()]);
    setNewPhotoInput('');
  };

  const handleInvestigationSubmit = async (e) => {
    e.preventDefault();
    if (!inspectionNotes.trim()) {
      setFormFeedback({ type: 'error', message: 'Please enter inspection findings or remarks.' });
      return;
    }

    try {
      setIsSubmittingLog(true);
      setFormFeedback({ type: '', message: '' });
      await onAddInvestigation(complaint.id, {
        remarks: inspectionNotes,
        isInternal: isInternalNote,
        sitePhotos: sitePhotos,
        officerName: currentOfficer?.name || 'Assigned Officer'
      });
      setFormFeedback({ 
        type: 'success', 
        message: isInternalNote 
          ? 'Confidential internal departmental note recorded.' 
          : 'Site inspection findings added to complaint log.' 
      });
      setInspectionNotes('');
      setSitePhotos([]);
    } catch (err) {
      setFormFeedback({ type: 'error', message: err.message || 'Failed to submit investigation log.' });
    } finally {
      setIsSubmittingLog(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-slate-200 animate-fade-in flex flex-col max-h-[94vh]">
        
        {/* Modal Top Header */}
        <div className="bg-[#0B2545] text-white px-6 py-4 flex items-center justify-between border-b border-blue-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/40 border border-blue-400/40 flex items-center justify-center text-blue-300">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-amber-300 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-300/30">
                  {complaint.id}
                </span>
                <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                  complaint.priority === 'Critical' ? 'bg-red-500/20 text-red-200 border-red-400/40' :
                  complaint.priority === 'High' ? 'bg-amber-500/20 text-amber-200 border-amber-400/40' :
                  'bg-blue-500/20 text-blue-200 border-blue-400/40'
                }`}>
                  {complaint.priority || 'Medium'} Priority
                </span>
                <span className="text-xs text-blue-200/70 hidden sm:inline">•</span>
                <span className="text-xs text-blue-100 font-semibold hidden sm:inline">
                  {complaint.category}
                </span>
              </div>
              <h2 className="text-base font-bold text-white mt-1 line-clamp-1">
                {complaint.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenATRModal(complaint)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-xs"
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>{complaint.atr ? 'View ATR' : 'File ATR'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Feedback Alert Bar */}
        {formFeedback.message && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center justify-between ${
            formFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-b border-emerald-200' : 'bg-red-50 text-red-800 border-b border-red-200'
          }`}>
            <span>{formFeedback.message}</span>
            <button onClick={() => setFormFeedback({ type: '', message: '' })} className="underline text-[11px]">
              Dismiss
            </button>
          </div>
        )}

        {/* Modal Main Body: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 overflow-y-auto">
          
          {/* Left Column (5 cols): Case Profile & Evidence */}
          <div className="lg:col-span-5 p-6 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/70 space-y-5 overflow-y-auto">
            
            {/* Status & SLA Status Box */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Current Status</span>
                <span className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                  complaint.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                  complaint.status === 'In Progress' ? 'bg-blue-100 text-blue-800 border border-blue-300' :
                  complaint.status === 'Escalated' ? 'bg-red-100 text-red-800 border border-red-300' :
                  'bg-amber-100 text-amber-800 border border-amber-300'
                }`}>
                  {complaint.status}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> SLA Deadline:
                </span>
                <span className={`px-2 py-0.5 rounded text-[11px] border ${slaInfo.color}`}>
                  {slaInfo.label}
                </span>
              </div>

              <div className="pt-1 flex items-center justify-between text-xs">
                <span className="text-slate-500 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Assigned Officer:
                </span>
                <span className="font-semibold text-slate-800">
                  {complaint.assignedOfficer || currentOfficer?.name || 'Field Officer'}
                </span>
              </div>
            </div>

            {/* Citizen Details & Location */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Citizen & Location Details
              </span>

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-900">{complaint.citizenName || 'Sunil Kumar (Verified Citizen)'}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-500">{complaint.citizenPhone || '+91 98712 34567'}</span>
                </div>

                <div className="flex items-start gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-slate-900">
                      {complaint.location?.landmark || complaint.location?.address || (typeof complaint.location === 'string' ? complaint.location : "Location unavailable")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Ward: <span className="font-semibold text-slate-700">{complaint.ward || 'Ward 42'}</span> • Zone: South Delhi
                      {complaint.location?.lat != null && complaint.location?.lng != null && (
                        <span className="ml-1 text-slate-400 font-mono">
                          (GPS: {typeof complaint.location.lat === 'number' ? complaint.location.lat.toFixed(4) : complaint.location.lat}, {typeof complaint.location.lng === 'number' ? complaint.location.lng.toFixed(4) : complaint.location.lng})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-500 text-[11px]">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Lodged on: {complaint.date || complaint.createdAt || 'Nov 12, 2026'}</span>
                </div>
              </div>
            </div>

            {/* Grievance Full Description */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                Grievance Description
              </span>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-100">
                {complaint.description || 'No detailed description provided by citizen.'}
              </p>
            </div>

            {/* Citizen Uploaded Evidence Photos */}
            {complaint.photos && complaint.photos.length > 0 && (
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Citizen Uploaded Photos ({complaint.photos.length})
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {complaint.photos.map((photo, i) => (
                    <a
                      key={i}
                      href={photo}
                      target="_blank"
                      rel="noreferrer"
                      className="relative block rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-100 group"
                    >
                      <img 
                        src={photo} 
                        alt={`Citizen Evidence ${i+1}`} 
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1541888946425-d0fbb1862671?w=400';
                        }}
                      />
                      <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[9px] px-1 rounded flex items-center gap-0.5">
                        <Eye className="w-2.5 h-2.5" /> View
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Action Taken Report (ATR) Badge if already filed */}
            {complaint.atr && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <FileCheck className="w-4 h-4 text-emerald-700" />
                    <span>Official ATR Filed</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-mono">
                    {complaint.atr.completionDate}
                  </span>
                </div>
                <p className="text-xs text-emerald-900 font-medium">
                  "{complaint.atr.summary}"
                </p>
                <button
                  type="button"
                  onClick={() => onOpenATRModal(complaint)}
                  className="w-full mt-1 py-1.5 text-xs font-bold text-emerald-800 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-100/50 transition flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Inspect Official Signed ATR</span>
                </button>
              </div>
            )}

          </div>

          {/* Right Column (7 cols): Investigation, Status Updates & Audit Timeline */}
          <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-6">
            
            <div>
              {/* Tabs Bar */}
              <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('investigation')}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'investigation'
                      ? 'bg-blue-100 text-blue-900 border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-blue-700" />
                  <span>Investigation & Status Actions</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'timeline'
                      ? 'bg-blue-100 text-blue-900 border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <History className="w-3.5 h-3.5 text-slate-600" />
                  <span>Audit Timeline ({complaint.timeline?.length || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('citizen-history')}
                  className={`flex items-center gap-2 px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === 'citizen-history'
                      ? 'bg-blue-100 text-blue-900 border border-blue-200'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-slate-600" />
                  <span>Citizen History</span>
                </button>
              </div>

              {/* Tab 1: Investigation & Status Updates */}
              {activeTab === 'investigation' && (
                <div className="mt-5 space-y-6">
                  
                  {/* Status Transition Control */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                        Advance Complaint Status
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Current: <strong className="text-slate-900">{complaint.status}</strong>
                      </span>
                    </div>

                    <form onSubmit={handleStatusSubmit} className="space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {availableNextStatuses.map((statusOption) => {
                          const isSelected = selectedNextStatus === statusOption;
                          const isResolved = statusOption === 'Resolved';
                          const isEscalated = statusOption === 'Escalated';
                          return (
                            <button
                              key={statusOption}
                              type="button"
                              onClick={() => setSelectedNextStatus(statusOption)}
                              className={`py-2 px-3 text-xs font-bold rounded-lg border transition text-center ${
                                isSelected
                                  ? isResolved ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs' :
                                    isEscalated ? 'bg-red-600 text-white border-red-700 shadow-xs' :
                                    'bg-blue-600 text-white border-blue-700 shadow-xs'
                                  : isResolved ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100' :
                                    isEscalated ? 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100' :
                                    'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {statusOption === 'Resolved' ? '✓ File ATR & Resolve' : statusOption}
                            </button>
                          );
                        })}
                      </div>

                      {selectedNextStatus && selectedNextStatus !== 'Resolved' && (
                        <div className="space-y-2 animate-fade-in pt-1">
                          <label className="block text-[11px] font-bold text-slate-700">
                            Status Transition Remarks / Citizen Advisory Note:
                          </label>
                          <input
                            type="text"
                            value={statusRemark}
                            onChange={(e) => setStatusRemark(e.target.value)}
                            placeholder={`e.g. Field inspection scheduled; parts procured for ${selectedNextStatus}...`}
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          />
                          <div className="flex justify-end">
                            <button
                              type="submit"
                              disabled={isUpdatingStatus}
                              className="px-4 py-1.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                              <span>Confirm Transition to "{selectedNextStatus}"</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </form>
                  </div>

                  {/* Field Inspection & Remarks Form */}
                  <form onSubmit={handleInvestigationSubmit} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                        Record Field Findings & Investigation Logs
                      </span>
                      
                      {/* Confidential Note Toggle */}
                      <button
                        type="button"
                        onClick={() => setIsInternalNote(!isInternalNote)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border transition ${
                          isInternalNote 
                            ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs' 
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        <Lock className={`w-3.5 h-3.5 ${isInternalNote ? 'text-amber-700' : 'text-slate-400'}`} />
                        <span>{isInternalNote ? '🔒 Confidential Internal Note' : 'Public Note (Citizen Visible)'}</span>
                      </button>
                    </div>

                    <div className="relative">
                      {isInternalNote && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 bg-amber-500/20 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-400/40 pointer-events-none">
                          <Lock className="w-3 h-3 text-amber-700" />
                          <span>Hidden from Citizen</span>
                        </div>
                      )}
                      <textarea
                        rows={3}
                        required
                        value={inspectionNotes}
                        onChange={(e) => setInspectionNotes(e.target.value)}
                        placeholder={
                          isInternalNote 
                            ? "Confidential departmental note: Contractor issue, budget code, internal coordination notes..."
                            : "Record field inspection observations, workforce dispatched, or site progress visible to citizen..."
                        }
                        className={`w-full p-3 text-xs bg-white border rounded-xl focus:ring-2 focus:outline-none ${
                          isInternalNote 
                            ? 'border-amber-300 focus:ring-amber-500 bg-amber-50/20' 
                            : 'border-slate-300 focus:ring-blue-500'
                        }`}
                      />
                    </div>

                    {/* Site Evidence Upload / URL */}
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Attach Site Inspection Photo (Optional)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={newPhotoInput}
                          onChange={(e) => setNewPhotoInput(e.target.value)}
                          placeholder="Paste image URL (e.g. https://... or sample inspection photo)"
                          className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddSitePhoto}
                          className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition"
                        >
                          Attach Photo
                        </button>
                      </div>

                      {sitePhotos.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {sitePhotos.map((url, i) => (
                            <div key={i} className="relative w-16 h-12 rounded border border-slate-200 overflow-hidden">
                              <img src={url} alt="Site" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setSitePhotos(sitePhotos.filter((_, idx) => idx !== i))}
                                className="absolute top-0 right-0 bg-red-600 text-white text-[9px] w-4 h-4 flex items-center justify-center"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmittingLog}
                        className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-black rounded-xl transition shadow-xs flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSubmittingLog ? 'Saving...' : 'Add Investigation Entry'}</span>
                      </button>
                    </div>
                  </form>

                </div>
              )}

              {/* Tab 2: Audit Timeline */}
              {activeTab === 'timeline' && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-100">
                    <span>Audit trail of all actions, status changes, and site notes</span>
                    <span className="font-mono">{complaint.timeline?.length || 0} Events</span>
                  </div>

                  <div className="relative pl-6 space-y-5 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {(!complaint.timeline || complaint.timeline.length === 0) ? (
                      <p className="text-xs text-slate-400 italic">No timeline entries yet.</p>
                    ) : (
                      complaint.timeline.map((event, idx) => (
                        <div key={idx} className="relative group">
                          {/* Dot */}
                          <div className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs ${
                            event.isInternal 
                              ? 'bg-amber-500' 
                              : event.status === 'Resolved' ? 'bg-emerald-500' :
                                event.status === 'Escalated' ? 'bg-red-500' : 'bg-blue-600'
                          }`} />

                          <div className={`p-3 rounded-xl border text-xs ${
                            event.isInternal 
                              ? 'bg-amber-50/70 border-amber-200 text-amber-900' 
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}>
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">
                                  {event.status || 'Timeline Event'}
                                </span>
                                {event.isInternal && (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded">
                                    <Lock className="w-2.5 h-2.5" /> Confidential Internal
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400 font-mono">
                                {event.date || event.time || 'N/A'}
                              </span>
                            </div>

                            <p className="text-slate-600 leading-relaxed">
                              {event.remarks || event.description || 'Status update logged.'}
                            </p>

                            {event.by && (
                              <p className="text-[10px] text-slate-400 mt-1.5">
                                Logged by: <strong className="text-slate-600">{event.by}</strong>
                              </p>
                            )}

                            {event.photos && event.photos.length > 0 && (
                              <div className="flex gap-2 mt-2">
                                {event.photos.map((p, i) => (
                                  <img key={i} src={p} alt="Inspection" className="w-12 h-10 object-cover rounded border border-slate-200" />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Citizen History */}
              {activeTab === 'citizen-history' && (
                <div className="mt-5 space-y-4">
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide block">
                      Citizen Grievance Profile
                    </span>
                    <p className="text-xs text-slate-600">
                      Citizen: <strong className="text-slate-900">{complaint.citizenName || 'Sunil Kumar'}</strong> • Resident of Ward 42
                    </p>
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      <div className="p-2 bg-white rounded-lg border border-slate-200 text-center">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Total Grievances</span>
                        <span className="text-base font-bold text-slate-900">3</span>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-slate-200 text-center">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Resolved</span>
                        <span className="text-base font-bold text-emerald-700">2</span>
                      </div>
                      <div className="p-2 bg-white rounded-lg border border-slate-200 text-center">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Satisfaction</span>
                        <span className="text-base font-bold text-blue-700">92%</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide block">
                      Prior Lodged Records
                    </span>
                    <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>GRV-2026-0891: Low Water Pressure</span>
                        <span className="text-emerald-700">Resolved</span>
                      </div>
                      <p className="text-slate-500 text-[11px]">Lodged: Oct 14, 2026 • Redressed by DJB</p>
                    </div>
                    <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>GRV-2026-0740: Streetlight Non-Functional</span>
                        <span className="text-emerald-700">Resolved</span>
                      </div>
                      <p className="text-slate-500 text-[11px]">Lodged: Sep 28, 2026 • Redressed by MCD</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Modal Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Departmental Case ID: <span className="font-mono font-bold text-slate-700">{complaint.id}</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
                >
                  Close Desk
                </button>
                <button
                  type="button"
                  onClick={() => onOpenATRModal(complaint)}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition shadow-xs"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>{complaint.atr ? 'View / Edit ATR' : 'File Resolution ATR'}</span>
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
