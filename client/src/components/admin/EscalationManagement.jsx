import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertOctagon,
  AlertTriangle,
  RefreshCw,
  Clock,
  Eye,
  CheckCircle2,
  Building2,
  Send,
  Calendar,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

export default function EscalationManagement({
  escalations = [],
  overdueComplaints = [],
  onRunScan,
  isScanning = false,
  onOpenEscalate,
  onViewComplaint,
  departments = []
}) {
  const [levelFilter, setLevelFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const filteredEscalations = escalations.filter(e => {
    const matchLevel = levelFilter === 'All' || e.escalationLevel === levelFilter;
    const matchDept = deptFilter === 'All' || e.departmentId === deptFilter;
    return matchLevel && matchDept;
  });

  return (
    <div className="space-y-6">
      
      {/* Alert & Automated SLA Watchdog Scanner */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-rose-900 rounded-2xl p-5 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-amber-500/20">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white uppercase tracking-wider flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-amber-300" /> Statutory Escalation Grid
            </span>
            <span className="text-xs text-amber-200">Delhi Right to Citizen Services Act</span>
          </div>
          <h2 className="text-lg font-black tracking-tight text-white">
            Escalation Watchdog & SLA Enforcement Desk
          </h2>
          <p className="text-xs text-amber-100/80 max-w-2xl leading-relaxed">
            Automatic identification of SLA breaches, multi-tier escalation tracking, and direct reporting to higher authorities (District Magistrates & Municipal Commissioners).
          </p>
        </div>

        <button
          onClick={onRunScan}
          disabled={isScanning}
          className="px-4 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold transition shadow-md hover:bg-amber-50 flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-700 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Checking SLA Deadlines...' : 'Run Automated SLA Scan'}</span>
        </button>
      </div>

      {/* Overdue Grievances Requiring Immediate Action */}
      <div className="bg-white rounded-2xl border border-red-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-red-50/70 border-b border-red-100 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-4 h-4 text-red-600" />
            <h3 className="font-bold text-xs text-red-950 uppercase tracking-wide">
              Grievances Exceeding Mandatory SLA Deadlines ({overdueComplaints.length})
            </h3>
          </div>
          <span className="text-[11px] text-red-700 font-semibold">
            Action Required: Escalate or Reassign
          </span>
        </div>

        {overdueComplaints.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="font-bold text-slate-700">Zero Overdue Breaches Detected</p>
            <p className="text-[11px] text-slate-400 mt-0.5">All active complaints are currently within their statutory SLA resolution charter.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
            {overdueComplaints.map((c) => (
              <div
                key={c.id}
                className="p-4 hover:bg-slate-50 transition flex items-center justify-between gap-4 flex-wrap"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                      {c.id}
                    </span>
                    <span className="text-[10px] bg-red-100 text-red-800 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" /> +{c.overdueHours || 24} Hours Overdue
                    </span>
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {c.priority} Priority
                    </span>
                  </div>
                  <h4
                    onClick={() => onViewComplaint(c)}
                    className="font-bold text-xs text-slate-900 hover:text-blue-600 cursor-pointer"
                  >
                    {c.title}
                  </h4>
                  <div className="text-[11px] text-slate-500">
                    Dept: <strong className="text-slate-700">{c.departmentName}</strong> • Assigned: <strong className="text-slate-700">{c.assignedOfficer}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onViewComplaint(c)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition"
                  >
                    Dossier
                  </button>
                  <button
                    onClick={() => onOpenEscalate(c)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" /> Escalate Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Escalation History Audit Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden space-y-4">
        
        {/* Table Filters */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-xs text-slate-900 uppercase tracking-wide">
              Official Escalation Dispatch Audit Records ({filteredEscalations.length})
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="All">All Escalation Levels</option>
              <option value="Level 1">Level 1 (Nodal)</option>
              <option value="Level 2">Level 2 (District)</option>
              <option value="Level 3">Level 3 (Apex)</option>
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-700"
            >
              <option value="All">All Departments</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.code} • {d.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Escalation ID & Complaint</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Overdue Breach</th>
                <th className="py-3 px-4">Notified Higher Authority</th>
                <th className="py-3 px-4">Reason & Justification</th>
                <th className="py-3 px-4">Escalated By & Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEscalations.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-400">
                    No escalation logs found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredEscalations.map((esc) => (
                  <tr key={esc.id} className="hover:bg-blue-50/20 transition">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-mono font-bold text-amber-700 text-[11px] mb-0.5">
                        {esc.id}
                      </div>
                      <div className="font-bold text-slate-900 line-clamp-1">
                        {esc.complaintTitle}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Ref: {esc.complaintId} • {esc.departmentName}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                        {esc.escalationLevel}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-red-600 font-bold">
                      +{esc.overdueHours || 48} Hours
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-slate-800 leading-tight">
                        {esc.higherAuthorityNotified}
                      </div>
                      <div className="text-[10px] text-emerald-600 font-medium mt-0.5">
                        ✓ Statutory Dispatch Delivered
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs text-slate-600 text-[11px] leading-relaxed">
                      {esc.reason}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                      <div className="font-medium text-slate-700">{esc.escalatedBy}</div>
                      <div className="text-[10px] text-slate-400">{new Date(esc.createdAt).toLocaleString()}</div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
