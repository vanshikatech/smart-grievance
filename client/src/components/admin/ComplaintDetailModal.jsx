import React from 'react';
import {
  X,
  Clock,
  MapPin,
  Calendar,
  AlertTriangle,
  User,
  Phone,
  Mail,
  Building2,
  CheckCircle2,
  AlertOctagon,
  ArrowRight,
  ShieldAlert,
  Flame,
  FileText,
  UserCheck,
  Send,
  History,
  ExternalLink
} from 'lucide-react';

export default function ComplaintDetailModal({
  complaint,
  onClose,
  onOpenReassign,
  onOpenEscalate,
  onOpenReject,
  onOpenPriority,
  onResolve
}) {
  if (!complaint) return null;

  const isResolved = complaint.status === 'Resolved';
  const isRejected = complaint.status === 'Rejected';
  const isOverdue = complaint.isOverdue || complaint.status === 'Overdue';
  const isEscalated = complaint.escalated || complaint.status === 'Escalated';

  const priorityColors = {
    Critical: 'bg-red-50 text-red-700 border-red-200',
    High: 'bg-orange-50 text-orange-700 border-orange-200',
    Medium: 'bg-blue-50 text-blue-700 border-blue-200',
    Low: 'bg-slate-50 text-slate-700 border-slate-200'
  };

  const statusColors = {
    'Pending': 'bg-amber-50 text-amber-700 border-amber-200',
    'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
    'Resolved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Rejected': 'bg-rose-50 text-rose-700 border-rose-200',
    'Overdue': 'bg-red-100 text-red-800 border-red-300 font-bold',
    'Escalated': 'bg-purple-100 text-purple-800 border-purple-300 font-bold',
    'Awaiting Verification': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Reopened': 'bg-rose-100 text-rose-800 border-rose-300'
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-[#0B2545] to-[#134074] text-white flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="font-mono text-xs bg-white/20 px-2 py-0.5 rounded font-bold text-white tracking-wider">
                {complaint.id}
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${priorityColors[complaint.priority] || 'bg-slate-100 text-slate-700'}`}>
                {complaint.priority} Priority
              </span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${statusColors[complaint.status] || 'bg-slate-100 text-slate-700'}`}>
                {complaint.status}
              </span>
              {isOverdue && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-600 text-white font-bold animate-pulse flex items-center gap-1">
                  <AlertOctagon className="w-3 h-3" /> Overdue by {complaint.overdueHours || 24}h
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white leading-snug">
              {complaint.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar for Nodal Officer */}
        <div className="bg-slate-100/80 px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-600">
            Nodal Officer Actions:
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => onOpenPriority(complaint)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 hover:border-slate-400 transition shadow-2xs flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-orange-600" /> Change Priority
            </button>
            <button
              onClick={() => onOpenReassign(complaint)}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50 hover:border-slate-400 transition shadow-2xs flex items-center gap-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-blue-600" /> Reassign Officer
            </button>
            {!isEscalated && (
              <button
                onClick={() => onOpenEscalate(complaint)}
                className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition shadow-2xs flex items-center gap-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-700" /> Escalate
              </button>
            )}
            {!isRejected && !isResolved && (
              <button
                onClick={() => onOpenReject(complaint)}
                className="px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition shadow-2xs"
              >
                Reject Complaint
              </button>
            )}
            {!isResolved && (
              <button
                onClick={() => onResolve(complaint)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition shadow-sm flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Rejection / Escalation Notice if active */}
          {complaint.rejectionReason && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs space-y-1">
              <span className="font-bold text-rose-900 flex items-center gap-1.5">
                <AlertOctagon className="w-4 h-4 text-rose-600" /> Official Rejection Reason:
              </span>
              <p className="text-rose-800 leading-relaxed">{complaint.rejectionReason}</p>
            </div>
          )}

          {isEscalated && (
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-900 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-purple-700" /> Escalated to {complaint.escalationLevel || 'Level 1'}
                </span>
                <span className="text-[11px] text-purple-700 font-semibold">
                  Notified: {complaint.higherAuthorityNotified || 'District Nodal Authority'}
                </span>
              </div>
              <p className="text-purple-800 leading-relaxed">
                <strong>Justification:</strong> {complaint.escalationReason || 'SLA breached without mandatory field inspection.'}
              </p>
            </div>
          )}

          {/* Grid Layout: Description & Meta */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left 2 Cols: Details & Photos */}
            <div className="md:col-span-2 space-y-5">
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Complaint Description
                </h3>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                  {complaint.description}
                </div>
              </div>

              {/* Photo Evidence */}
              {complaint.photoUrls && complaint.photoUrls.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Evidence Attached ({complaint.photoUrls.length})
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {complaint.photoUrls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative rounded-xl overflow-hidden border border-slate-200 block aspect-video bg-slate-100"
                      >
                        <img
                          src={url}
                          alt="Grievance Evidence"
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-xs flex items-center gap-1">
                          <ExternalLink className="w-2.5 h-2.5" /> View Photo
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Location & Landmark */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blue-600" /> Geographic Location & Landmark
                </h3>
                <p className="text-xs text-slate-700 font-medium">
                  {complaint.location?.address || complaint.ward}
                </p>
                {complaint.location?.landmark && (
                  <p className="text-xs text-slate-500">
                    <strong>Landmark:</strong> {complaint.location.landmark}
                  </p>
                )}
                {complaint.location?.lat && (
                  <div className="text-[11px] font-mono text-slate-500 pt-1">
                    GPS Coordinates: {complaint.location.lat}, {complaint.location.lng}
                  </div>
                )}
              </div>
            </div>

            {/* Right Col: Citizen & Assignment Dossier */}
            <div className="space-y-4">
              
              {/* Citizen Details */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
                  Citizen Information
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="font-bold text-slate-800">{complaint.citizenName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{complaint.citizenPhone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{complaint.citizenEmail}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                    Citizen ID: <strong className="font-mono text-slate-700">{complaint.citizenId}</strong>
                  </div>
                </div>
              </div>

              {/* Department & Officer Details */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
                  Jurisdiction & Officer
                </h3>
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Department</span>
                    <span className="font-semibold text-slate-800">{complaint.departmentName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Assigned Officer</span>
                    <span className="font-semibold text-blue-700">{complaint.assignedOfficer || 'Pending Assignment'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Ward / Zone</span>
                    <span className="text-slate-700">{complaint.ward}</span>
                  </div>
                </div>
              </div>

              {/* SLA & Deadlines */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 text-xs">
                <h3 className="font-bold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2 flex items-center justify-between">
                  <span>SLA Tracking</span>
                  <Clock className="w-3.5 h-3.5 text-blue-600" />
                </h3>
                <div className="space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Charter SLA:</span>
                    <strong className="text-slate-800">{complaint.slaDays || 3} Days</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Registered:</span>
                    <span className="text-slate-700">{new Date(complaint.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Deadline:</span>
                    <span className={`font-semibold ${isOverdue ? 'text-red-600' : 'text-slate-700'}`}>
                      {new Date(complaint.slaDeadline).toLocaleDateString()}
                    </span>
                  </div>
                  {complaint.resolvedAt && (
                    <div className="flex justify-between text-emerald-700 pt-1 border-t border-slate-100 font-semibold">
                      <span>Resolved:</span>
                      <span>{new Date(complaint.resolvedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* Complaint Timeline Stepper */}
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <History className="w-4 h-4 text-blue-600" /> Chronological Lifecycle & Audit Trail
            </h3>
            <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 pl-6">
              {(complaint.timeline || []).map((event, idx) => (
                <div key={event.id || idx} className="relative">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs space-y-1">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="font-bold text-slate-900">{event.title}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(event.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{event.description}</p>
                    <div className="text-[10px] text-slate-400 font-medium pt-1">
                      Actor: <strong className="text-slate-600">{event.actor || 'System'}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Smart Grievance Civic Redressal Portal • NCT of Delhi
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition"
          >
            Close Dossier
          </button>
        </div>

      </div>
    </div>
  );
}
