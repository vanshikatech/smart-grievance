const API_BASE = '/api';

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
