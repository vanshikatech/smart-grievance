import React, { useState, useEffect, useCallback } from 'react';
import AdminHeader from './AdminHeader.jsx';
import AdminSidebar from './AdminSidebar.jsx';
import DashboardOverview from './DashboardOverview.jsx';
import ComplaintManagement from './ComplaintManagement.jsx';
import OfficerManagement from './OfficerManagement.jsx';
import DepartmentManagement from './DepartmentManagement.jsx';
import EscalationManagement from './EscalationManagement.jsx';
import ReportsAnalytics from './ReportsAnalytics.jsx';
import CitizenManagement from './CitizenManagement.jsx';

import ComplaintDetailModal from './ComplaintDetailModal.jsx';
import ReassignModal from './ReassignModal.jsx';
import EscalateModal from './EscalateModal.jsx';
import RejectModal from './RejectModal.jsx';
import PriorityModal from './PriorityModal.jsx';

import { useToast } from '../common/Toast.jsx';
import ConfirmationModal from '../common/ConfirmationModal.jsx';

import {
  fetchAdminStats,
  fetchAdminComplaints,
  fetchComplaintById,
  updateComplaintAdmin,
  reassignComplaintAdmin,
  rejectComplaintAdmin,
  escalateComplaintAdmin,
  scanOverdueComplaints,
  fetchEscalations,
  fetchOfficersAdmin as fetchOfficers,
  fetchOfficerById,
  createOfficer,
  updateOfficer,
  toggleOfficerStatus,
  fetchDepartmentsAdmin,
  createDepartment,
  updateDepartment,
  fetchCitizens,
  fetchAdminReports
} from '../../services/api.js';

export default function AdminDashboard({ onSwitchToCitizenPortal, onNavigateHome, onLogout }) {
  const { addToast } = useToast();

  // Navigation State
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Primary Data State
  const [adminStats, setAdminStats] = useState({});
  const [complaintsData, setComplaintsData] = useState({ complaints: [], total: 0, page: 1, totalPages: 1 });
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [reportData, setReportData] = useState({});

  // Filter State for Complaints
  const [filterDept, setFilterDept] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('createdAt_desc');
  const [page, setPage] = useState(1);

  // Filter State for Reports
  const [reportPeriod, setReportPeriod] = useState('monthly');
  const [reportDeptId, setReportDeptId] = useState('All');

  // Loading & Action State
  const [isLoading, setIsLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Modal Dialog States
  const [detailModalComplaint, setDetailModalComplaint] = useState(null);
  const [reassignModalComplaint, setReassignModalComplaint] = useState(null);
  const [escalateModalComplaint, setEscalateModalComplaint] = useState(null);
  const [rejectModalComplaint, setRejectModalComplaint] = useState(null);
  const [priorityModalComplaint, setPriorityModalComplaint] = useState(null);

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  // 1. Load Admin Overview Stats
  const loadStats = useCallback(async () => {
    try {
      const stats = await fetchAdminStats();
      setAdminStats(stats);
    } catch (err) {
      console.error('Error fetching admin stats:', err);
    }
  }, []);

  // 2. Load Complaints with current active filters
  const loadComplaints = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchAdminComplaints({
        search: searchTerm,
        department: filterDept,
        priority: filterPriority,
        status: filterStatus,
        startDate,
        endDate,
        sortBy,
        page,
        limit: 10
      });
      setComplaintsData(result || { complaints: [], total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      console.error('Error fetching complaints:', err);
      addToast('Failed to load complaint records', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, filterDept, filterPriority, filterStatus, startDate, endDate, sortBy, page, addToast]);

  // 3. Load Officers
  const loadOfficers = useCallback(async () => {
    try {
      const list = await fetchOfficers();
      setOfficers(list || []);
    } catch (err) {
      console.error('Error fetching officers:', err);
    }
  }, []);

  // 4. Load Departments
  const loadDepartments = useCallback(async () => {
    try {
      const list = await fetchDepartmentsAdmin();
      setDepartments(list || []);
    } catch (err) {
      console.error('Error fetching departments:', err);
    }
  }, []);

  // 5. Load Escalations
  const loadEscalations = useCallback(async () => {
    try {
      const list = await fetchEscalations();
      setEscalations(list || []);
    } catch (err) {
      console.error('Error fetching escalations:', err);
    }
  }, []);

  // 6. Load Citizens
  const loadCitizens = useCallback(async () => {
    try {
      const list = await fetchCitizens();
      setCitizens(list || []);
    } catch (err) {
      console.error('Error fetching citizens:', err);
    }
  }, []);

  // 7. Load Reports
  const loadReports = useCallback(async () => {
    try {
      const data = await fetchAdminReports({ period: reportPeriod, departmentId: reportDeptId });
      setReportData(data || {});
    } catch (err) {
      console.error('Error fetching reports:', err);
    }
  }, [reportPeriod, reportDeptId]);

  // Initial Data Fetch
  useEffect(() => {
    loadStats();
    loadDepartments();
    loadOfficers();
    loadCitizens();
    loadEscalations();
  }, [loadStats, loadDepartments, loadOfficers, loadCitizens, loadEscalations]);

  // Reload complaints whenever filters or search change
  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  // Reload reports when report filters change
  useEffect(() => {
    if (activeTab === 'reports') {
      loadReports();
    }
  }, [activeTab, loadReports]);

  // Refresh All Data Helper
  const refreshAll = async () => {
    await Promise.all([
      loadStats(),
      loadComplaints(),
      loadOfficers(),
      loadDepartments(),
      loadEscalations(),
      loadCitizens(),
      loadReports()
    ]);
    addToast('Admin dashboard refreshed with live records', 'success');
  };

  // Automated SLA Scan Handler
  const handleRunOverdueScan = async () => {
    setIsScanning(true);
    try {
      const res = await scanOverdueComplaints();
      addToast(res.message || 'Overdue SLA scan completed.', 'success');
      await refreshAll();
    } catch (err) {
      console.error(err);
      addToast('Failed to run automated SLA scan', 'error');
    } finally {
      setIsScanning(false);
    }
  };

  // Complaint Actions: View Single Dossier
  const handleViewComplaint = async (complaint) => {
    try {
      const full = await fetchComplaintById(complaint.id);
      setDetailModalComplaint(full || complaint);
    } catch (err) {
      setDetailModalComplaint(complaint);
    }
  };

  // Complaint Actions: Reassign Officer & Department
  const handleReassignSubmit = async (payload) => {
    if (!reassignModalComplaint) return;
    try {
      const res = await reassignComplaintAdmin(reassignModalComplaint.id, {
        ...payload,
        actor: 'Er. Rameshwar Meena, Chief Nodal Officer'
      });
      addToast(res.message || 'Officer reassigned successfully.', 'success');
      if (detailModalComplaint?.id === reassignModalComplaint.id) {
        setDetailModalComplaint(res.data);
      }
      refreshAll();
    } catch (err) {
      addToast(err.message || 'Reassignment failed', 'error');
    }
  };

  // Complaint Actions: Update Priority
  const handlePrioritySubmit = async (payload) => {
    if (!priorityModalComplaint) return;
    try {
      const res = await updateComplaintAdmin(priorityModalComplaint.id, {
        ...payload,
        timelineTitle: `Priority Updated to ${payload.priority}`,
        timelineDescription: `Mandatory resolution SLA recalculated to ${payload.slaDays} days by Chief Nodal Officer.`,
        actor: 'Er. Rameshwar Meena, Chief Nodal Officer'
      });
      addToast('Priority and SLA deadline updated successfully.', 'success');
      if (detailModalComplaint?.id === priorityModalComplaint.id) {
        setDetailModalComplaint(res.data);
      }
      refreshAll();
    } catch (err) {
      addToast(err.message || 'Failed to update priority', 'error');
    }
  };

  // Complaint Actions: Escalate to Higher Authority
  const handleEscalateSubmit = async (payload) => {
    if (!escalateModalComplaint) return;
    try {
      const res = await escalateComplaintAdmin(escalateModalComplaint.id, {
        ...payload,
        actor: 'Er. Rameshwar Meena, Chief Nodal Officer'
      });
      addToast(res.message || 'Complaint escalated to higher authority.', 'warning');
      if (detailModalComplaint?.id === escalateModalComplaint.id) {
        setDetailModalComplaint(res.data);
      }
      refreshAll();
    } catch (err) {
      addToast(err.message || 'Escalation failed', 'error');
    }
  };

  // Complaint Actions: Formal Rejection
  const handleRejectSubmit = async (payload) => {
    if (!rejectModalComplaint) return;
    try {
      const res = await rejectComplaintAdmin(rejectModalComplaint.id, {
        ...payload,
        actor: 'Er. Rameshwar Meena, Chief Nodal Officer'
      });
      addToast('Complaint formally rejected.', 'info');
      if (detailModalComplaint?.id === rejectModalComplaint.id) {
        setDetailModalComplaint(res.data);
      }
      refreshAll();
    } catch (err) {
      addToast(err.message || 'Rejection failed', 'error');
    }
  };

  // Complaint Actions: Mark Resolved with Confirmation Dialog
  const handleResolvePrompt = (complaint) => {
    setConfirmModal({
      isOpen: true,
      title: `Confirm Grievance Resolution: ${complaint.id}`,
      message: `Are you sure you want to mark "${complaint.title}" as officially RESOLVED? This records a statutory closure timestamp and notifies the complainant.`,
      onConfirm: async () => {
        try {
          const res = await updateComplaintAdmin(complaint.id, {
            status: 'Resolved',
            timelineTitle: 'Grievance Formally Closed by Nodal Officer',
            timelineDescription: 'Resolution verification completed. Work executed on site.',
            actor: 'Er. Rameshwar Meena, Chief Nodal Officer'
          });
          addToast('Grievance marked as Resolved.', 'success');
          if (detailModalComplaint?.id === complaint.id) {
            setDetailModalComplaint(res.data);
          }
          refreshAll();
        } catch (err) {
          addToast('Failed to resolve complaint', 'error');
        }
      }
    });
  };

  // Officer Actions
  const handleCreateOfficer = async (payload) => {
    try {
      const res = await createOfficer(payload);
      addToast(res.message || 'New officer registered.', 'success');
      loadOfficers();
      loadStats();
    } catch (err) {
      addToast(err.message || 'Failed to register officer', 'error');
      throw err;
    }
  };

  const handleUpdateOfficer = async (id, payload) => {
    try {
      const res = await updateOfficer(id, payload);
      addToast(res.message || 'Officer profile updated.', 'success');
      loadOfficers();
    } catch (err) {
      addToast(err.message || 'Failed to update officer', 'error');
      throw err;
    }
  };

  const handleToggleOfficerStatus = async (id) => {
    try {
      const res = await toggleOfficerStatus(id);
      addToast(res.message || 'Officer status updated.', 'info');
      loadOfficers();
    } catch (err) {
      addToast('Failed to toggle status', 'error');
    }
  };

  // Department Actions
  const handleCreateDepartment = async (payload) => {
    try {
      const res = await createDepartment(payload);
      addToast(res.message || 'Department created.', 'success');
      loadDepartments();
      loadStats();
    } catch (err) {
      addToast(err.message || 'Failed to create department', 'error');
      throw err;
    }
  };

  const handleUpdateDepartment = async (id, payload) => {
    try {
      const res = await updateDepartment(id, payload);
      addToast(res.message || 'Department updated.', 'success');
      loadDepartments();
    } catch (err) {
      addToast(err.message || 'Failed to update department', 'error');
      throw err;
    }
  };

  // Compute overdue complaints list for escalation desk
  const overdueComplaintsList = (complaintsData.complaints || []).filter(c =>
    c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && new Date(c.slaDeadline) < new Date())
  );

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
      
      {/* 1. Admin Header */}
      <AdminHeader
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onSwitchPortal={onSwitchToCitizenPortal}
        onNavigateHome={onNavigateHome}
        onLogout={onLogout}
        stats={adminStats}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar Navigation */}
        <AdminSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onSwitchPortal={onSwitchToCitizenPortal}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          stats={adminStats}
        />

        {/* Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && (
            <DashboardOverview
              stats={adminStats}
              onSelectTab={setActiveTab}
              onRunScan={handleRunOverdueScan}
              isScanning={isScanning}
              onSelectFilter={(statusFilter) => {
                setFilterStatus(statusFilter);
                setPage(1);
              }}
            />
          )}

          {/* TAB 2: COMPLAINT MANAGEMENT */}
          {activeTab === 'complaints' && (
            <ComplaintManagement
              complaints={complaintsData.complaints}
              total={complaintsData.total}
              page={complaintsData.page}
              totalPages={complaintsData.totalPages}
              limit={10}
              departments={departments}
              officers={officers}
              searchTerm={searchTerm}
              onSearchChange={(v) => { setSearchTerm(v); setPage(1); }}
              filterDept={filterDept}
              onDeptChange={(v) => { setFilterDept(v); setPage(1); }}
              filterPriority={filterPriority}
              onPriorityChange={(v) => { setFilterPriority(v); setPage(1); }}
              filterStatus={filterStatus}
              onStatusChange={(v) => { setFilterStatus(v); setPage(1); }}
              startDate={startDate}
              onStartDateChange={(v) => { setStartDate(v); setPage(1); }}
              endDate={endDate}
              onEndDateChange={(v) => { setEndDate(v); setPage(1); }}
              sortBy={sortBy}
              onSortChange={setSortBy}
              onPageChange={setPage}
              onViewDetails={handleViewComplaint}
              onOpenReassign={setReassignModalComplaint}
              onOpenEscalate={setEscalateModalComplaint}
              onOpenReject={setRejectModalComplaint}
              onOpenPriority={setPriorityModalComplaint}
              onResolve={handleResolvePrompt}
              onRefresh={loadComplaints}
              isLoading={isLoading}
            />
          )}

          {/* TAB 3: OFFICER MANAGEMENT */}
          {activeTab === 'officers' && (
            <OfficerManagement
              officers={officers}
              departments={departments}
              onCreateOfficer={handleCreateOfficer}
              onUpdateOfficer={handleUpdateOfficer}
              onToggleStatus={handleToggleOfficerStatus}
              onViewOfficerDossier={(o) => console.log('Officer:', o)}
              isLoading={isLoading}
            />
          )}

          {/* TAB 4: DEPARTMENT MANAGEMENT */}
          {activeTab === 'departments' && (
            <DepartmentManagement
              departments={departments}
              officers={officers}
              onCreateDepartment={handleCreateDepartment}
              onUpdateDepartment={handleUpdateDepartment}
              onSelectDeptForComplaints={(deptId) => {
                setFilterDept(deptId);
                setActiveTab('complaints');
              }}
            />
          )}

          {/* TAB 5: ESCALATION MANAGEMENT */}
          {activeTab === 'escalations' && (
            <EscalationManagement
              escalations={escalations}
              overdueComplaints={overdueComplaintsList}
              onRunScan={handleRunOverdueScan}
              isScanning={isScanning}
              onOpenEscalate={setEscalateModalComplaint}
              onViewComplaint={handleViewComplaint}
              departments={departments}
            />
          )}

          {/* TAB 6: REPORTS AND ANALYTICS */}
          {activeTab === 'reports' && (
            <ReportsAnalytics
              reportData={reportData}
              period={reportPeriod}
              onPeriodChange={setReportPeriod}
              departmentId={reportDeptId}
              onDepartmentChange={setReportDeptId}
              departments={departments}
              isLoading={isLoading}
            />
          )}

          {/* TAB 7: CITIZEN REGISTRY */}
          {activeTab === 'citizens' && (
            <CitizenManagement
              citizens={citizens}
              onSelectCitizenComplaints={(citizenName) => {
                setSearchTerm(citizenName);
                setActiveTab('complaints');
              }}
            />
          )}

        </main>
      </div>

      {/* 3. Operational Modals */}
      
      {/* Complaint Details Dossier Modal */}
      {detailModalComplaint && (
        <ComplaintDetailModal
          complaint={detailModalComplaint}
          onClose={() => setDetailModalComplaint(null)}
          onOpenReassign={(c) => setReassignModalComplaint(c)}
          onOpenEscalate={(c) => setEscalateModalComplaint(c)}
          onOpenReject={(c) => setRejectModalComplaint(c)}
          onOpenPriority={(c) => setPriorityModalComplaint(c)}
          onResolve={handleResolvePrompt}
        />
      )}

      {/* Reassign Officer Modal */}
      {reassignModalComplaint && (
        <ReassignModal
          complaint={reassignModalComplaint}
          departments={departments}
          officers={officers}
          onClose={() => setReassignModalComplaint(null)}
          onSubmit={handleReassignSubmit}
        />
      )}

      {/* Escalate Modal */}
      {escalateModalComplaint && (
        <EscalateModal
          complaint={escalateModalComplaint}
          onClose={() => setEscalateModalComplaint(null)}
          onSubmit={handleEscalateSubmit}
        />
      )}

      {/* Reject Modal */}
      {rejectModalComplaint && (
        <RejectModal
          complaint={rejectModalComplaint}
          onClose={() => setRejectModalComplaint(null)}
          onSubmit={handleRejectSubmit}
        />
      )}

      {/* Priority Modal */}
      {priorityModalComplaint && (
        <PriorityModal
          complaint={priorityModalComplaint}
          onClose={() => setPriorityModalComplaint(null)}
          onSubmit={handlePrioritySubmit}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        onConfirm={() => {
          confirmModal.onConfirm();
          setConfirmModal({ ...confirmModal, isOpen: false });
        }}
        onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
      />

    </div>
  );
}
