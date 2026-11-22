import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, '..', 'data', 'database.json');

class DatabaseService {
  constructor() {
    this.ensureInitialized();
  }

  ensureInitialized() {
    try {
      if (!fs.existsSync(DB_FILE)) {
        console.warn('database.json missing, initializing default dataset...');
        // Fallback: If database.json is missing, trigger seed_phase3 logic
        const defaultData = {
          departments: [],
          officers: [],
          citizens: [],
          complaints: [],
          timeline: [],
          escalations: [],
          auditLogs: [],
          communityIssues: [],
          emergencyReports: []
        };
        fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
      } else {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        JSON.parse(raw);
      }
    } catch (err) {
      console.warn('Re-initializing database due to read issue:', err.message);
    }
  }

  read() {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    } catch (err) {
      this.ensureInitialized();
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  }

  write(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  // =========================================================================
  // 1. CITIZEN DASHBOARD METHODS (PHASE 1 PRESERVATION)
  // =========================================================================

  getComplaints(filters = {}) {
    const data = this.read();
    let results = [...(data.complaints || [])];

    if (filters.status && filters.status !== 'All') {
      results = results.filter(c => c.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.category && filters.category !== 'All') {
      results = results.filter(c => c.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.department && filters.department !== 'All') {
      results = results.filter(c =>
        (c.departmentName && c.departmentName.toLowerCase().includes(filters.department.toLowerCase())) ||
        c.departmentId === filters.department
      );
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(c =>
        (c.id && c.id.toLowerCase().includes(q)) ||
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.ward && c.ward.toLowerCase().includes(q)) ||
        (c.citizenName && c.citizenName.toLowerCase().includes(q)) ||
        (c.location && c.location.landmark && c.location.landmark.toLowerCase().includes(q))
      );
    }

    if (filters.sortBy === 'priority') {
      const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      results.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return results;
  }

  getComplaintById(id) {
    const data = this.read();
    const complaint = (data.complaints || []).find(c => c.id === id);
    if (!complaint) return null;
    const timeline = (data.timeline || [])
      .filter(t => t.complaintId === id)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const escalations = (data.escalations || []).filter(e => e.complaintId === id);
    const audits = (data.auditLogs || []).filter(a => a.complaintId === id);
    return { ...complaint, timeline, escalations, audits };
  }

  createComplaint(complaintData) {
    const data = this.read();
    if (!data.complaints) data.complaints = [];
    if (!data.timeline) data.timeline = [];
    if (!data.auditLogs) data.auditLogs = [];

    const count = data.complaints.length + 1055;
    const id = `GRV-2026-${count}`;
    const now = new Date();

    let slaDays = 4;
    if (complaintData.priority === 'Critical') slaDays = 1;
    else if (complaintData.priority === 'High') slaDays = 3;
    else if (complaintData.priority === 'Medium') slaDays = 5;
    else if (complaintData.priority === 'Low') slaDays = 7;

    const slaDeadline = new Date(now.getTime() + slaDays * 24 * 60 * 60 * 1000).toISOString();

    const newComplaint = {
      id,
      citizenId: complaintData.citizenId || "CIT-88219",
      citizenName: complaintData.citizenName || "Rajesh Kumar",
      citizenPhone: complaintData.citizenPhone || "+91 98765 43210",
      citizenEmail: complaintData.citizenEmail || "rajesh.k@gmail.com",
      title: complaintData.title,
      description: complaintData.description,
      category: complaintData.category,
      subcategory: complaintData.subcategory || "General",
      departmentId: complaintData.departmentId || "DEP-PWD",
      departmentName: complaintData.departmentName || "Public Works Department (PWD)",
      assignedOfficer: "Pending Department Assignment",
      assignedOfficerId: null,
      priority: complaintData.priority || "Medium",
      status: "Pending",
      state: complaintData.state || "Delhi",
      district: complaintData.district || "South Delhi",
      city: complaintData.city || "New Delhi",
      ward: complaintData.ward || "Ward 42 - Greater Kailash / Kalkaji",
      location: complaintData.location || {
        lat: 28.5355,
        lng: 77.2410,
        landmark: complaintData.landmark || "Ward 42 Area",
        address: complaintData.address || "South Delhi, New Delhi"
      },
      photoUrls: complaintData.photoUrls || [],
      videoUrl: complaintData.videoUrl || null,
      language: complaintData.language || "en",
      slaDays,
      slaDeadline,
      isOverdue: false,
      overdueHours: 0,
      escalated: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      resolvedAt: null,
      feedback: null,
      escalationReason: null
    };

    data.complaints.unshift(newComplaint);

    data.timeline.push({
      id: `TL-${count}-1`,
      complaintId: id,
      status: "Registered",
      title: "Complaint Registered via Smart Portal",
      description: `Citizen registered complaint "${newComplaint.title}". AI Triage routed to ${newComplaint.departmentName}. Mandatory SLA: ${slaDays} days.`,
      timestamp: now.toISOString(),
      actor: "Citizen"
    });

    data.auditLogs.push({
      id: `AUD-${Date.now()}`,
      complaintId: id,
      action: "REGISTERED",
      performedBy: newComplaint.citizenName,
      role: "Citizen",
      previousState: null,
      newState: { status: "Pending", priority: newComplaint.priority },
      notes: "Complaint submitted via Smart Grievance Portal.",
      timestamp: now.toISOString()
    });

    // Update citizen total complaints count if citizen exists
    if (data.citizens) {
      const citizen = data.citizens.find(c => c.id === newComplaint.citizenId);
      if (citizen) {
        citizen.totalComplaints = (citizen.totalComplaints || 0) + 1;
      }
    }

    this.write(data);
    return this.getComplaintById(id);
  }

  getStats(citizenId = "CIT-88219") {
    const data = this.read();
    const citizenComplaints = (data.complaints || []).filter(c => !citizenId || c.citizenId === citizenId);

    const stats = {
      total: citizenComplaints.length,
      pending: citizenComplaints.filter(c => c.status === 'Pending').length,
      inProgress: citizenComplaints.filter(c => c.status === 'In Progress').length,
      resolved: citizenComplaints.filter(c => c.status === 'Resolved').length,
      rejected: citizenComplaints.filter(c => c.status === 'Rejected').length,
      reopened: citizenComplaints.filter(c => c.status === 'Reopened').length,
      escalated: citizenComplaints.filter(c => c.status === 'Escalated' || c.escalated === true).length,
      overdue: citizenComplaints.filter(c => c.status === 'Overdue' || c.isOverdue === true).length,
      awaitingVerification: citizenComplaints.filter(c => c.status === 'Awaiting Verification').length
    };

    return stats;
  }

  getCommunityIssues() {
    const data = this.read();
    return (data.communityIssues || []).sort((a, b) => b.affectedCount - a.affectedCount);
  }

  supportCommunityIssue(issueId, citizenId = "CIT-88219") {
    const data = this.read();
    const issue = (data.communityIssues || []).find(i => i.id === issueId);
    if (!issue) return null;

    if (!issue.supporterCitizenIds) issue.supporterCitizenIds = [];
    const index = issue.supporterCitizenIds.indexOf(citizenId);
    let supported = false;

    if (index === -1) {
      issue.supporterCitizenIds.push(citizenId);
      issue.affectedCount += 1;
      supported = true;
    } else {
      issue.supporterCitizenIds.splice(index, 1);
      issue.affectedCount = Math.max(1, issue.affectedCount - 1);
      supported = false;
    }

    issue.updatedAt = new Date().toISOString();
    this.write(data);
    return { issue, supported };
  }

  followCommunityIssue(issueId, citizenId = "CIT-88219") {
    const data = this.read();
    const issue = (data.communityIssues || []).find(i => i.id === issueId);
    if (!issue) return null;

    if (!issue.followersCitizenIds) issue.followersCitizenIds = [];
    const index = issue.followersCitizenIds.indexOf(citizenId);
    let following = false;

    if (index === -1) {
      issue.followersCitizenIds.push(citizenId);
      following = true;
    } else {
      issue.followersCitizenIds.splice(index, 1);
      following = false;
    }

    issue.updatedAt = new Date().toISOString();
    this.write(data);
    return { issue, following };
  }

  createEmergencyReport(reportData) {
    const data = this.read();
    if (!data.emergencyReports) data.emergencyReports = [];
    const count = data.emergencyReports.length + 902;
    const id = `EMG-2026-${count}`;
    const now = new Date();

    const newReport = {
      id,
      citizenId: reportData.citizenId || "CIT-88219",
      citizenName: reportData.citizenName || "Rajesh Kumar",
      citizenPhone: reportData.citizenPhone || "+91 98765 43210",
      category: reportData.category,
      description: reportData.description,
      location: reportData.location || {
        lat: 28.5355,
        lng: 77.2410,
        address: reportData.address || "South Delhi Emergency Location"
      },
      priority: "CRITICAL",
      status: "Dispatched",
      dispatchedUnit: "Ward 42 Rapid Response Civic Taskforce",
      officialNotice: "Emergency priority beacon broadcast to nodal authority. For immediate life-safety emergencies, citizens must also dial 112.",
      photoUrl: reportData.photoUrl || null,
      videoUrl: reportData.videoUrl || null,
      createdAt: now.toISOString()
    };

    data.emergencyReports.unshift(newReport);
    this.write(data);
    return newReport;
  }

  getEmergencyReports(citizenId = "CIT-88219") {
    const data = this.read();
    return (data.emergencyReports || []).filter(r => !citizenId || r.citizenId === citizenId);
  }

  getDepartments() {
    const data = this.read();
    return data.departments || [];
  }

  // =========================================================================
  // 2. PHASE 3: ADMIN & NODAL OFFICER DASHBOARD METHODS
  // =========================================================================

  /**
   * 1. Dashboard Overview Statistics
   * Calculates comprehensive KPIs, department metrics, priority distributions,
   * 7-day complaint velocity, and SLA compliance.
   */
  getAdminStats() {
    const data = this.read();
    const complaints = data.complaints || [];
    const citizens = data.citizens || [];
    const officers = data.officers || [];
    const departments = data.departments || [];
    const now = new Date();

    // Dynamically check and count overdue
    let overdueCount = 0;
    let pendingCount = 0;
    let inProgressCount = 0;
    let resolvedCount = 0;
    let rejectedCount = 0;
    let escalatedCount = 0;

    complaints.forEach(c => {
      const isPastSla = new Date(c.slaDeadline) < now;
      const isOverdue = c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && isPastSla);
      if (isOverdue) overdueCount++;

      if (c.status === 'Pending') pendingCount++;
      else if (c.status === 'In Progress') inProgressCount++;
      else if (c.status === 'Resolved') resolvedCount++;
      else if (c.status === 'Rejected') rejectedCount++;

      if (c.status === 'Escalated' || c.escalated) escalatedCount++;
    });

    const totalComplaints = complaints.length;
    const slaComplianceRate = totalComplaints === 0 ? 100 : Math.round(((totalComplaints - overdueCount) / totalComplaints) * 100);

    // Department Breakdown
    const departmentStats = departments.map(dept => {
      const deptComplaints = complaints.filter(c => c.departmentId === dept.id);
      const deptResolved = deptComplaints.filter(c => c.status === 'Resolved').length;
      const deptOverdue = deptComplaints.filter(c => c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && new Date(c.slaDeadline) < now)).length;
      const deptPending = deptComplaints.filter(c => c.status === 'Pending' || c.status === 'In Progress').length;
      const deptEscalated = deptComplaints.filter(c => c.status === 'Escalated' || c.escalated).length;
      const rate = deptComplaints.length === 0 ? 100 : Math.round((deptResolved / deptComplaints.length) * 100);

      return {
        id: dept.id,
        name: dept.name,
        code: dept.code,
        nodalOfficer: dept.nodalOfficer,
        slaStandardDays: dept.slaStandardDays,
        totalComplaints: deptComplaints.length,
        resolvedComplaints: deptResolved,
        pendingComplaints: deptPending,
        overdueComplaints: deptOverdue,
        escalatedComplaints: deptEscalated,
        resolutionRate: rate
      };
    });

    // Priority Breakdown
    const priorityBreakdown = {
      Critical: complaints.filter(c => c.priority === 'Critical').length,
      High: complaints.filter(c => c.priority === 'High').length,
      Medium: complaints.filter(c => c.priority === 'Medium').length,
      Low: complaints.filter(c => c.priority === 'Low').length
    };

    // 7-Day Complaint Velocity
    const velocityTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
      const dateStr = d.toISOString().split('T')[0];
      const registeredOnDay = complaints.filter(c => c.createdAt && c.createdAt.startsWith(dateStr)).length;
      const resolvedOnDay = complaints.filter(c => c.resolvedAt && c.resolvedAt.startsWith(dateStr)).length;
      velocityTrend.push({
        date: dateStr,
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        registered: registeredOnDay,
        resolved: resolvedOnDay
      });
    }

    return {
      totalCitizens: citizens.length,
      totalComplaints,
      pendingComplaints: pendingCount,
      inProgressComplaints: inProgressCount,
      resolvedComplaints: resolvedCount,
      rejectedComplaints: rejectedCount,
      overdueComplaints: overdueCount,
      escalatedComplaints: escalatedCount,
      slaComplianceRate,
      activeOfficersCount: officers.filter(o => o.status === 'Active').length,
      totalDepartments: departments.length,
      departmentStats,
      priorityBreakdown,
      velocityTrend
    };
  }

  /**
   * 2. Complaint Management
   * Full search, filter, pagination, deadline calculation, and history
   */
  getAdminComplaints(filters = {}) {
    const data = this.read();
    let results = [...(data.complaints || [])];
    const now = new Date();

    // Ensure overdue status is dynamically updated on items
    results = results.map(c => {
      const isPastSla = new Date(c.slaDeadline) < now;
      const isOverdue = c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && isPastSla);
      let overdueHours = c.overdueHours || 0;
      if (isPastSla && c.status !== 'Resolved' && c.status !== 'Rejected') {
        overdueHours = Math.max(overdueHours, Math.round((now - new Date(c.slaDeadline)) / (1000 * 3600)));
      }
      return { ...c, isOverdue, overdueHours };
    });

    // 1. Search by ID, citizen name, phone, category, subcategory, title, description, or ward
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      results = results.filter(c =>
        (c.id && c.id.toLowerCase().includes(q)) ||
        (c.citizenName && c.citizenName.toLowerCase().includes(q)) ||
        (c.citizenPhone && c.citizenPhone.toLowerCase().includes(q)) ||
        (c.category && c.category.toLowerCase().includes(q)) ||
        (c.subcategory && c.subcategory.toLowerCase().includes(q)) ||
        (c.title && c.title.toLowerCase().includes(q)) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.ward && c.ward.toLowerCase().includes(q)) ||
        (c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(q)) ||
        (c.departmentName && c.departmentName.toLowerCase().includes(q))
      );
    }

    // 2. Filter by department
    if (filters.department && filters.department !== 'All') {
      results = results.filter(c =>
        c.departmentId === filters.department ||
        (c.departmentName && c.departmentName.toLowerCase().includes(filters.department.toLowerCase()))
      );
    }

    // 3. Filter by priority
    if (filters.priority && filters.priority !== 'All') {
      results = results.filter(c => c.priority.toLowerCase() === filters.priority.toLowerCase());
    }

    // 4. Filter by status
    if (filters.status && filters.status !== 'All') {
      if (filters.status === 'Overdue') {
        results = results.filter(c => c.isOverdue === true || c.status === 'Overdue');
      } else if (filters.status === 'Escalated') {
        results = results.filter(c => c.status === 'Escalated' || c.escalated === true);
      } else {
        results = results.filter(c => c.status.toLowerCase() === filters.status.toLowerCase());
      }
    }

    // 5. Filter by Date range
    if (filters.startDate) {
      const start = new Date(filters.startDate);
      results = results.filter(c => new Date(c.createdAt) >= start);
    }
    if (filters.endDate) {
      const end = new Date(filters.endDate);
      end.setHours(23, 59, 59, 999);
      results = results.filter(c => new Date(c.createdAt) <= end);
    }

    // 6. Filter by Assigned Officer
    if (filters.officerId && filters.officerId !== 'All') {
      results = results.filter(c => c.assignedOfficerId === filters.officerId);
    }

    // Sorting
    const sortBy = filters.sortBy || 'createdAt_desc';
    if (sortBy === 'priority_desc') {
      const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      results.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else if (sortBy === 'deadline_asc') {
      results.sort((a, b) => new Date(a.slaDeadline) - new Date(b.slaDeadline));
    } else if (sortBy === 'createdAt_asc') {
      results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const total = results.length;
    const page = parseInt(filters.page, 10) || 1;
    const limit = parseInt(filters.limit, 10) || 10;
    const startIndex = (page - 1) * limit;
    const paginatedComplaints = results.slice(startIndex, startIndex + limit);

    return {
      complaints: paginatedComplaints,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  /**
   * Update Complaint (Priority, Status, Deadline, Ward, etc.)
   */
  updateComplaintAdmin(id, updates, actor = "Nodal Officer") {
    const data = this.read();
    const index = (data.complaints || []).findIndex(c => c.id === id);
    if (index === -1) return null;

    const current = data.complaints[index];
    const previousState = { ...current };
    const now = new Date();

    const updated = {
      ...current,
      ...updates,
      updatedAt: now.toISOString()
    };

    // If resolving
    if (updates.status === 'Resolved' && current.status !== 'Resolved') {
      updated.resolvedAt = now.toISOString();
      updated.isOverdue = false;
    }

    // If SLA deadline updated
    if (updates.slaDeadline) {
      updated.isOverdue = new Date(updates.slaDeadline) < now && updated.status !== 'Resolved' && updated.status !== 'Rejected';
    }

    data.complaints[index] = updated;

    // Timeline event
    if (!data.timeline) data.timeline = [];
    const count = data.timeline.filter(t => t.complaintId === id).length + 1;
    data.timeline.push({
      id: `TL-${id.replace('GRV-2026-', '')}-${count}`,
      complaintId: id,
      status: updated.status,
      title: updates.timelineTitle || `Complaint Updated by ${actor}`,
      description: updates.timelineDescription || `Priority set to ${updated.priority}, Status set to ${updated.status}.`,
      timestamp: now.toISOString(),
      actor
    });

    // Audit log
    if (!data.auditLogs) data.auditLogs = [];
    data.auditLogs.push({
      id: `AUD-${Date.now()}`,
      complaintId: id,
      action: "ADMIN_UPDATE",
      performedBy: actor,
      role: "Nodal Officer",
      previousState: { status: previousState.status, priority: previousState.priority, officer: previousState.assignedOfficer },
      newState: { status: updated.status, priority: updated.priority, officer: updated.assignedOfficer },
      notes: updates.notes || "Admin modification",
      timestamp: now.toISOString()
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  /**
   * Assign / Reassign Complaint to Department and Officer
   */
  reassignComplaint(id, { departmentId, departmentName, officerId, officerName, reason }, actor = "Nodal Officer") {
    const data = this.read();
    const index = (data.complaints || []).findIndex(c => c.id === id);
    if (index === -1) return null;

    const current = data.complaints[index];
    const previousDept = current.departmentName;
    const previousOfficer = current.assignedOfficer;
    const now = new Date();

    current.departmentId = departmentId || current.departmentId;
    current.departmentName = departmentName || current.departmentName;
    current.assignedOfficerId = officerId;
    current.assignedOfficer = officerName;
    if (current.status === 'Pending') {
      current.status = 'In Progress';
    }
    current.updatedAt = now.toISOString();

    // Timeline event
    if (!data.timeline) data.timeline = [];
    const count = data.timeline.filter(t => t.complaintId === id).length + 1;
    data.timeline.push({
      id: `TL-${id.replace('GRV-2026-', '')}-${count}`,
      complaintId: id,
      status: current.status,
      title: "Complaint Reassigned by Nodal Officer",
      description: `Reassigned from "${previousOfficer}" (${previousDept}) to "${officerName}" (${current.departmentName}). Justification: ${reason || 'Workload balancing & jurisdiction allocation'}.`,
      timestamp: now.toISOString(),
      actor
    });

    // Audit log
    if (!data.auditLogs) data.auditLogs = [];
    data.auditLogs.push({
      id: `AUD-${Date.now()}`,
      complaintId: id,
      action: "REASSIGNMENT",
      performedBy: actor,
      role: "Nodal Officer",
      previousState: { department: previousDept, officer: previousOfficer },
      newState: { department: current.departmentName, officer: officerName },
      notes: reason || "Reassignment",
      timestamp: now.toISOString()
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  /**
   * Reject Complaint with Mandatory Justification
   */
  rejectComplaint(id, { reason }, actor = "Nodal Officer") {
    const data = this.read();
    const index = (data.complaints || []).findIndex(c => c.id === id);
    if (index === -1) return null;

    const current = data.complaints[index];
    const now = new Date();

    current.status = "Rejected";
    current.rejectionReason = reason;
    current.updatedAt = now.toISOString();

    if (!data.timeline) data.timeline = [];
    const count = data.timeline.filter(t => t.complaintId === id).length + 1;
    data.timeline.push({
      id: `TL-${id.replace('GRV-2026-', '')}-${count}`,
      complaintId: id,
      status: "Rejected",
      title: "Grievance Formally Rejected After Evaluation",
      description: `Rejected by ${actor}. Reason: ${reason}`,
      timestamp: now.toISOString(),
      actor
    });

    if (!data.auditLogs) data.auditLogs = [];
    data.auditLogs.push({
      id: `AUD-${Date.now()}`,
      complaintId: id,
      action: "REJECTION",
      performedBy: actor,
      role: "Nodal Officer",
      previousState: { status: current.status },
      newState: { status: "Rejected" },
      notes: reason,
      timestamp: now.toISOString()
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  /**
   * 3. Escalation Management
   * Escalate complaint to higher authority, maintain escalation history
   */
  escalateComplaint(id, { level = "Level 1", reason, targetAuthority }, actor = "Nodal Officer") {
    const data = this.read();
    const index = (data.complaints || []).findIndex(c => c.id === id);
    if (index === -1) return null;

    const current = data.complaints[index];
    const now = new Date();
    const overdueHours = Math.max(0, Math.round((now - new Date(current.slaDeadline)) / (1000 * 3600)));
    const escId = `ESC-${id.replace('GRV-2026-', '')}-${Date.now().toString().slice(-4)}`;

    current.status = "Escalated";
    current.escalated = true;
    current.escalationLevel = level;
    current.escalatedAt = now.toISOString();
    current.escalatedBy = actor;
    current.escalationReason = reason;
    current.higherAuthorityNotified = targetAuthority || "Chief Nodal Officer & District Magistrate";
    current.updatedAt = now.toISOString();

    if (!data.escalations) data.escalations = [];
    data.escalations.unshift({
      id: escId,
      complaintId: id,
      complaintTitle: current.title,
      departmentId: current.departmentId,
      departmentName: current.departmentName,
      escalationLevel: level,
      reason,
      overdueHours,
      escalatedBy: actor,
      higherAuthorityNotified: current.higherAuthorityNotified,
      status: "Active Escalation",
      createdAt: now.toISOString(),
      actionTaken: `Automated notice dispatched to ${current.higherAuthorityNotified}. Direct review order generated.`
    });

    if (!data.timeline) data.timeline = [];
    const count = data.timeline.filter(t => t.complaintId === id).length + 1;
    data.timeline.push({
      id: `TL-${id.replace('GRV-2026-', '')}-${count}`,
      complaintId: id,
      status: "Escalated",
      title: `Escalated to ${level}`,
      description: `Escalated by ${actor}. Target Authority: ${current.higherAuthorityNotified}. Reason: ${reason}`,
      timestamp: now.toISOString(),
      actor
    });

    if (!data.auditLogs) data.auditLogs = [];
    data.auditLogs.push({
      id: `AUD-${Date.now()}`,
      complaintId: id,
      action: "ESCALATION",
      performedBy: actor,
      role: "Nodal Officer",
      previousState: { status: current.status },
      newState: { status: "Escalated", level },
      notes: reason,
      timestamp: now.toISOString()
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  /**
   * Scan and flag complaints exceeding SLA deadlines
   */
  scanAndFlagOverdue() {
    const data = this.read();
    const now = new Date();
    let flaggedCount = 0;

    (data.complaints || []).forEach(c => {
      if (c.status !== 'Resolved' && c.status !== 'Rejected') {
        const deadline = new Date(c.slaDeadline);
        if (deadline < now) {
          const hours = Math.round((now - deadline) / (1000 * 3600));
          if (!c.isOverdue || c.overdueHours !== hours) {
            c.isOverdue = true;
            c.overdueHours = hours;
            if (c.status === 'Pending' || c.status === 'In Progress') {
              c.status = 'Overdue';
            }
            c.updatedAt = now.toISOString();
            flaggedCount++;
          }
        }
      }
    });

    if (flaggedCount > 0) {
      this.write(data);
    }

    return { flaggedCount, totalOverdue: (data.complaints || []).filter(c => c.isOverdue).length };
  }

  getEscalations(filters = {}) {
    const data = this.read();
    let results = [...(data.escalations || [])];

    if (filters.departmentId && filters.departmentId !== 'All') {
      results = results.filter(e => e.departmentId === filters.departmentId);
    }
    if (filters.level && filters.level !== 'All') {
      results = results.filter(e => e.escalationLevel === filters.level);
    }

    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return results;
  }

  /**
   * 4. Officer Management
   */
  getOfficers(filters = {}) {
    const data = this.read();
    const complaints = data.complaints || [];
    let officers = [...(data.officers || [])];

    // Compute live workload and metrics for each officer
    officers = officers.map(officer => {
      const assigned = complaints.filter(c => c.assignedOfficerId === officer.id || (c.assignedOfficer && c.assignedOfficer.includes(officer.name)));
      const active = assigned.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected').length;
      const resolved = assigned.filter(c => c.status === 'Resolved').length;
      const overdue = assigned.filter(c => c.isOverdue || c.status === 'Overdue').length;

      const total = active + resolved;
      const resolutionRate = total === 0 ? 100 : Math.round((resolved / total) * 100);
      const score = Math.max(50, Math.min(100, Math.round(resolutionRate - (overdue * 5) + 10)));

      return {
        ...officer,
        activeComplaintsCount: active,
        resolvedComplaintsCount: resolved,
        overdueCount: overdue,
        performanceScore: score
      };
    });

    if (filters.departmentId && filters.departmentId !== 'All') {
      officers = officers.filter(o => o.departmentId === filters.departmentId);
    }
    if (filters.status && filters.status !== 'All') {
      officers = officers.filter(o => o.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      officers = officers.filter(o =>
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.designation.toLowerCase().includes(q) ||
        o.departmentName.toLowerCase().includes(q)
      );
    }

    return officers;
  }

  getOfficerById(id) {
    const officers = this.getOfficers();
    const officer = officers.find(o => o.id === id);
    if (!officer) return null;

    const data = this.read();
    const assignedComplaints = (data.complaints || []).filter(c =>
      c.assignedOfficerId === id || (c.assignedOfficer && c.assignedOfficer.includes(officer.name))
    );

    return { ...officer, assignedComplaints };
  }

  createOfficer(officerData) {
    const data = this.read();
    if (!data.officers) data.officers = [];

    const dept = (data.departments || []).find(d => d.id === officerData.departmentId);
    const deptCode = dept ? dept.code : 'OFF';
    const id = `OFF-${deptCode}-${String(data.officers.length + 1).padStart(2, '0')}`;

    const newOfficer = {
      id,
      name: officerData.name,
      email: officerData.email,
      phone: officerData.phone,
      designation: officerData.designation,
      departmentId: officerData.departmentId,
      departmentName: dept ? dept.name : officerData.departmentName,
      ward: officerData.ward || "Ward 42 - Greater Kailash / Kalkaji",
      status: officerData.status || "Active",
      role: officerData.role || "officer",
      activeComplaintsCount: 0,
      resolvedComplaintsCount: 0,
      overdueCount: 0,
      avgResolutionHours: 24,
      performanceScore: 90,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    data.officers.push(newOfficer);
    this.write(data);
    return newOfficer;
  }

  updateOfficer(id, updates) {
    const data = this.read();
    const index = (data.officers || []).findIndex(o => o.id === id);
    if (index === -1) return null;

    if (updates.departmentId && updates.departmentId !== data.officers[index].departmentId) {
      const dept = (data.departments || []).find(d => d.id === updates.departmentId);
      if (dept) {
        updates.departmentName = dept.name;
      }
    }

    data.officers[index] = {
      ...data.officers[index],
      ...updates
    };

    this.write(data);
    return this.getOfficerById(id);
  }

  toggleOfficerStatus(id) {
    const data = this.read();
    const index = (data.officers || []).findIndex(o => o.id === id);
    if (index === -1) return null;

    const currentStatus = data.officers[index].status;
    data.officers[index].status = currentStatus === 'Active' ? 'Inactive' : 'Active';
    this.write(data);
    return data.officers[index];
  }

  /**
   * 5. Department Management
   */
  getDepartmentsDetailed() {
    const data = this.read();
    const complaints = data.complaints || [];
    const officers = data.officers || [];
    const departments = data.departments || [];
    const now = new Date();

    return departments.map(dept => {
      const deptComplaints = complaints.filter(c => c.departmentId === dept.id);
      const resolved = deptComplaints.filter(c => c.status === 'Resolved').length;
      const overdue = deptComplaints.filter(c => c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && new Date(c.slaDeadline) < now)).length;
      const pending = deptComplaints.filter(c => c.status === 'Pending' || c.status === 'In Progress').length;
      const escalated = deptComplaints.filter(c => c.status === 'Escalated' || c.escalated).length;
      const deptOfficers = officers.filter(o => o.departmentId === dept.id);
      const resolutionRate = deptComplaints.length === 0 ? 100 : Math.round((resolved / deptComplaints.length) * 100);

      return {
        ...dept,
        totalComplaints: deptComplaints.length,
        resolvedComplaints: resolved,
        pendingComplaints: pending,
        overdueComplaints: overdue,
        escalatedComplaints: escalated,
        activeOfficersCount: deptOfficers.filter(o => o.status === 'Active').length,
        totalOfficersCount: deptOfficers.length,
        resolutionRate
      };
    });
  }

  createDepartment(deptData) {
    const data = this.read();
    if (!data.departments) data.departments = [];

    const id = `DEP-${(deptData.code || 'DEPT').toUpperCase().replace(/[^A-Z0-9]/g, '')}`;
    const newDept = {
      id,
      name: deptData.name,
      code: deptData.code.toUpperCase(),
      nodalOfficer: deptData.nodalOfficer,
      nodalOfficerId: deptData.nodalOfficerId || null,
      contact: deptData.contact,
      phone: deptData.phone || "+91 11 2000 0000",
      slaStandardDays: parseInt(deptData.slaStandardDays, 10) || 3,
      categories: deptData.categories || [],
      budget: deptData.budget || "₹ 10.0 Cr",
      jurisdiction: deptData.jurisdiction || "All Municipal Wards",
      isActive: true
    };

    data.departments.push(newDept);
    this.write(data);
    return newDept;
  }

  updateDepartment(id, updates) {
    const data = this.read();
    const index = (data.departments || []).findIndex(d => d.id === id);
    if (index === -1) return null;

    data.departments[index] = {
      ...data.departments[index],
      ...updates
    };

    this.write(data);
    return data.departments[index];
  }

  /**
   * 6. Registered Citizens
   */
  getCitizens(filters = {}) {
    const data = this.read();
    let citizens = [...(data.citizens || [])];
    const complaints = data.complaints || [];

    citizens = citizens.map(c => {
      const count = complaints.filter(comp => comp.citizenId === c.id).length;
      return { ...c, totalComplaints: count || c.totalComplaints || 0 };
    });

    if (filters.search) {
      const q = filters.search.toLowerCase().trim();
      citizens = citizens.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.ward.toLowerCase().includes(q)
      );
    }

    return citizens;
  }

  /**
   * 7. Reports and Analytics
   * Daily, weekly, monthly reports, SLA compliance, department-wise, officer performance
   */
  getReports({ period = 'monthly', departmentId = 'All' } = {}) {
    const data = this.read();
    let complaints = [...(data.complaints || [])];
    const officers = this.getOfficers();
    const departments = this.getDepartmentsDetailed();
    const now = new Date();

    if (departmentId && departmentId !== 'All') {
      complaints = complaints.filter(c => c.departmentId === departmentId);
    }

    // Time window calculation
    let daysWindow = 30;
    if (period === 'daily') daysWindow = 1;
    else if (period === 'weekly') daysWindow = 7;
    else if (period === 'monthly') daysWindow = 30;
    else if (period === 'quarterly') daysWindow = 90;

    const cutoff = new Date(now.getTime() - daysWindow * 24 * 3600 * 1000);
    const windowComplaints = complaints.filter(c => new Date(c.createdAt) >= cutoff);

    // KPI Summary
    const total = windowComplaints.length;
    const resolved = windowComplaints.filter(c => c.status === 'Resolved').length;
    const overdue = windowComplaints.filter(c => c.isOverdue || c.status === 'Overdue' || (c.status !== 'Resolved' && c.status !== 'Rejected' && new Date(c.slaDeadline) < now)).length;
    const escalated = windowComplaints.filter(c => c.status === 'Escalated' || c.escalated).length;
    const resolutionRate = total === 0 ? 100 : Math.round((resolved / total) * 100);
    const slaComplianceRate = total === 0 ? 100 : Math.round(((total - overdue) / total) * 100);

    // Category Distribution Analytics
    const categoryCounts = {};
    windowComplaints.forEach(c => {
      categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
    });

    const categoryAnalytics = Object.entries(categoryCounts).map(([category, count]) => ({
      category,
      count,
      percentage: total === 0 ? 0 : Math.round((count / total) * 100)
    })).sort((a, b) => b.count - a.count);

    // Department Performance in Window
    const departmentReports = departments.map(d => {
      const deptComps = windowComplaints.filter(c => c.departmentId === d.id);
      const deptRes = deptComps.filter(c => c.status === 'Resolved').length;
      const deptOverdue = deptComps.filter(c => c.isOverdue || c.status === 'Overdue').length;
      const rate = deptComps.length === 0 ? 100 : Math.round((deptRes / deptComps.length) * 100);

      return {
        departmentId: d.id,
        departmentName: d.name,
        code: d.code,
        nodalOfficer: d.nodalOfficer,
        totalInWindow: deptComps.length,
        resolvedInWindow: deptRes,
        overdueInWindow: deptOverdue,
        resolutionRate: rate,
        slaComplianceRate: deptComps.length === 0 ? 100 : Math.round(((deptComps.length - deptOverdue) / deptComps.length) * 100)
      };
    });

    // Officer Performance League Table
    const officerReports = officers
      .filter(o => departmentId === 'All' || o.departmentId === departmentId)
      .map(o => ({
        id: o.id,
        name: o.name,
        departmentName: o.departmentName,
        designation: o.designation,
        activeComplaints: o.activeComplaintsCount,
        resolvedComplaints: o.resolvedComplaintsCount,
        overdueCount: o.overdueCount,
        performanceScore: o.performanceScore,
        avgResolutionHours: o.avgResolutionHours
      }))
      .sort((a, b) => b.performanceScore - a.performanceScore);

    return {
      period,
      daysWindow,
      generatedAt: now.toISOString(),
      summary: {
        totalComplaints: total,
        resolvedComplaints: resolved,
        overdueComplaints: overdue,
        escalatedComplaints: escalated,
        resolutionRate,
        slaComplianceRate
      },
      categoryAnalytics,
      departmentReports,
      officerReports
    };
  }

  // Officers & Authentication
  getOfficers() {
    const data = this.read();
    if (!data.officers || !data.officers.length) {
      data.officers = [
        {
          id: "OFF-DJB-01",
          name: "Er. Sunil Sharma",
          fullName: "Er. Sunil Sharma (Senior Executive Engg, Ward 42)",
          designation: "Senior Executive Engineer (Drainage & Water)",
          departmentId: "DEP-DJB",
          departmentName: "Delhi Jal Board (Water & Sewage)",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "sunil.sharma@djb.delhi.gov.in",
          phone: "+91 98112 34567",
          avatar: "SS",
          activeJurisdiction: "Ward 42, South Delhi"
        },
        {
          id: "OFF-PWD-01",
          name: "Er. Rameshwar Meena",
          fullName: "Er. Rameshwar Meena, Chief Engineer",
          designation: "Chief Engineer (Civic Infra)",
          departmentId: "DEP-PWD",
          departmentName: "Public Works Department (PWD)",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "rameshwar.meena@pwd.delhi.gov.in",
          phone: "+91 98223 45678",
          avatar: "RM",
          activeJurisdiction: "South Delhi Circle"
        },
        {
          id: "OFF-MCD-01",
          name: "Inspector Vinod Rawat",
          fullName: "Inspector Vinod Rawat (Sanitation Circle 9)",
          designation: "Sanitation Inspector (Circle 9)",
          departmentId: "DEP-MCD-SWM",
          departmentName: "Municipal Solid Waste & Sanitation",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "vinod.rawat@mcd.delhi.gov.in",
          phone: "+91 98334 56789",
          avatar: "VR",
          activeJurisdiction: "Ward 42, Circle 9"
        },
        {
          id: "OFF-POWER-01",
          name: "Junior Engineer Manoj Verma",
          fullName: "Junior Engineer Manoj Verma",
          designation: "Junior Engineer (Feeder & Relays)",
          departmentId: "DEP-POWER",
          departmentName: "State Electricity Distribution Board",
          ward: "Ward 42 - Greater Kailash / Kalkaji",
          email: "manoj.verma@bsesdelhi.com",
          phone: "+91 98445 67890",
          avatar: "MV",
          activeJurisdiction: "Ward 42, South Feeder"
        }
      ];
      this.write(data);
    }
    return data.officers;
  }

  // Officer Statistics
  getOfficerStats(officerName = "Sunil Sharma", departmentId = "DEP-DJB") {
    const data = this.read();
    const now = new Date();

    const officerComplaints = data.complaints.filter(c => {
      const matchName = officerName && c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officerName.toLowerCase());
      const matchDept = departmentId && (c.departmentId === departmentId || (c.departmentName && c.departmentName.toLowerCase().includes("jal board")));
      return matchName || matchDept;
    });

    const nearingThresholdMs = 24 * 60 * 60 * 1000; // 24 hours

    const stats = {
      totalAssigned: officerComplaints.length,
      newComplaints: officerComplaints.filter(c => c.status === 'Pending' || c.status === 'Assigned').length,
      pendingComplaints: officerComplaints.filter(c => c.status === 'Pending' || c.status === 'More Information Required').length,
      inProgressComplaints: officerComplaints.filter(c => c.status === 'In Progress' || c.status === 'Acknowledged' || c.status === 'Action Taken').length,
      resolvedComplaints: officerComplaints.filter(c => c.status === 'Resolved').length,
      escalatedComplaints: officerComplaints.filter(c => c.status === 'Escalated').length,
      nearingDeadlineComplaints: officerComplaints.filter(c => {
        if (c.status === 'Resolved') return false;
        const deadline = new Date(c.slaDeadline);
        const diff = deadline.getTime() - now.getTime();
        return diff > 0 && diff <= nearingThresholdMs;
      }).length,
      overdueComplaints: officerComplaints.filter(c => {
        if (c.status === 'Resolved') return false;
        return now.getTime() > new Date(c.slaDeadline).getTime();
      }).length,
      categoryDistribution: {},
      priorityDistribution: { Critical: 0, High: 0, Medium: 0, Low: 0 }
    };

    officerComplaints.forEach(c => {
      stats.categoryDistribution[c.category] = (stats.categoryDistribution[c.category] || 0) + 1;
      if (stats.priorityDistribution[c.priority] !== undefined) {
        stats.priorityDistribution[c.priority] += 1;
      }
    });

    const resolvedInSLA = officerComplaints.filter(c => c.status === 'Resolved' && (!c.resolvedAt || new Date(c.resolvedAt) <= new Date(c.slaDeadline))).length;
    stats.slaComplianceRate = stats.resolvedComplaints > 0 
      ? Math.round((resolvedInSLA / stats.resolvedComplaints) * 100) 
      : 85;

    return stats;
  }

  // Officer Assigned Complaints with Filters & Pagination
  getOfficerComplaints(officerNameParam = "Sunil Sharma", filtersParam = {}) {
    let officerName = officerNameParam;
    let filters = filtersParam;

    if (typeof officerNameParam === 'object' && officerNameParam !== null) {
      filters = officerNameParam;
      officerName = filters.officerName || "Sunil Sharma";
    }

    const data = this.read();
    const searchOfficer = (typeof officerName === 'string') ? officerName.toLowerCase().trim() : '';

    let results = data.complaints.filter(c => {
      if (!searchOfficer || searchOfficer === 'all') return true;
      const matchName = c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(searchOfficer);
      const matchDept = filters.departmentId && (c.departmentId === filters.departmentId);
      return matchName || matchDept;
    });

    if (filters.status && filters.status !== 'All') {
      results = results.filter(c => c.status.toLowerCase() === filters.status.toLowerCase());
    }
    if (filters.category && filters.category !== 'All') {
      results = results.filter(c => c.category.toLowerCase() === filters.category.toLowerCase());
    }
    if (filters.priority && filters.priority !== 'All') {
      results = results.filter(c => c.priority.toLowerCase() === filters.priority.toLowerCase());
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      results = results.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.citizenName.toLowerCase().includes(q) ||
        (c.location && c.location.landmark && c.location.landmark.toLowerCase().includes(q))
      );
    }

    // Sorting
    if (filters.sortBy === 'deadline') {
      results.sort((a, b) => new Date(a.slaDeadline || 0) - new Date(b.slaDeadline || 0));
    } else if (filters.sortBy === 'priority') {
      const rank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      results.sort((a, b) => (rank[b.priority] || 0) - (rank[a.priority] || 0));
    } else {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    const total = results.length;
    const page = parseInt(filters.page || 1, 10);
    const limit = parseInt(filters.limit || 10, 10);
    const startIndex = (page - 1) * limit;
    const paginated = results.slice(startIndex, startIndex + limit);

    return {
      complaints: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1
    };
  }

  // Update Complaint Status with State Machine Validation
  updateComplaintStatus(id, newStatus, officerName = "Er. Sunil Sharma", remarks = '', reason = '') {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    const validTransitions = {
      'Pending': ['Acknowledged', 'In Progress', 'Assigned', 'Escalated'],
      'Assigned': ['Acknowledged', 'In Progress', 'More Information Required', 'Escalated'],
      'Acknowledged': ['In Progress', 'Action Taken', 'More Information Required', 'Escalated'],
      'In Progress': ['Action Taken', 'Resolved', 'More Information Required', 'Escalated'],
      'More Information Required': ['Acknowledged', 'In Progress'],
      'Action Taken': ['Resolved', 'Awaiting Verification', 'In Progress'],
      'Awaiting Verification': ['Resolved', 'Reopened'],
      'Reopened': ['In Progress', 'Action Taken', 'Escalated'],
      'Escalated': ['In Progress', 'Action Taken', 'Resolved'],
      'Resolved': ['Reopened']
    };

    const allowed = validTransitions[complaint.status] || [];
    if (!allowed.includes(newStatus) && newStatus !== complaint.status) {
      throw new Error(`Invalid status transition from "${complaint.status}" to "${newStatus}". Allowed transitions: ${allowed.join(', ')}`);
    }

    const previousStatus = complaint.status;
    complaint.status = newStatus;
    complaint.updatedAt = new Date().toISOString();

    if (newStatus === 'Resolved') {
      complaint.resolvedAt = new Date().toISOString();
    }
    if (newStatus === 'Escalated') {
      complaint.escalationReason = reason || remarks || "Level-1 SLA breach or departmental escalation logged by officer.";
    }

    // Add Timeline Event
    data.timeline.push({
      id: `TL-${id}-${Date.now()}`,
      complaintId: id,
      status: newStatus,
      title: `Status Updated to "${newStatus}"`,
      description: remarks || `Officer ${officerName} moved status from ${previousStatus} to ${newStatus}.`,
      timestamp: new Date().toISOString(),
      actor: officerName
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  // Add Site Inspection & Investigation Remarks
  addInvestigationLog(id, logData) {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    if (!complaint.investigationLogs) complaint.investigationLogs = [];

    const newLog = {
      id: `INV-${Date.now()}`,
      officerName: logData.officerName || "Er. Sunil Sharma",
      remarks: logData.remarks || "",
      inspectionDetails: logData.inspectionDetails || "",
      evidenceUrls: logData.evidenceUrls || [],
      internalNotes: logData.internalNotes || "",
      actionTaken: logData.actionTaken || "",
      createdAt: new Date().toISOString()
    };

    complaint.investigationLogs.push(newLog);
    complaint.updatedAt = new Date().toISOString();

    // If new evidence photos provided, append to photoUrls
    if (logData.evidenceUrls && logData.evidenceUrls.length) {
      complaint.photoUrls = [...(complaint.photoUrls || []), ...logData.evidenceUrls];
    }

    // If inspection details provided, add public timeline milestone
    if (logData.inspectionDetails || logData.actionTaken) {
      data.timeline.push({
        id: `TL-INV-${id}-${Date.now()}`,
        complaintId: id,
        status: complaint.status,
        title: "Site Inspection & Action Logged by Field Officer",
        description: `${logData.inspectionDetails ? 'Inspection: ' + logData.inspectionDetails + '. ' : ''}${logData.actionTaken ? 'Action: ' + logData.actionTaken : ''}`,
        timestamp: new Date().toISOString(),
        actor: logData.officerName || "Field Officer",
        isInternal: false
      });
    }

    // Internal notes kept distinct and flagged
    if (logData.internalNotes) {
      data.timeline.push({
        id: `TL-INT-${id}-${Date.now()}`,
        complaintId: id,
        status: complaint.status,
        title: "Internal Departmental Note Recorded",
        description: logData.internalNotes,
        timestamp: new Date().toISOString(),
        actor: logData.officerName || "Field Officer",
        isInternal: true
      });
    }

    this.write(data);
    return this.getComplaintById(id);
  }

  // Submit Official Action Taken Report (ATR)
  submitATR(id, atrData) {
    const data = this.read();
    const complaint = data.complaints.find(c => c.id === id);
    if (!complaint) return null;

    const newATR = {
      id: `ATR-${id}`,
      complaintId: id,
      summary: atrData.summary,
      findings: atrData.findings,
      resolutionDescription: atrData.resolutionDescription,
      supportingImages: atrData.supportingImages || [],
      completionDate: atrData.completionDate || new Date().toISOString(),
      officerName: atrData.officerName || "Er. Sunil Sharma",
      officerDesignation: atrData.officerDesignation || "Senior Executive Engineer",
      additionalRemarks: atrData.additionalRemarks || "",
      submittedAt: new Date().toISOString()
    };

    complaint.atr = newATR;
    complaint.status = atrData.isFinalResolution !== false ? 'Resolved' : 'Action Taken';
    complaint.resolvedAt = complaint.status === 'Resolved' ? new Date().toISOString() : null;
    complaint.updatedAt = new Date().toISOString();

    if (atrData.supportingImages && atrData.supportingImages.length) {
      complaint.photoUrls = [...(complaint.photoUrls || []), ...atrData.supportingImages];
    }

    data.timeline.push({
      id: `TL-ATR-${id}-${Date.now()}`,
      complaintId: id,
      status: complaint.status,
      title: "Official Action Taken Report (ATR) Submitted",
      description: `Official ATR submitted by ${newATR.officerName}. Summary: "${newATR.summary}". Resolution: ${newATR.resolutionDescription}`,
      timestamp: new Date().toISOString(),
      actor: newATR.officerName,
      isATR: true,
      atrId: newATR.id
    });

    this.write(data);
    return this.getComplaintById(id);
  }

  // Officer Notification Feed
  getOfficerNotifications(officerName = "Sunil Sharma") {
    const data = this.read();
    const now = new Date();
    const notifications = [];

    const officerComplaints = data.complaints.filter(c => 
      !officerName || (c.assignedOfficer && c.assignedOfficer.toLowerCase().includes(officerName.toLowerCase()))
    );

    officerComplaints.forEach((c, idx) => {
      const deadline = new Date(c.slaDeadline);
      const diffHours = Math.round((deadline.getTime() - now.getTime()) / (1000 * 60 * 60));

      // Escalated alert
      if (c.status === 'Escalated') {
        notifications.push({
          id: `NOTIF-ESC-${c.id}`,
          type: 'escalation',
          priority: 'urgent',
          title: `Level-1 Escalation Alert: ${c.id}`,
          message: `Complaint has breached SLA deadline. Alert sent to Chief Engineer. ${c.escalationReason || ''}`,
          time: "Immediate Action Required",
          complaintId: c.id
        });
      }

      // Reopened alert
      if (c.status === 'Reopened') {
        notifications.push({
          id: `NOTIF-REOPEN-${c.id}`,
          type: 'reopened',
          priority: 'high',
          title: `Grievance Reopened: ${c.id}`,
          message: `Citizen reopened grievance regarding "${c.title}". Priority auto-raised.`,
          time: "Recent Citizen Feedback",
          complaintId: c.id
        });
      }

      // Nearing SLA deadline alert
      if (c.status !== 'Resolved' && diffHours > 0 && diffHours <= 24) {
        notifications.push({
          id: `NOTIF-SLA-${c.id}`,
          type: 'sla_warning',
          priority: 'high',
          title: `SLA Deadline Approaching: ${c.id}`,
          message: `Only ${diffHours} hours remaining before mandatory Right to Services SLA breach.`,
          time: `${diffHours}h left`,
          complaintId: c.id
        });
      }

      // Overdue alert
      if (c.status !== 'Resolved' && diffHours <= 0 && c.status !== 'Escalated') {
        notifications.push({
          id: `NOTIF-OVERDUE-${c.id}`,
          type: 'overdue',
          priority: 'critical',
          title: `Overdue Task: ${c.id}`,
          message: `SLA expired by ${Math.abs(diffHours)} hours. Immediate inspection update needed.`,
          time: `${Math.abs(diffHours)}h overdue`,
          complaintId: c.id
        });
      }
    });

    return notifications;
  }
}

export const dbService = new DatabaseService();
