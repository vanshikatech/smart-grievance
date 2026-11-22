const API_BASE = '/api';

// =========================================================================
// PHASE 1: CITIZEN SERVICE METHODS (PRESERVED)
// =========================================================================

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/stats/citizen`);
  if (!res.ok) throw new Error('Failed to load dashboard statistics');
  const json = await res.json();
  return json.data;
}

export async function fetchComplaints(params = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.department && params.department !== 'All') query.set('department', params.department);
  if (params.search) query.set('search', params.search);
  if (params.sortBy) query.set('sortBy', params.sortBy);

  const res = await fetch(`${API_BASE}/complaints?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch complaint records');
  const json = await res.json();
  return json.data;
}

export async function fetchComplaintById(id) {
  const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('Complaint not found');
  const json = await res.json();
  return json.data;
}

export async function submitComplaint(payload) {
  const res = await fetch(`${API_BASE}/complaints`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit complaint');
  }
  return await res.json();
}

export async function fetchDepartments() {
  const res = await fetch(`${API_BASE}/departments`);
  if (!res.ok) throw new Error('Failed to fetch departments');
  const json = await res.json();
  return json.data;
}

export async function fetchCommunityIssues() {
  const res = await fetch(`${API_BASE}/community-issues`);
  if (!res.ok) throw new Error('Failed to fetch community issues');
  const json = await res.json();
  return json.data;
}

export async function toggleSupportIssue(issueId) {
  const res = await fetch(`${API_BASE}/community-issues/${encodeURIComponent(issueId)}/support`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ citizenId: 'CIT-88219' }),
  });
  if (!res.ok) throw new Error('Failed to update support status');
  return await res.json();
}

export async function toggleFollowIssue(issueId) {
  const res = await fetch(`${API_BASE}/community-issues/${encodeURIComponent(issueId)}/follow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ citizenId: 'CIT-88219' }),
  });
  if (!res.ok) throw new Error('Failed to update follow status');
  return await res.json();
}

export async function submitEmergencyReport(payload) {
  const res = await fetch(`${API_BASE}/emergency-reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit emergency alert');
  }
  return await res.json();
}

export async function fetchEmergencyReports() {
  const res = await fetch(`${API_BASE}/emergency-reports`);
  if (!res.ok) throw new Error('Failed to fetch emergency reports');
  const json = await res.json();
  return json.data;
}

export async function analyzeComplaintWithAI(title, description) {
  const res = await fetch(`${API_BASE}/ai/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, description }),
  });
  if (!res.ok) throw new Error('AI analysis service unavailable');
  const json = await res.json();
  return json.data;
}

export async function enhanceDescriptionWithAI(rawText, category, department) {
  const res = await fetch(`${API_BASE}/ai/enhance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rawText, category, department }),
  });
  if (!res.ok) throw new Error('AI enhancement service unavailable');
  const json = await res.json();
  return json.data.enhancedText;
}

export async function sendChatMessageToAI(message, language, history) {
  const res = await fetch(`${API_BASE}/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language, history }),
  });
  if (!res.ok) throw new Error('AI chat service error');
  const json = await res.json();
  return json.data;
}

// =============================================================================
// PHASE 2: OFFICER DASHBOARD SERVICE FUNCTIONS
// =============================================================================

export async function fetchOfficers() {
  const res = await fetch(`${API_BASE}/officers`);
  if (!res.ok) throw new Error('Failed to fetch officers list');
  const json = await res.json();
  return json.data;
}

export async function fetchOfficerStats(officerName = 'Sunil Sharma', departmentId = 'DEP-DJB') {
  const query = new URLSearchParams({ officerName, departmentId });
  const res = await fetch(`${API_BASE}/officer/stats?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to load officer statistics');
  const json = await res.json();
  return json.data;
}

export async function fetchOfficerComplaints(params = {}) {
  const query = new URLSearchParams();
  if (params.officerName) query.set('officerName', params.officerName);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.priority && params.priority !== 'All') query.set('priority', params.priority);
  if (params.departmentId && params.departmentId !== 'All') query.set('departmentId', params.departmentId);
  if (params.search) query.set('search', params.search);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.page) query.set('page', params.page);
  if (params.limit) query.set('limit', params.limit);

  const res = await fetch(`${API_BASE}/officer/complaints?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch officer assigned complaints');
  const json = await res.json();
  return json.data;
}

export async function fetchOfficerNotifications(officerName = 'Sunil Sharma') {
  const query = new URLSearchParams({ officerName });
  const res = await fetch(`${API_BASE}/officer/notifications?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch officer notifications');
  const json = await res.json();
  return json.data;
}

export async function updateComplaintStatus(id, payload) {
  const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update complaint status');
  }
  return await res.json();
}

export async function submitInvestigationLog(id, payload) {
  const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}/investigate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit investigation log');
  }
  return await res.json();
}

export async function submitActionTakenReport(id, payload) {
  const res = await fetch(`${API_BASE}/complaints/${encodeURIComponent(id)}/atr`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to submit Action Taken Report');
  }
  return await res.json();
}

// =========================================================================
// PHASE 3: ADMIN & NODAL OFFICER SERVICE METHODS
// =========================================================================

/**
 * 1. Admin Dashboard Overview Statistics
 */
export async function fetchAdminStats() {
  const res = await fetch(`${API_BASE}/admin/stats`);
  if (!res.ok) throw new Error('Failed to fetch admin overview statistics');
  const json = await res.json();
  return json.data;
}

/**
 * 2. Admin Complaint Management (Full listing, search, filters, pagination)
 */
export async function fetchAdminComplaints(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);
  if (params.department && params.department !== 'All') query.set('department', params.department);
  if (params.priority && params.priority !== 'All') query.set('priority', params.priority);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.startDate) query.set('startDate', params.startDate);
  if (params.endDate) query.set('endDate', params.endDate);
  if (params.officerId && params.officerId !== 'All') query.set('officerId', params.officerId);
  if (params.sortBy) query.set('sortBy', params.sortBy);
  if (params.page) query.set('page', params.page);
  if (params.limit) query.set('limit', params.limit);

  const res = await fetch(`${API_BASE}/admin/complaints?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch admin complaint records');
  const json = await res.json();
  return json.data;
}

/**
 * Update complaint priority, status, deadline, or details
 */
export async function updateComplaintAdmin(id, payload) {
  const res = await fetch(`${API_BASE}/admin/complaints/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update complaint');
  }
  return await res.json();
}

/**
 * Assign / Reassign complaint to department and officer
 */
export async function reassignComplaintAdmin(id, payload) {
  const res = await fetch(`${API_BASE}/admin/complaints/${encodeURIComponent(id)}/reassign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to reassign complaint');
  }
  return await res.json();
}

/**
 * Reject complaint with official explanation
 */
export async function rejectComplaintAdmin(id, payload) {
  const res = await fetch(`${API_BASE}/admin/complaints/${encodeURIComponent(id)}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to reject complaint');
  }
  return await res.json();
}

/**
 * Escalate complaint to higher authority
 */
export async function escalateComplaintAdmin(id, payload) {
  const res = await fetch(`${API_BASE}/admin/complaints/${encodeURIComponent(id)}/escalate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to escalate complaint');
  }
  return await res.json();
}

/**
 * Trigger automated scan to flag overdue complaints
 */
export async function scanOverdueComplaints() {
  const res = await fetch(`${API_BASE}/admin/escalations/scan-overdue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to run overdue SLA scan');
  return await res.json();
}

/**
 * 3. Escalations History
 */
export async function fetchEscalations(params = {}) {
  const query = new URLSearchParams();
  if (params.departmentId && params.departmentId !== 'All') query.set('departmentId', params.departmentId);
  if (params.level && params.level !== 'All') query.set('level', params.level);

  const res = await fetch(`${API_BASE}/admin/escalations?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch escalations');
  const json = await res.json();
  return json.data;
}

/**
 * 4. Officer Management (Admin)
 */
export async function fetchOfficersAdmin(params = {}) {
  const query = new URLSearchParams();
  if (params.departmentId && params.departmentId !== 'All') query.set('departmentId', params.departmentId);
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.search) query.set('search', params.search);

  const res = await fetch(`${API_BASE}/admin/officers?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch officer roster');
  const json = await res.json();
  return json.data;
}

export async function fetchOfficerById(id) {
  const res = await fetch(`${API_BASE}/admin/officers/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('Failed to fetch officer profile');
  const json = await res.json();
  return json.data;
}

export async function createOfficer(payload) {
  const res = await fetch(`${API_BASE}/admin/officers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to register officer');
  }
  return await res.json();
}

export async function updateOfficer(id, payload) {
  const res = await fetch(`${API_BASE}/admin/officers/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update officer profile');
  }
  return await res.json();
}

export async function toggleOfficerStatus(id) {
  const res = await fetch(`${API_BASE}/admin/officers/${encodeURIComponent(id)}/toggle-status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to update officer status');
  return await res.json();
}

/**
 * 5. Department Management
 */
export async function fetchDepartmentsAdmin() {
  const res = await fetch(`${API_BASE}/admin/departments`);
  if (!res.ok) throw new Error('Failed to fetch departments');
  const json = await res.json();
  return json.data;
}

export async function createDepartment(payload) {
  const res = await fetch(`${API_BASE}/admin/departments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to create department');
  }
  return await res.json();
}

export async function updateDepartment(id, payload) {
  const res = await fetch(`${API_BASE}/admin/departments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update department');
  }
  return await res.json();
}

/**
 * 6. Citizen Management
 */
export async function fetchCitizens(params = {}) {
  const query = new URLSearchParams();
  if (params.search) query.set('search', params.search);

  const res = await fetch(`${API_BASE}/admin/citizens?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch citizen registry');
  const json = await res.json();
  return json.data;
}

/**
 * 7. Reports and Analytics
 */
export async function fetchAdminReports(params = {}) {
  const query = new URLSearchParams();
  if (params.period) query.set('period', params.period);
  if (params.departmentId && params.departmentId !== 'All') query.set('departmentId', params.departmentId);

  const res = await fetch(`${API_BASE}/admin/reports?${query.toString()}`);
  if (!res.ok) throw new Error('Failed to generate analytical reports');
  const json = await res.json();
  return json.data;
}
