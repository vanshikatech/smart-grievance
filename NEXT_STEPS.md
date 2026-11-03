# Smart Grievance – Next Steps

### Current Step: Architecture Alignment & Approval
1. Present the detailed inspection of the current workspace and the updated Supabase-centric architecture to the user.
2. Await user feedback and explicit approval before modifying or writing implementation code.

### Tasks Upon Approval:
1. **Frontend Dependencies**:
   - Install `@supabase/supabase-js`, `react-router-dom`, and `axios` in `client/package.json`.
2. **Supabase Client & Config**:
   - Create `client/src/services/supabaseClient.js` configuring Supabase connection with `.env` variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
   - Provide an offline/demo resilient adapter that allows instant testing if the user has not yet plugged in their Supabase credentials.
3. **Database Schema & Migration**:
   - Provide `supabase/schema.sql` containing all table definitions (`complaints`, `complaint_timeline`, `community_issues`, `community_supports`, `emergency_reports`, `departments`), RLS policies, indexes, and initial realistic seed data.
4. **React Router Setup**:
   - Configure React Router in `client/src/App.jsx` with routes for:
     - `/` and `/overview`: Module 1 (Complaints & Stat Cards)
     - `/register`: Module 2A (Smart Complaint Registration)
     - `/community`: Module 2B (Join Community Issue)
     - `/emergency`: Module 2C (Report Emergency Civic Issue)
     - `/ai-assistant`: Module 2D (Ask AI Assistant)
     - `/complaint/:id`: Dedicated complaint details and timeline view
5. **Phase 1 Citizen Modules Implementation**:
   - Build Module 1 (Overview & Complaints Table + Receipt).
   - Build Module 2A (Smart Registration Wizard + AI Completeness Assistant).
   - Build Module 2B (Community Issue Hub + Interactive Map + Realtime Support).
   - Build Module 2C (High-hazard Emergency Reporting + 112 Guidance).
   - Build Module 2D (Bilingual Citizen AI Assistant).
6. **Testing & Verification**:
   - Test all routes, forms, validations, voice input, AI completeness scoring, and receipt generation.
