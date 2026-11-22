import React, { useState } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  MoreVertical,
  CheckCircle2,
  Clock,
  AlertTriangle,
  AlertOctagon,
  Eye,
  UserCheck,
  Flame,
  ShieldAlert,
  XCircle,
  Calendar,
  Building2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

export default function ComplaintManagement({
  complaints = [],
  total = 0,
  page = 1,
  totalPages = 1,
  limit = 10,
  departments = [],
  officers = [],
  searchTerm = '',
  onSearchChange,
  filterDept = 'All',
  onDeptChange,
  filterPriority = 'All',
  onPriorityChange,
  filterStatus = 'All',
  onStatusChange,
  startDate = '',
  onStartDateChange,
  endDate = '',
  onEndDateChange,
  sortBy = 'createdAt_desc',
  onSortChange,
  onPageChange,
  onViewDetails,
  onOpenReassign,
  onOpenEscalate,
  onOpenReject,
  onOpenPriority,
  onResolve,
  onRefresh,
  isLoading = false
}) {
  const [activeMenuId, setActiveMenuId] = useState(null);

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

  const clearFilters = () => {
    onSearchChange('');
    onDeptChange('All');
    onPriorityChange('All');
    onStatusChange('All');
    onStartDateChange('');
    onEndDateChange('');
    onSortChange('createdAt_desc');
  };

  const hasActiveFilters = searchTerm || filterDept !== 'All' || filterPriority !== 'All' || filterStatus !== 'All' || startDate || endDate;

  return (
    <div className="space-y-4">
      
      {/* Search & Filter Header Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          
          {/* Search Box */}
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by Complaint ID, citizen name, phone, category, keyword..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl border border-rose-200 transition"
              >
                Reset Filters
              </button>
            )}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition"
              title="Refresh Records"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
          
          {/* Department Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Department
            </label>
            <select
              value={filterDept}
              onChange={(e) => onDeptChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code} • {d.name.length > 22 ? d.name.substring(0, 22) + '...' : d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Priority
            </label>
            <select
              value={filterPriority}
              onChange={(e) => onPriorityChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Priorities</option>
              <option value="Critical">Critical (1 Day)</option>
              <option value="High">High (3 Days)</option>
              <option value="Medium">Medium (5 Days)</option>
              <option value="Low">Low (7 Days)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending Triage</option>
              <option value="In Progress">In Progress</option>
              <option value="Overdue">Overdue SLA</option>
              <option value="Escalated">Escalated</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
              <option value="Awaiting Verification">Awaiting Verification</option>
              <option value="Reopened">Reopened</option>
            </select>
          </div>

          {/* Date Range Start */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Date Range End */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

        </div>
      </div>

      {/* Complaints Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        
        {/* Table Head / Meta */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="text-slate-600 font-medium">
            Showing <strong className="text-slate-900">{complaints.length}</strong> of{' '}
            <strong className="text-slate-900">{total}</strong> total registered grievances
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-[11px]">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="px-2.5 py-1 text-xs bg-white border border-slate-300 rounded-lg text-slate-700 font-medium"
            >
              <option value="createdAt_desc">Newest First</option>
              <option value="createdAt_asc">Oldest First</option>
              <option value="priority_desc">Highest Priority</option>
              <option value="deadline_asc">SLA Deadline Approaching</option>
            </select>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">Grievance ID & Title</th>
                <th className="py-3 px-4">Citizen</th>
                <th className="py-3 px-4">Department & Officer</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status & SLA</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    <AlertOctagon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-600">No complaint records match your active criteria.</p>
                    <p className="text-[11px] mt-1">Try clearing filters or search terms.</p>
                  </td>
                </tr>
              ) : (
                complaints.map((c) => {
                  const isPastSla = new Date(c.slaDeadline) < new Date();
                  const isOverdue = c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && isPastSla);
                  const isEscalated = c.escalated || c.status === 'Escalated';

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-blue-50/30 transition group"
                    >
                      {/* ID & Title */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[11px]">
                            {c.id}
                          </span>
                          {c.photoUrls && c.photoUrls.length > 0 && (
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                              📷 Photo
                            </span>
                          )}
                        </div>
                        <div
                          onClick={() => onViewDetails(c)}
                          className="font-bold text-slate-900 hover:text-blue-600 cursor-pointer line-clamp-1"
                          title={c.title}
                        >
                          {c.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {c.category} • {c.ward}
                        </div>
                      </td>

                      {/* Citizen */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{c.citizenName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{c.citizenPhone}</div>
                      </td>

                      {/* Department & Officer */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-medium text-slate-800 truncate" title={c.departmentName}>
                          {c.departmentName}
                        </div>
                        <div className="text-[11px] text-blue-700 truncate" title={c.assignedOfficer}>
                          👤 {c.assignedOfficer || 'Pending Assignment'}
                        </div>
                      </td>

                      {/* Priority */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${priorityColors[c.priority] || 'bg-slate-100'}`}>
                          {c.priority}
                        </span>
                      </td>

                      {/* Status & SLA */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusColors[c.status] || 'bg-slate-100'}`}>
                            {c.status}
                          </span>

                          {/* SLA Timer */}
                          {c.status !== 'Resolved' && c.status !== 'Rejected' && (
                            <div className="text-[10px]">
                              {isOverdue ? (
                                <span className="text-red-600 font-bold flex items-center gap-1">
                                  <AlertOctagon className="w-3 h-3 text-red-500" />
                                  Overdue +{c.overdueHours || 24}h
                                </span>
                              ) : (
                                <span className="text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  Due: {new Date(c.slaDeadline).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>

                      {/* Action Menu */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onViewDetails(c)}
                            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                            title="View Full Dossier"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onOpenReassign(c)}
                            className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                            title="Reassign Officer"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => onOpenPriority(c)}
                            className="p-1.5 text-slate-500 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition"
                            title="Update Priority"
                          >
                            <Flame className="w-4 h-4" />
                          </button>

                          {!isEscalated && (
                            <button
                              onClick={() => onOpenEscalate(c)}
                              className="p-1.5 text-slate-500 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition"
                              title="Escalate Grievance"
                            >
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                          )}

                          {c.status !== 'Resolved' && (
                            <button
                              onClick={() => onResolve(c)}
                              className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                              title="Mark Resolved"
                            >
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs flex-wrap gap-2">
          <div className="text-slate-500">
            Page <strong className="text-slate-800">{page}</strong> of <strong className="text-slate-800">{totalPages}</strong>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold hover:bg-slate-50 disabled:opacity-40 transition flex items-center gap-1"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
