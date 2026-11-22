import express from 'express';
import { dbService } from '../services/db.js';
import { aiService } from '../services/aiService.js';

const router = express.Router();

// =========================================================================
// PHASE 1: CITIZEN ROUTES (PRESERVED)
// =========================================================================

// 1. Dynamic Citizen Statistics
router.get('/stats/citizen', (req, res) => {
  try {
    const stats = dbService.getStats(req.query.citizenId || 'CIT-88219');
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. Complaints List & Filters (Citizen)
router.get('/complaints', (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      category: req.query.category,
      department: req.query.department,
      search: req.query.search,
      sortBy: req.query.sortBy
    };
    const complaints = dbService.getComplaints(filters);
    res.json({ success: true, data: complaints, total: complaints.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. Single Complaint with Timeline
router.get('/complaints/:id', (req, res) => {
  try {
    const complaint = dbService.getComplaintById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, error: 'Complaint record not found' });
    }
    res.json({ success: true, data: complaint });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. Create New Complaint
router.post('/complaints', (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        error: 'Title, description, and category are mandatory required fields.'
      });
    }

    const created = dbService.createComplaint(req.body);
    res.status(201).json({
      success: true,
      message: 'Complaint registered successfully with official reference ID.',
      data: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. Departments (General)
router.get('/departments', (req, res) => {
  try {
    const departments = dbService.getDepartments();
    res.json({ success: true, data: departments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. Community Issues
router.get('/community-issues', (req, res) => {
  try {
    const issues = dbService.getCommunityIssues();
    res.json({ success: true, data: issues });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Support Community Issue
router.post('/community-issues/:id/support', (req, res) => {
  try {
    const citizenId = req.body.citizenId || 'CIT-88219';
    const result = dbService.supportCommunityIssue(req.params.id, citizenId);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Community issue not found' });
    }
    res.json({
      success: true,
      message: result.supported ? 'Supported! Your voice has been added.' : 'Support withdrawn.',
      data: result.issue,
      supported: result.supported
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. Follow Community Issue
router.post('/community-issues/:id/follow', (req, res) => {
  try {
    const citizenId = req.body.citizenId || 'CIT-88219';
    const result = dbService.followCommunityIssue(req.params.id, citizenId);
    if (!result) {
      return res.status(404).json({ success: false, error: 'Community issue not found' });
    }
    res.json({
      success: true,
      message: result.following ? 'You will now receive milestone alerts for this issue.' : 'Unfollowed issue.',
      data: result.issue,
      following: result.following
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 9. Emergency Reports
router.post('/emergency-reports', (req, res) => {
  try {
    const { category, description } = req.body;
    if (!category || !description) {
      return res.status(400).json({
        success: false,
        error: 'Emergency category and description are mandatory.'
      });
    }

    const report = dbService.createEmergencyReport(req.body);
    res.status(201).json({
      success: true,
      message: 'Emergency Civic Alert logged. High-priority dispatch beacon triggered.',
      data: report
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/emergency-reports', (req, res) => {
  try {
    const reports = dbService.getEmergencyReports(req.query.citizenId || 'CIT-88219');
    res.json({ success: true, data: reports });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 10. AI Completeness & Triage Analysis
router.post('/ai/analyze', async (req, res) => {
  try {
    const { title, description } = req.body;
    const analysis = await aiService.analyzeComplaint(title, description);
    res.json({ success: true, data: analysis });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 11. AI Description Enhancement
router.post('/ai/enhance', (req, res) => {
  try {
    const { rawText, category, department } = req.body;
    const enhanced = aiService.enhanceDescription(rawText, category, department);
    res.json({ success: true, data: { enhancedText: enhanced } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 12. AI Conversational Assistant
router.post('/ai/chat', (req, res) => {
  try {
    const { message, language, history } = req.body;
    const response = aiService.chatResponse(message, language, history);
    res.json({
      success: true,
      data: {
        ...response,
        model: aiService.hasExternalKey ? 'Cloud Neural LLM (Online)' : 'Smart Grievance Embedded Civic Knowledge Engine v1.0'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =============================================================================
// PHASE 2: OFFICER DASHBOARD APIS
// =============================================================================

// 13. List Registered Department Officers
router.get('/officers', (req, res) => {
  try {
    const officers = dbService.getOfficers();
    res.json({ success: true, data: officers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 14. Officer Dashboard Performance & SLA Statistics
router.get('/officer/stats', (req, res) => {
  try {
    const officerName = req.query.officerName || 'Sunil Sharma';
    const departmentId = req.query.departmentId || 'DEP-DJB';
    const stats = dbService.getOfficerStats(officerName, departmentId);
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 15. Officer Assigned Complaints List with Filters & Pagination
router.get('/officer/complaints', (req, res) => {
  try {
    const officerName = req.query.officerName || 'Sunil Sharma';
    const filters = {
      status: req.query.status,
      category: req.query.category,
      priority: req.query.priority,
      departmentId: req.query.departmentId,
      search: req.query.search,
      sortBy: req.query.sortBy || 'deadline',
      page: req.query.page || 1,
      limit: req.query.limit || 10
    };
    const result = dbService.getOfficerComplaints(officerName, filters);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 16. Officer Notifications Feed
router.get('/officer/notifications', (req, res) => {
  try {
    const officerName = req.query.officerName || 'Sunil Sharma';
    const notifications = dbService.getOfficerNotifications(officerName);
    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 17. Update Complaint Status (State Machine Validation)
router.patch('/complaints/:id/status', (req, res) => {
  try {
    const { status, officerName, remarks, reason } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required.' });
    }

    const updated = dbService.updateComplaintStatus(
      req.params.id,
      status,
      officerName || 'Er. Sunil Sharma',
      remarks,
      reason
    );

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint record not found.' });
    }

    res.json({
      success: true,
      message: `Complaint ${req.params.id} updated to status "${status}".`,
      data: updated
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 18. Add Site Inspection & Investigation Remarks
router.post('/complaints/:id/investigate', (req, res) => {
  try {
    const { officerName, remarks, inspectionDetails, evidenceUrls, internalNotes, actionTaken } = req.body;

    const updated = dbService.addInvestigationLog(req.params.id, {
      officerName,
      remarks,
      inspectionDetails,
      evidenceUrls,
      internalNotes,
      actionTaken
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint record not found.' });
    }

    res.json({
      success: true,
      message: 'Investigation record and site inspection logged successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 19. Submit Official Action Taken Report (ATR)
router.post('/complaints/:id/atr', (req, res) => {
  try {
    const {
      summary,
      findings,
      resolutionDescription,
      supportingImages,
      completionDate,
      officerName,
      officerDesignation,
      additionalRemarks,
      isFinalResolution
    } = req.body;

    if (!summary || !findings || !resolutionDescription) {
      return res.status(400).json({
        success: false,
        error: 'ATR summary, findings, and resolution description are mandatory required fields.'
      });
    }

    const updated = dbService.submitATR(req.params.id, {
      summary,
      findings,
      resolutionDescription,
      supportingImages,
      completionDate,
      officerName,
      officerDesignation,
      additionalRemarks,
      isFinalResolution
    });

    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint record not found.' });
    }

    res.json({
      success: true,
      message: 'Official Action Taken Report (ATR) recorded. Complaint marked as resolved.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =========================================================================
// PHASE 3: ADMIN / NODAL OFFICER API ROUTES
// =========================================================================

// 20. Admin Dashboard Overview Statistics (KPIs, Charts, Trends)
router.get('/admin/stats', (req, res) => {
  try {
    const stats = dbService.getAdminStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 21. Admin Complaint Management (Full listing, search, filters, pagination)
router.get('/admin/complaints', (req, res) => {
  try {
    const result = dbService.getAdminComplaints(req.query);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 22. Update Complaint (Priority, Status, Deadline, Ward, etc.)
router.patch('/admin/complaints/:id', (req, res) => {
  try {
    const actor = req.body.actor || 'Nodal Officer';
    const updated = dbService.updateComplaintAdmin(req.params.id, req.body, actor);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }
    res.json({
      success: true,
      message: 'Complaint record updated successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 23. Reassign Complaint to Department and/or Officer
router.post('/admin/complaints/:id/reassign', (req, res) => {
  try {
    const { departmentId, departmentName, officerId, officerName, reason, actor } = req.body;
    if (!officerName) {
      return res.status(400).json({ success: false, error: 'Target officer name is required for reassignment.' });
    }
    const updated = dbService.reassignComplaint(
      req.params.id,
      { departmentId, departmentName, officerId, officerName, reason },
      actor || 'Nodal Officer'
    );
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }
    res.json({
      success: true,
      message: `Complaint successfully reassigned to ${officerName}.`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 24. Reject Complaint with Mandatory Justification
router.post('/admin/complaints/:id/reject', (req, res) => {
  try {
    const { reason, actor } = req.body;
    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'A detailed official rejection justification (minimum 10 characters) is required.'
      });
    }
    const updated = dbService.rejectComplaint(req.params.id, { reason }, actor || 'Nodal Officer');
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }
    res.json({
      success: true,
      message: 'Complaint formally rejected.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 25. Escalate Complaint to Higher Authority
router.post('/admin/complaints/:id/escalate', (req, res) => {
  try {
    const { level, reason, targetAuthority, actor } = req.body;
    if (!reason) {
      return res.status(400).json({ success: false, error: 'Escalation reason is required.' });
    }
    const updated = dbService.escalateComplaint(
      req.params.id,
      { level, reason, targetAuthority },
      actor || 'Nodal Officer'
    );
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Complaint not found' });
    }
    res.json({
      success: true,
      message: `Complaint escalated to ${level || 'Level 1'}. Notification dispatched to higher authority.`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 26. Scan & Auto-Flag Overdue Complaints
router.post('/admin/escalations/scan-overdue', (req, res) => {
  try {
    const result = dbService.scanAndFlagOverdue();
    res.json({
      success: true,
      message: `Overdue scan complete. ${result.flaggedCount} newly overdue complaint(s) flagged. Total overdue: ${result.totalOverdue}.`,
      data: result
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 27. Escalation Records & History
router.get('/admin/escalations', (req, res) => {
  try {
    const escalations = dbService.getEscalations(req.query);
    res.json({ success: true, data: escalations });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 28. Officer Management: List Officers with Workload & Performance
router.get('/admin/officers', (req, res) => {
  try {
    const officers = dbService.getOfficers(req.query);
    res.json({ success: true, data: officers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 29. Get Single Officer Profile & Assigned Complaints
router.get('/admin/officers/:id', (req, res) => {
  try {
    const officer = dbService.getOfficerById(req.params.id);
    if (!officer) {
      return res.status(404).json({ success: false, error: 'Officer not found' });
    }
    res.json({ success: true, data: officer });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 30. Add New Officer
router.post('/admin/officers', (req, res) => {
  try {
    const { name, email, phone, designation, departmentId } = req.body;
    if (!name || !email || !phone || !designation || !departmentId) {
      return res.status(400).json({
        success: false,
        error: 'Name, email, phone, designation, and department are mandatory.'
      });
    }
    const created = dbService.createOfficer(req.body);
    res.status(201).json({
      success: true,
      message: 'New officer profile registered successfully.',
      data: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 31. Update Officer Profile
router.patch('/admin/officers/:id', (req, res) => {
  try {
    const updated = dbService.updateOfficer(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Officer not found' });
    }
    res.json({
      success: true,
      message: 'Officer profile updated successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 32. Activate / Deactivate Officer Account
router.patch('/admin/officers/:id/toggle-status', (req, res) => {
  try {
    const updated = dbService.toggleOfficerStatus(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Officer not found' });
    }
    res.json({
      success: true,
      message: `Officer account status toggled to ${updated.status}.`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 33. Department Management: List Departments with Performance
router.get('/admin/departments', (req, res) => {
  try {
    const departments = dbService.getDepartmentsDetailed();
    res.json({ success: true, data: departments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 34. Create New Department
router.post('/admin/departments', (req, res) => {
  try {
    const { name, code, nodalOfficer, contact } = req.body;
    if (!name || !code || !nodalOfficer || !contact) {
      return res.status(400).json({
        success: false,
        error: 'Department name, code, nodal officer, and contact email are required.'
      });
    }
    const created = dbService.createDepartment(req.body);
    res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      data: created
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 35. Update Department / Assign Nodal Officer
router.patch('/admin/departments/:id', (req, res) => {
  try {
    const updated = dbService.updateDepartment(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Department not found' });
    }
    res.json({
      success: true,
      message: 'Department details updated successfully.',
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 36. List Registered Citizens
router.get('/admin/citizens', (req, res) => {
  try {
    const citizens = dbService.getCitizens(req.query);
    res.json({ success: true, data: citizens });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 37. Reports and Analytics (Daily/Weekly/Monthly)
router.get('/admin/reports', (req, res) => {
  try {
    const reports = dbService.getReports(req.query);
    res.json({ success: true, data: reports });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
