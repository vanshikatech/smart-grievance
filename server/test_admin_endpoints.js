import express from 'express';
import apiRouter from './routes/api.js';
import { dbService } from './services/db.js';

// Setup test express application
const app = express();
app.use(express.json());
app.use('/api', apiRouter);

let server;
const PORT = 5055;

async function runTests() {
  console.log('================================================================');
  console.log('🧪 SMART GRIEVANCE – PHASE 3 END-TO-END BACKEND & API TEST SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  await new Promise((resolve) => {
    server = app.listen(PORT, resolve);
  });

  const baseUrl = `http://localhost:${PORT}/api`;

  try {
    // -------------------------------------------------------------------------
    // TEST 1: GET /api/admin/stats
    // -------------------------------------------------------------------------
    console.log('--- TEST GROUP 1: OVERVIEW STATISTICS & METRICS ---');
    const statsRes = await fetch(`${baseUrl}/admin/stats`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const statsJson = await statsRes.json();
    assert(statsRes.status === 200, 'GET /api/admin/stats returns 200 OK');
    assert(statsJson.success === true, 'Stats response contains success: true');
    assert(typeof statsJson.data.totalComplaints === 'number', 'Contains totalComplaints number');
    assert(typeof statsJson.data.overdueComplaints === 'number', 'Contains overdueComplaints count');
    assert(typeof statsJson.data.slaComplianceRate === 'number', 'Contains SLA compliance percentage');
    assert(Array.isArray(statsJson.data.departmentStats), 'Contains department-wise analytics array');
    assert(Array.isArray(statsJson.data.velocityTrend), 'Contains 7-day velocity trend array');

    // -------------------------------------------------------------------------
    // TEST 2: GET /api/admin/complaints (Search, Filter, Pagination)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 2: COMPLAINT MANAGEMENT & QUERYING ---');
    const compRes = await fetch(`${baseUrl}/admin/complaints?limit=5&page=1`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const compJson = await compRes.json();
    assert(compRes.status === 200, 'GET /api/admin/complaints returns 200 OK');
    assert(Array.isArray(compJson.data.complaints), 'Returns complaints array');
    assert(compJson.data.total > 0, `Total complaints registered: ${compJson.data.total}`);

    // Filter test
    const filterRes = await fetch(`${baseUrl}/admin/complaints?department=DEP-DJB`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const filterJson = await filterRes.json();
    assert(filterRes.status === 200, 'GET /api/admin/complaints with department filter succeeds');
    assert(filterJson.data.complaints.every(c => c.departmentId === 'DEP-DJB'), 'Filtered complaints belong to DEP-DJB');

    // Search test
    const searchRes = await fetch(`${baseUrl}/admin/complaints?search=sewage`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const searchJson = await searchRes.json();
    assert(searchRes.status === 200, 'Search by keyword "sewage" succeeds');
    assert(searchJson.data.complaints.length > 0, `Found ${searchJson.data.complaints.length} search matches for "sewage"`);

    // -------------------------------------------------------------------------
    // TEST 3: PATCH /api/admin/complaints/:id (Priority & SLA Recalculation)
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 3: COMPLAINT MODIFICATION & SLA RECALCULATION ---');
    const targetId = 'GRV-2026-1042';
    const patchRes = await fetch(`${baseUrl}/admin/complaints/${targetId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({
        priority: 'Critical',
        slaDays: 1,
        slaDeadline: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
        notes: 'Priority elevated by Chief Nodal Officer after hazard inspection'
      })
    });
    const patchJson = await patchRes.json();
    assert(patchRes.status === 200, 'PATCH /api/admin/complaints/:id returns 200 OK');
    assert(patchJson.data.priority === 'Critical', 'Complaint priority successfully updated to Critical');

    // -------------------------------------------------------------------------
    // TEST 4: POST /api/admin/complaints/:id/reassign
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 4: COMPLAINT REASSIGNMENT ---');
    const reassignRes = await fetch(`${baseUrl}/admin/complaints/${targetId}/reassign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({
        departmentId: 'DEP-DJB',
        departmentName: 'Delhi Jal Board (Water & Sewage)',
        officerId: 'OFF-DJB-02',
        officerName: 'Er. Sunil Sharma',
        reason: 'Emergency dewatering squad jurisdiction'
      })
    });
    const reassignJson = await reassignRes.json();
    assert(reassignRes.status === 200, 'POST /api/admin/complaints/:id/reassign returns 200 OK');
    assert(reassignJson.data.assignedOfficer === 'Er. Sunil Sharma', 'Officer successfully reassigned to Er. Sunil Sharma');

    // -------------------------------------------------------------------------
    // TEST 5: POST /api/admin/complaints/:id/escalate
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 5: STATUTORY ESCALATION & AUDITING ---');
    const escalateRes = await fetch(`${baseUrl}/admin/complaints/GRV-2026-1038/escalate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({
        level: 'Level 2',
        targetAuthority: 'District Magistrate & Deputy Municipal Commissioner',
        reason: 'SLA breached by 48 hours without site repair report.'
      })
    });
    const escalateJson = await escalateRes.json();
    assert(escalateRes.status === 200, 'POST /api/admin/complaints/:id/escalate returns 200 OK');
    assert(escalateJson.data.status === 'Escalated', 'Complaint status set to Escalated');
    assert(escalateJson.data.escalationLevel === 'Level 2', 'Escalation tier correctly set to Level 2');

    // -------------------------------------------------------------------------
    // TEST 6: POST /api/admin/complaints/:id/reject with Validation
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 6: FORMAL REJECTION & VALIDATION ---');
    // Test validation failure
    const invalidRejectRes = await fetch(`${baseUrl}/admin/complaints/${targetId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({ reason: 'short' })
    });
    assert(invalidRejectRes.status === 400, 'Reject fails with 400 when reason is under 10 chars');

    // -------------------------------------------------------------------------
    // TEST 7: POST /api/admin/escalations/scan-overdue
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 7: AUTOMATED OVERDUE SLA SCANNER ---');
    const scanRes = await fetch(`${baseUrl}/admin/escalations/scan-overdue`, {
      method: 'POST',
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const scanJson = await scanRes.json();
    assert(scanRes.status === 200, 'POST /api/admin/escalations/scan-overdue returns 200 OK');
    assert(typeof scanJson.data.totalOverdue === 'number', `Scan found ${scanJson.data.totalOverdue} overdue complaints`);

    // -------------------------------------------------------------------------
    // TEST 8: GET /api/admin/escalations
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 8: ESCALATION LOGS & AUDIT ---');
    const escLogRes = await fetch(`${baseUrl}/admin/escalations`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const escLogJson = await escLogRes.json();
    assert(escLogRes.status === 200, 'GET /api/admin/escalations returns 200 OK');
    assert(Array.isArray(escLogJson.data), 'Returns escalations list');
    assert(escLogJson.data.length > 0, `Audit log contains ${escLogJson.data.length} escalation records`);

    // -------------------------------------------------------------------------
    // TEST 9 & 10: GET /api/admin/officers & POST /api/admin/officers
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 9: OFFICER MANAGEMENT & CRUD ---');
    const officersRes = await fetch(`${baseUrl}/admin/officers`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const officersJson = await officersRes.json();
    assert(officersRes.status === 200, 'GET /api/admin/officers returns 200 OK');
    assert(officersJson.data.length >= 10, `Loaded ${officersJson.data.length} officer profiles`);

    // Create New Officer
    const newOfficerRes = await fetch(`${baseUrl}/admin/officers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({
        name: 'Er. Test Kumar',
        email: 'test.kumar@delhi.gov.in',
        phone: '+91 99999 88888',
        designation: 'Assistant Engineer (Test Squad)',
        departmentId: 'DEP-PWD'
      })
    });
    const newOfficerJson = await newOfficerRes.json();
    assert(newOfficerRes.status === 201, 'POST /api/admin/officers creates officer with 201 Created');
    const testOfficerId = newOfficerJson.data.id;

    // -------------------------------------------------------------------------
    // TEST 11: GET /api/admin/officers/:id
    // -------------------------------------------------------------------------
    const singleOfficerRes = await fetch(`${baseUrl}/admin/officers/${testOfficerId}`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    assert(singleOfficerRes.status === 200, `GET /api/admin/officers/${testOfficerId} returns profile`);

    // -------------------------------------------------------------------------
    // TEST 12: PATCH /api/admin/officers/:id
    // -------------------------------------------------------------------------
    const updateOfficerRes = await fetch(`${baseUrl}/admin/officers/${testOfficerId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({ designation: 'Senior Executive Engineer (Promoted)' })
    });
    const updateOfficerJson = await updateOfficerRes.json();
    assert(updateOfficerJson.data.designation.includes('Senior Executive'), 'Officer designation updated');

    // -------------------------------------------------------------------------
    // TEST 13: PATCH /api/admin/officers/:id/toggle-status
    // -------------------------------------------------------------------------
    const toggleRes = await fetch(`${baseUrl}/admin/officers/${testOfficerId}/toggle-status`, {
      method: 'PATCH',
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const toggleJson = await toggleRes.json();
    assert(toggleJson.data.status === 'Inactive', 'Officer status toggled from Active to Inactive');

    // -------------------------------------------------------------------------
    // TEST 14: GET /api/admin/departments
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 10: DEPARTMENT MANAGEMENT & PERFORMANCE ---');
    const deptsRes = await fetch(`${baseUrl}/admin/departments`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const deptsJson = await deptsRes.json();
    assert(deptsRes.status === 200, 'GET /api/admin/departments returns 200 OK');
    assert(deptsJson.data.length >= 6, `Loaded ${deptsJson.data.length} municipal departments`);
    assert(typeof deptsJson.data[0].resolutionRate === 'number', 'Contains computed resolution rate');

    // -------------------------------------------------------------------------
    // TEST 15: POST /api/admin/departments
    // -------------------------------------------------------------------------
    const newDeptRes = await fetch(`${baseUrl}/admin/departments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({
        name: 'Department of Urban Greenery & Forestry',
        code: 'DUGF',
        nodalOfficer: 'Dr. Anita Desai, Director of Horticulture',
        contact: 'horticulture-grievance@delhi.gov.in',
        slaStandardDays: 4
      })
    });
    const newDeptJson = await newDeptRes.json();
    assert(newDeptRes.status === 201, 'POST /api/admin/departments creates department with 201 Created');
    const testDeptId = newDeptJson.data.id;

    // -------------------------------------------------------------------------
    // TEST 16: PATCH /api/admin/departments/:id
    // -------------------------------------------------------------------------
    const updateDeptRes = await fetch(`${baseUrl}/admin/departments/${testDeptId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-role': 'nodal_officer' },
      body: JSON.stringify({ slaStandardDays: 5 })
    });
    const updateDeptJson = await updateDeptRes.json();
    assert(updateDeptJson.data.slaStandardDays === 5, 'Department SLA standard days updated');

    // -------------------------------------------------------------------------
    // TEST 17: GET /api/admin/citizens
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 11: CITIZEN REGISTRY ---');
    const citizensRes = await fetch(`${baseUrl}/admin/citizens`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const citizensJson = await citizensRes.json();
    assert(citizensRes.status === 200, 'GET /api/admin/citizens returns 200 OK');
    assert(citizensJson.data.length >= 6, `Loaded ${citizensJson.data.length} verified citizens`);

    // -------------------------------------------------------------------------
    // TEST 18: GET /api/admin/reports
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 12: STATUTORY REPORTS & ANALYTICS ---');
    const reportsRes = await fetch(`${baseUrl}/admin/reports?period=monthly`, {
      headers: { 'x-user-role': 'nodal_officer' }
    });
    const reportsJson = await reportsRes.json();
    assert(reportsRes.status === 200, 'GET /api/admin/reports returns 200 OK');
    assert(reportsJson.data.summary !== undefined, 'Reports data contains summary');
    assert(Array.isArray(reportsJson.data.categoryAnalytics), 'Contains category analytics array');
    assert(Array.isArray(reportsJson.data.departmentReports), 'Contains department resolution reports');
    assert(Array.isArray(reportsJson.data.officerReports), 'Contains officer league table');

    // -------------------------------------------------------------------------
    // REGRESSION TEST: Cross-Portal Synchronization
    // -------------------------------------------------------------------------
    console.log('\n--- TEST GROUP 13: REGRESSION & CROSS-PORTAL SYNC ---');
    const citizenCompRes = await fetch(`${baseUrl}/complaints/${targetId}`);
    const citizenCompJson = await citizenCompRes.json();
    assert(citizenCompJson.data.assignedOfficer === 'Er. Sunil Sharma', 'Admin reassignment immediately visible in Citizen query');
    assert(citizenCompJson.data.priority === 'Critical', 'Admin priority change immediately visible in Citizen query');

    console.log('\n================================================================');
    console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================');

  } catch (err) {
    console.error('Fatal test error:', err);
  } finally {
    server.close();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
