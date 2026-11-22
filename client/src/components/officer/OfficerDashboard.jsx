import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  FileCheck, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Filter, 
  ChevronRight, 
  ChevronLeft, 
  ArrowUpDown, 
  ExternalLink, 
  Eye, 
  ShieldCheck, 
  Building2, 
  AlertOctagon, 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  Activity,
  FileText,
  UserCheck,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import OfficerInvestigationModal from './OfficerInvestigationModal';
import ActionTakenReportModal from './ActionTakenReportModal';

export default function OfficerDashboard({
  currentOfficer,
  stats = {},
  complaints = [],
  activeTab = 'overview',
  onSelectTab,
  onRefresh,
  onUpdateStatus,
  onAddInvestigation,
  onSubmitATR,
  searchTerm = '',
  onSearchChange
}) {
  // Modal states
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [isInvestigationOpen, setIsInvestigationOpen] = useState(false);
  const [isATROpen, setIsATROpen] = useState(false);

  // Filters and pagination state for Assigned Complaints Table
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('deadline-asc'); // 'deadline-asc' | 'priority-desc' | 'date-desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter & Sort Logic
  const filteredComplaints = useMemo(() => {
    return complaints.filter((item) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesId = item.id?.toLowerCase().includes(query);
        const matchesTitle = item.title?.toLowerCase().includes(query);
        const matchesCitizen = item.citizenName?.toLowerCase().includes(query);
        const locationText = typeof item.location === 'string'
          ? item.location
          : `${item.location?.landmark || ''} ${item.location?.address || ''}`;
        const matchesLocation = locationText.toLowerCase().includes(query);
        const matchesCategory = item.category?.toLowerCase().includes(query);
        if (!matchesId && !matchesTitle && !matchesCitizen && !matchesLocation && !matchesCategory) {
          return false;
        }
      }

      // Status filter
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }

      // Category filter
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== 'All' && item.priority !== priorityFilter) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'priority-desc') {
        const weight = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
        return (weight[b.priority] || 0) - (weight[a.priority] || 0);
      }
      if (sortBy === 'deadline-asc') {
        const timeA = a.slaDeadline ? new Date(a.slaDeadline).getTime() : 9999999999999;
        const timeB = b.slaDeadline ? new Date(b.slaDeadline).getTime() : 9999999999999;
        return timeA - timeB;
      }
      // 'date-desc'
      return new Date(b.date || b.createdAt || 0).getTime() - new Date(a.date || a.createdAt || 0).getTime();
    });
  }, [complaints, searchTerm, statusFilter, categoryFilter, priorityFilter, sortBy]);

  // Paginated Complaints
  const totalPages = Math.ceil(filteredComplaints.length / itemsPerPage) || 1;
  const paginatedComplaints = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredComplaints.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredComplaints, currentPage, itemsPerPage]);

  // Helpers
  const formatLocation = (loc) => {
    if (!loc) return "Location unavailable";
    if (typeof loc === 'string') return loc;
    return loc.landmark || loc.address || "Location unavailable";
  };

  const handleOpenInvestigation = (item) => {
    setSelectedComplaint(item);
    setIsInvestigationOpen(true);
  };

  const handleOpenATR = (item) => {
    setSelectedComplaint(item);
    setIsATROpen(true);
  };

  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-100 text-red-800 border-red-300 font-extrabold';
      case 'High':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
      case 'Medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-semibold';
      case 'Action Taken':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300 font-semibold';
      case 'Escalated':
        return 'bg-red-100 text-red-800 border-red-300 font-bold animate-pulse';
      case 'Acknowledged':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'More Information Required':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getSlaTimeBadge = (slaDeadline, status) => {
    if (status === 'Resolved') {
      return (
        <span className="text-emerald-700 font-medium text-xs flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Resolved
        </span>
      );
    }
    if (!slaDeadline) {
      return <span className="text-slate-500 text-xs">Standard SLA</span>;
    }
    const diffHours = Math.round((new Date(slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60));
    if (diffHours < 0) {
      return (
        <span className="text-red-700 font-bold text-xs bg-red-50 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-red-600" />
          Breached by {Math.abs(diffHours)}h
        </span>
      );
    }
    if (diffHours <= 24) {
      return (
        <span className="text-amber-800 font-bold text-xs bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
          <Clock className="w-3 h-3 text-amber-600" />
          {diffHours}h left
        </span>
      );
    }
    return (
      <span className="text-blue-800 text-xs bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
        {diffHours}h left
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* =========================================================================
          MODULE A: OFFICER OVERVIEW DASHBOARD
         ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Top Officer Jurisdiction Welcome Banner */}
          <div className="bg-gradient-to-r from-[#0B2545] via-[#133E6E] to-[#1E3A8A] rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-80 bg-radial from-blue-500/20 to-transparent pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-500/30 text-blue-200 border border-blue-400/30">
                    Jurisdiction Desk
                  </span>
                  <span className="text-xs text-blue-200">
                    {currentOfficer?.ward || 'Ward 42, South Delhi'}
                  </span>
                </div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Welcome, {currentOfficer?.name || 'Authorized Officer'}
                </h1>
                <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-2xl leading-relaxed">
                  {currentOfficer?.department || 'Civic Redressal Authority'} • Manage assigned field complaints, schedule site inspections, monitor municipal SLA deadlines, and submit signed Action Taken Reports.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={onRefresh}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white/10 hover:bg-white/20 text-white rounded-xl border border-white/20 transition shadow-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh Queue</span>
                </button>
                <button
                  onClick={() => onSelectTab('assigned')}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-white text-blue-900 hover:bg-blue-50 rounded-xl transition shadow-md"
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>View All Queue</span>
                </button>
              </div>
            </div>
          </div>

          {/* 6 Key Performance Indicator Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {/* Total Assigned */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Total Assigned
              </span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats.totalAssigned || complaints.length}
              </p>
              <span className="text-[10px] text-blue-600 font-semibold mt-1 inline-block">
                Assigned to your desk
              </span>
            </div>

            {/* Pending / In Progress */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                In Progress
              </span>
              <p className="text-2xl font-extrabold text-blue-700 mt-1">
                {stats.inProgress || 0}
              </p>
              <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">
                Field work active
              </span>
            </div>

            {/* Resolved */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Resolved & ATR
              </span>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">
                {stats.resolved || 0}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold mt-1 inline-block">
                Closed cases
              </span>
            </div>

            {/* Nearing SLA (<24h) */}
            <div className="p-4 bg-white rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
                Nearing SLA
              </span>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {stats.nearingSla || 0}
              </p>
              <span className="text-[10px] text-amber-700 font-semibold mt-1 inline-block">
                &lt; 24h deadline
              </span>
            </div>

            {/* Overdue */}
            <div className="p-4 bg-white rounded-xl border border-red-200 bg-red-50/20 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-red-700 uppercase tracking-wider block">
                Overdue / Breached
              </span>
              <p className="text-2xl font-extrabold text-red-600 mt-1">
                {stats.overdue || 0}
              </p>
              <span className="text-[10px] text-red-600 font-semibold mt-1 inline-block">
                Breached SLA window
              </span>
            </div>

            {/* Escalated */}
            <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Escalated
              </span>
              <p className="text-2xl font-extrabold text-purple-700 mt-1">
                {stats.escalated || 0}
              </p>
              <span className="text-[10px] text-purple-600 font-semibold mt-1 inline-block">
                Level-1 Escalations
              </span>
            </div>
          </div>

          {/* Charts & Analytics Row: SLA Compliance + Category Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* SLA Performance Indicator (5 cols) */}
            <div className="lg:col-span-5 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Activity className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">SLA Resolution Compliance</h3>
                    <p className="text-[11px] text-slate-500">Adherence to Citizen Charter Deadlines</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                  Ward 42 Desk
                </span>
              </div>

              {/* SLA Rate Meter */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-medium">Compliance Rate</span>
                  <div className="text-3xl font-extrabold text-slate-900 mt-0.5">
                    {stats.slaComplianceRate || 85}%
                  </div>
                  <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Within acceptable threshold
                  </span>
                </div>

                <div className="w-24 h-24 relative flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-200"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-blue-600"
                      strokeDasharray={`${stats.slaComplianceRate || 85}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-xs font-extrabold text-slate-900">
                    {stats.slaComplianceRate || 85}%
                  </span>
                </div>
              </div>

              {/* Priority Breakdown Mini Bars */}
              <div className="space-y-2 pt-1">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                  Priority Distribution in Queue
                </span>
                
                {['Critical', 'High', 'Medium', 'Low'].map((p) => {
                  const count = complaints.filter(c => c.priority === p).length;
                  const total = complaints.length || 1;
                  const pct = Math.round((count / total) * 100);
                  const color = p === 'Critical' ? 'bg-red-500' : p === 'High' ? 'bg-amber-500' : p === 'Medium' ? 'bg-blue-500' : 'bg-slate-400';
                  
                  return (
                    <div key={p} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 font-medium">{p} Priority</span>
                        <span className="font-bold text-slate-800">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Category Statistics & Recent Cases (7 cols) */}
            <div className="lg:col-span-7 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Departmental Grievance Categories</h3>
                    <p className="text-[11px] text-slate-500">Distribution across municipal service sectors</p>
                  </div>
                </div>
                <button
                  onClick={() => onSelectTab('assigned')}
                  className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
                >
                  <span>Filter Queue</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Category Breakdown Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Object.entries(stats.byCategory || {}).length === 0 ? (
                  <div className="col-span-3 text-center py-6 text-slate-400 text-xs">
                    No category distribution data available yet.
                  </div>
                ) : (
                  Object.entries(stats.byCategory || {}).map(([cat, count]) => (
                    <div key={cat} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-left">
                      <span className="text-[10px] text-slate-500 uppercase font-bold truncate block">
                        {cat}
                      </span>
                      <p className="text-lg font-extrabold text-slate-900 mt-0.5">{count}</p>
                      <span className="text-[10px] text-blue-700 font-medium">Complaints</span>
                    </div>
                  ))
                )}
              </div>

              {/* Recent Urgent Assigned Complaints */}
              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-2.5">
                  Recent High Priority Assignments
                </span>
                <div className="space-y-2">
                  {complaints.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => handleOpenInvestigation(item)}
                      className="p-3 bg-slate-50 hover:bg-blue-50/50 rounded-xl border border-slate-200 transition cursor-pointer flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-blue-700">{item.id}</span>
                          <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${getPriorityBadgeClass(item.priority)}`}>
                            {item.priority}
                          </span>
                          <span className={`text-[9px] px-2 py-0.5 rounded-full border ${getStatusBadgeClass(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 truncate mt-1">{item.title}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {item.location?.landmark || item.location?.address || (typeof item.location === 'string' ? item.location : "Location unavailable")}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        {getSlaTimeBadge(item.slaDeadline, item.status)}
                        <span className="text-[10px] text-slate-400 block mt-1">Click to investigate</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* =========================================================================
          MODULE B: ASSIGNED COMPLAINTS QUEUE & TABLE
         ========================================================================= */}
      {(activeTab === 'assigned' || activeTab === 'overview') && (
        <div className="space-y-4 pt-2">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-blue-700" />
                <span>Assigned Complaints Management Desk</span>
              </h2>
              <p className="text-xs text-slate-500">
                Displaying complaints routed to {currentOfficer?.department || 'Department'} ({filteredComplaints.length} records)
              </p>
            </div>

            {/* Quick Refresh */}
            <button
              onClick={onRefresh}
              className="self-start sm:self-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition shadow-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Table</span>
            </button>
          </div>

          {/* Search & Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              
              {/* Search Field */}
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Filter by ID, citizen, title, or landmark..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none font-medium"
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Assigned">Assigned</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Action Taken">Action Taken</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Escalated">Escalated</option>
                  <option value="More Information Required">More Info Required</option>
                </select>
              </div>

              {/* Priority Filter */}
              <div>
                <select
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none font-medium"
                >
                  <option value="All">All Priorities</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              {/* Sort Order */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none font-medium"
                >
                  <option value="deadline-asc">Sort: Nearest SLA Deadline</option>
                  <option value="priority-desc">Sort: Highest Priority</option>
                  <option value="date-desc">Sort: Newest First</option>
                </select>
              </div>

            </div>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Grievance Ref</th>
                    <th className="py-3 px-4">Title & Description</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Citizen / Location</th>
                    <th className="py-3 px-4">Priority</th>
                    <th className="py-3 px-4">SLA Window</th>
                    <th className="py-3 px-4">Current Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <CheckCircle2 className="w-8 h-8 text-slate-300" />
                          <p className="font-semibold text-slate-600 text-sm">No complaints found</p>
                          <p className="text-xs">No records match the current filter or search criteria.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedComplaints.map((item) => (
                      <tr 
                        key={item.id} 
                        className="hover:bg-blue-50/40 transition group cursor-pointer"
                        onClick={() => handleOpenInvestigation(item)}
                      >
                        {/* ID */}
                        <td className="py-3.5 px-4 font-mono font-bold text-blue-700 whitespace-nowrap">
                          {item.id}
                        </td>

                        {/* Title & Preview */}
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-bold text-slate-900 truncate">{item.title}</p>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.description}</p>
                        </td>

                        {/* Category */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-medium text-slate-700">{item.category}</span>
                        </td>

                        {/* Citizen / Location */}
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-semibold text-slate-800 truncate">{item.citizenName || 'Verified Citizen'}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {item.location?.landmark || item.location?.address || (typeof item.location === 'string' ? item.location : "Location unavailable")}
                          </p>
                        </td>

                        {/* Priority */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded border ${getPriorityBadgeClass(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>

                        {/* SLA Window */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {getSlaTimeBadge(item.slaDeadline, item.status)}
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full border ${getStatusBadgeClass(item.status)}`}>
                            {item.status}
                          </span>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenInvestigation(item)}
                              className="px-2.5 py-1 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition flex items-center gap-1"
                              title="Investigate & Update Status"
                            >
                              <Eye className="w-3 h-3" />
                              <span>Inspect</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenATR(item)}
                              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition flex items-center gap-1 ${
                                item.atr 
                                  ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200' 
                                  : 'text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-300'
                              }`}
                              title={item.atr ? 'View Filed ATR' : 'File Resolution ATR'}
                            >
                              <FileCheck className="w-3 h-3" />
                              <span>{item.atr ? 'ATR' : 'Resolve'}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-3.5 bg-slate-50/80 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredComplaints.length)} to{' '}
                  {Math.min(currentPage * itemsPerPage, filteredComplaints.length)} of {filteredComplaints.length} complaints
                </span>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-1.5 rounded-lg border border-slate-300 hover:bg-white disabled:opacity-40 transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => (
                    <button
                      key={pg}
                      onClick={() => setCurrentPage(pg)}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                        currentPage === pg
                          ? 'bg-blue-700 text-white'
                          : 'border border-slate-300 hover:bg-white text-slate-700'
                      }`}
                    >
                      {pg}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-1.5 rounded-lg border border-slate-300 hover:bg-white disabled:opacity-40 transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      )}

      {/* =========================================================================
          MODULE E: ACTION TAKEN REPORTS (ATR) DESK
         ========================================================================= */}
      {activeTab === 'atr' && (
        <div className="space-y-5 animate-fade-in">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-emerald-700" />
              <span>Official Action Taken Reports (ATR) Desk</span>
            </h2>
            <p className="text-xs text-slate-500">
              Departmental compliance certificates, formal resolution sign-offs, and field photographic proofs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {complaints.filter(c => c.atr).length === 0 ? (
              <div className="col-span-2 p-12 text-center bg-white rounded-2xl border border-slate-200">
                <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="text-sm font-bold text-slate-700">No Action Taken Reports Filed Yet</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Once complaints are resolved on-site, complete the official ATR form to generate digital certificates.
                </p>
                <button
                  onClick={() => onSelectTab('assigned')}
                  className="mt-4 px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition"
                >
                  Go to Assigned Queue to Resolve Cases
                </button>
              </div>
            ) : (
              complaints.filter(c => c.atr).map((item) => (
                <div key={item.id} className="p-5 bg-white rounded-2xl border border-emerald-200 shadow-xs hover:shadow-md transition space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {item.id}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                      ATR Certified • {item.atr.completionDate}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      "{item.atr.summary}"
                    </p>
                  </div>

                  <div className="text-[11px] text-slate-500 space-y-1">
                    <p>Signing Officer: <strong className="text-slate-800">{item.atr.officerName}</strong> ({item.atr.officerDesignation})</p>
                    <p>Evidence Count: <strong className="text-slate-800">{item.atr.evidencePhotos?.length || 0} Photos Attached</strong></p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-700 font-semibold">Public Citizen Visible</span>
                    <button
                      type="button"
                      onClick={() => handleOpenATR(item)}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition flex items-center gap-1.5 shadow-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect Letterhead</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODULE F & G: SLA MONITORING & ESCALATION DESK
         ========================================================================= */}
      {activeTab === 'sla' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-600" />
              <span>SLA Monitoring & Level-1 Escalation Desk</span>
            </h2>
            <p className="text-xs text-slate-500">
              Citizens' Right to Service (RTS) enforcement, deadline breach prevention, and higher authority alerts
            </p>
          </div>

          {/* Urgent Alert Banner */}
          {(stats.nearingSla > 0 || stats.overdue > 0) && (
            <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl flex items-start gap-3">
              <AlertOctagon className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs">
                <h4 className="font-bold text-amber-900">
                  Attention Required: {(stats.nearingSla || 0) + (stats.overdue || 0)} Complaints Require Immediate Intervention
                </h4>
                <p className="text-amber-800 mt-0.5">
                  Complaints nearing SLA must be inspected within 24 hours. Breached complaints trigger an automatic Level-1 escalation notice to the Divisional Commissioner.
                </p>
              </div>
            </div>
          )}

          {/* Overdue and Nearing SLA Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Overdue Queue */}
            <div className="p-5 bg-white rounded-2xl border border-red-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-red-100">
                <span className="text-xs font-bold text-red-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  Overdue Cases ({complaints.filter(c => {
                    if (c.status === 'Resolved' || !c.slaDeadline) return false;
                    return new Date(c.slaDeadline).getTime() < Date.now();
                  }).length})
                </span>
                <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                  SLA Breached
                </span>
              </div>

              <div className="space-y-2.5">
                {complaints.filter(c => {
                  if (c.status === 'Resolved' || !c.slaDeadline) return false;
                  return new Date(c.slaDeadline).getTime() < Date.now();
                }).length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No overdue complaints in your queue. Great job!</p>
                ) : (
                  complaints.filter(c => {
                    if (c.status === 'Resolved' || !c.slaDeadline) return false;
                    return new Date(c.slaDeadline).getTime() < Date.now();
                  }).map(item => (
                    <div 
                      key={item.id}
                      onClick={() => handleOpenInvestigation(item)}
                      className="p-3 bg-red-50/50 hover:bg-red-50 rounded-xl border border-red-200 transition cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-red-700">{item.id}</span>
                          <span className="text-[10px] font-bold text-slate-700">{item.category}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">{item.title}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInvestigation(item);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
                      >
                        Intervene
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Nearing SLA Queue */}
            <div className="p-5 bg-white rounded-2xl border border-amber-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                <span className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Nearing Deadline (&lt; 24h)
                </span>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  Urgent Priority
                </span>
              </div>

              <div className="space-y-2.5">
                {complaints.filter(c => {
                  if (c.status === 'Resolved' || !c.slaDeadline) return false;
                  const diff = Math.round((new Date(c.slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60));
                  return diff >= 0 && diff <= 24;
                }).length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No cases nearing deadline within the next 24 hours.</p>
                ) : (
                  complaints.filter(c => {
                    if (c.status === 'Resolved' || !c.slaDeadline) return false;
                    const diff = Math.round((new Date(c.slaDeadline).getTime() - Date.now()) / (1000 * 60 * 60));
                    return diff >= 0 && diff <= 24;
                  }).map(item => (
                    <div 
                      key={item.id}
                      onClick={() => handleOpenInvestigation(item)}
                      className="p-3 bg-amber-50/50 hover:bg-amber-50 rounded-xl border border-amber-200 transition cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-800">{item.id}</span>
                          <span className="text-[10px] font-bold text-slate-700">{item.category}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-900 mt-1 line-clamp-1">{item.title}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenInvestigation(item);
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 rounded-lg transition"
                      >
                        Action
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* Investigation Details Modal */}
      <OfficerInvestigationModal
        isOpen={isInvestigationOpen}
        onClose={() => setIsInvestigationOpen(false)}
        complaint={selectedComplaint}
        currentOfficer={currentOfficer}
        onUpdateStatus={onUpdateStatus}
        onAddInvestigation={onAddInvestigation}
        onOpenATRModal={(comp) => {
          setIsInvestigationOpen(false);
          setSelectedComplaint(comp);
          setIsATROpen(true);
        }}
      />

      {/* Action Taken Report (ATR) Modal */}
      <ActionTakenReportModal
        isOpen={isATROpen}
        onClose={() => setIsATROpen(false)}
        complaint={selectedComplaint}
        currentOfficer={currentOfficer}
        onSubmitATR={onSubmitATR}
      />

    </div>
  );
}
