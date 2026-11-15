-- =============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE POSTGRESQL SCHEMA (PHASE 1)
-- =============================================================================
-- Description: Core Relational Database Schema, Row-Level-Security (RLS),
--              SLA Auto-Escalation Triggers, and Initial Civic Seed Data.
-- Target BaaS: Supabase (PostgreSQL 15+)
-- Explicitly excludes: MongoDB / Mongoose
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 1. DEPARTMENTS & OFFICERS
-- =============================================================================
CREATE TABLE IF NOT EXISTS departments (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    nodal_officer TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    sla_standard_days INTEGER NOT NULL DEFAULT 3,
    categories JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS officers (
    id TEXT PRIMARY KEY, -- Format: OFF-DJB-01
    name TEXT NOT NULL,
    designation TEXT NOT NULL,
    department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
    department_name TEXT NOT NULL,
    ward TEXT NOT NULL DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    email TEXT NOT NULL,
    phone TEXT,
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 2. COMPLAINTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS complaints (
    id TEXT PRIMARY KEY, -- Format: GRV-2026-XXXX
    citizen_id TEXT NOT NULL DEFAULT 'CIT-88219',
    citizen_name TEXT NOT NULL,
    citizen_phone TEXT NOT NULL,
    citizen_email TEXT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    subcategory TEXT DEFAULT 'General',
    department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
    department_name TEXT NOT NULL,
    assigned_officer TEXT DEFAULT 'Pending Department Assignment',
    priority TEXT NOT NULL CHECK (priority IN ('Critical', 'High', 'Medium', 'Low')),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN (
        'Pending',
        'In Progress',
        'Resolved',
        'Reopened',
        'Escalated',
        'Awaiting Verification'
    )),
    state TEXT DEFAULT 'Delhi',
    district TEXT DEFAULT 'South Delhi',
    city TEXT DEFAULT 'New Delhi',
    ward TEXT NOT NULL DEFAULT 'Ward 42 - Greater Kailash / Kalkaji',
    latitude NUMERIC(10, 7) DEFAULT 28.5355,
    longitude NUMERIC(10, 7) DEFAULT 77.2410,
    landmark TEXT,
    address TEXT NOT NULL,
    photo_urls JSONB DEFAULT '[]'::jsonb,
    video_url TEXT,
    language TEXT DEFAULT 'en' CHECK (language IN ('en', 'hi')),
    sla_days INTEGER NOT NULL DEFAULT 3,
    sla_deadline TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ,
    feedback TEXT,
    escalation_reason TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_complaints_citizen ON complaints(citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
CREATE INDEX IF NOT EXISTS idx_complaints_department ON complaints(department_id);
CREATE INDEX IF NOT EXISTS idx_complaints_created ON complaints(created_at DESC);

-- =============================================================================
-- 3. COMPLAINT TIMELINE & ACTION TAKEN REPORTS (ATR)
-- =============================================================================
CREATE TABLE IF NOT EXISTS complaint_timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    complaint_id TEXT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    actor TEXT NOT NULL DEFAULT 'Citizen',
    is_internal BOOLEAN DEFAULT FALSE, -- Internal notes hidden from citizen
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_complaint ON complaint_timeline(complaint_id);

CREATE TABLE IF NOT EXISTS action_taken_reports (
    id TEXT PRIMARY KEY, -- Format: ATR-GRV-2026-XXXX
    complaint_id TEXT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    officer_id TEXT REFERENCES officers(id) ON DELETE SET NULL,
    officer_name TEXT NOT NULL,
    officer_designation TEXT NOT NULL,
    summary TEXT NOT NULL,
    findings TEXT NOT NULL,
    resolution_description TEXT NOT NULL,
    supporting_images JSONB DEFAULT '[]'::jsonb,
    completion_date TIMESTAMPTZ DEFAULT NOW(),
    additional_remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_atr_complaint ON action_taken_reports(complaint_id);

-- =============================================================================
-- 4. COMMUNITY ISSUES (NEIGHBORHOOD CLUSTERS)
-- =============================================================================
CREATE TABLE IF NOT EXISTS community_issues (
    id TEXT PRIMARY KEY, -- Format: COMM-2026-XXX
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    department_name TEXT NOT NULL,
    latitude NUMERIC(10, 7) DEFAULT 28.5365,
    longitude NUMERIC(10, 7) DEFAULT 77.2415,
    address TEXT NOT NULL,
    affected_count INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'Investigating',
    progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    recurring_alert BOOLEAN DEFAULT FALSE,
    last_update TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Community Issue Supports ("I am also affected")
CREATE TABLE IF NOT EXISTS community_supports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_issue_id TEXT NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
    citizen_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_issue_id, citizen_id)
);

-- Community Issue Follows (Milestone alerts)
CREATE TABLE IF NOT EXISTS community_follows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    community_issue_id TEXT NOT NULL REFERENCES community_issues(id) ON DELETE CASCADE,
    citizen_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(community_issue_id, citizen_id)
);

-- =============================================================================
-- 5. EMERGENCY REPORTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS emergency_reports (
    id TEXT PRIMARY KEY, -- Format: EMG-2026-XXX
    citizen_id TEXT NOT NULL DEFAULT 'CIT-88219',
    citizen_name TEXT NOT NULL DEFAULT 'Rajesh Kumar',
    citizen_phone TEXT DEFAULT '+91 98765 43210',
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude NUMERIC(10, 7) DEFAULT 28.5342,
    longitude NUMERIC(10, 7) DEFAULT 77.2438,
    landmark TEXT,
    address TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'CRITICAL',
    status TEXT NOT NULL DEFAULT 'Dispatched' CHECK (status IN ('Dispatched', 'Responding', 'Secured')),
    dispatched_unit TEXT NOT NULL DEFAULT 'Ward 42 Rapid Response Civic Taskforce',
    official_notice TEXT,
    photo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- 6. AUTOMATED LEVEL-1 SLA ESCALATION TRIGGER
-- =============================================================================
CREATE OR REPLACE FUNCTION check_and_escalate_overdue_complaints()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if SLA deadline is breached and complaint is still unresolved
    IF NEW.status NOT IN ('Resolved', 'Escalated') AND NOW() > NEW.sla_deadline THEN
        NEW.status := 'Escalated';
        NEW.escalation_reason := COALESCE(NEW.escalation_reason, 'Automated Level-1 SLA breach detected: Exceeded resolution timeline without logged closure.');
        
        -- Insert timeline entry
        INSERT INTO complaint_timeline (complaint_id, status, title, description, actor)
        VALUES (
            NEW.id,
            'Escalated',
            'Automatic Level-1 SLA Escalation Triggered',
            'Mandatory resolution SLA exceeded. Overdue notice automatically dispatched to Chief Engineer & Nodal Officer.',
            'SLA Monitoring Engine'
        );
    END IF;
    
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_sla_escalation ON complaints;
CREATE TRIGGER trg_check_sla_escalation
    BEFORE UPDATE ON complaints
    FOR EACH ROW
    EXECUTE FUNCTION check_and_escalate_overdue_complaints();

-- =============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_reports ENABLE ROW LEVEL SECURITY;

-- Departments: Publicly readable by all citizens
CREATE POLICY "Public departments read" ON departments FOR SELECT USING (true);

-- Complaints: Citizens can view their own complaints or public grievances
CREATE POLICY "Citizen view complaints" ON complaints FOR SELECT USING (true);
CREATE POLICY "Citizen insert complaints" ON complaints FOR INSERT WITH CHECK (true);
CREATE POLICY "Citizen update own complaints" ON complaints FOR UPDATE USING (citizen_id = auth.jwt() ->> 'sub' OR citizen_id = 'CIT-88219');

-- Timeline: Public read
CREATE POLICY "Timeline read" ON complaint_timeline FOR SELECT USING (true);
CREATE POLICY "Timeline insert" ON complaint_timeline FOR INSERT WITH CHECK (true);

-- Community Issues: Public read and support toggles
CREATE POLICY "Community issues read" ON community_issues FOR SELECT USING (true);
CREATE POLICY "Community supports read" ON community_supports FOR SELECT USING (true);
CREATE POLICY "Community supports insert" ON community_supports FOR INSERT WITH CHECK (true);
CREATE POLICY "Community supports delete" ON community_supports FOR DELETE USING (true);
CREATE POLICY "Community follows read" ON community_follows FOR SELECT USING (true);
CREATE POLICY "Community follows insert" ON community_follows FOR INSERT WITH CHECK (true);

-- Emergency Reports: High-priority insert and read
CREATE POLICY "Emergency reports read" ON emergency_reports FOR SELECT USING (true);
CREATE POLICY "Emergency reports insert" ON emergency_reports FOR INSERT WITH CHECK (true);

-- =============================================================================
-- 8. INITIAL SEED DATA
-- =============================================================================
INSERT INTO departments (id, name, code, nodal_officer, contact_email, sla_standard_days, categories) VALUES
('DEP-PWD', 'Public Works Department (PWD)', 'PWD', 'Er. Rameshwar Meena, Chief Engineer', 'pwd-nodal@delhi.gov.in', 5, '["Roads & Infrastructure", "Street Lighting", "Bridges & Flyovers"]'::jsonb),
('DEP-DJB', 'Delhi Jal Board (Water & Sewage)', 'DJB', 'Smt. Vandana Saxena, Executive Engineer', 'djb-grievance@delhi.gov.in', 2, '["Water Supply & Drainage", "Sewage Overflow", "Pipeline Contamination"]'::jsonb),
('DEP-MCD-SWM', 'Municipal Solid Waste & Sanitation', 'MCD-SWM', 'Dr. K. S. Tyagi, Deputy Commissioner', 'sanitation-cell@mcd.gov.in', 2, '["Sanitation & Waste", "Garbage Dumps", "Dead Animal Removal"]'::jsonb),
('DEP-POWER', 'State Electricity Distribution Board', 'SEDB', 'Er. Alok Srivastava, Superintendent Engineer', 'power-helpline@bsesdelhi.com', 1, '["Electricity & Power", "Transformer Hazard", "High Tension Wire"]'::jsonb),
('DEP-TRAFFIC', 'Urban Traffic & Civic Mobility Authority', 'UTCMA', 'ACP Dilbag Singh, Traffic Enforcement', 'traffic-control@delhipolice.gov.in', 4, '["Traffic & Encroachment", "Illegal Parking", "Traffic Signal Failure"]'::jsonb),
('DEP-HEALTH', 'Public Health & Vector Control Dept', 'PHVCD', 'Dr. Pratibha Roy, Chief Health Officer', 'health-alert@delhi.gov.in', 3, '["Public Health & Safety", "Dengue/Mosquito Breeding", "Hospital Waste"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO complaints (
    id, citizen_id, citizen_name, citizen_phone, citizen_email, title, description, category,
    subcategory, department_id, department_name, assigned_officer, priority, status, ward,
    landmark, address, latitude, longitude, sla_days, sla_deadline, created_at, photo_urls
) VALUES
(
    'GRV-2026-1042', 'CIT-88219', 'Rajesh Kumar', '+91 98765 43210', 'rajesh.k@gmail.com',
    'Severe sewage overflow flooding residential lane',
    'Main underground sewage pipe has cracked near House 42-B. Toxic black sewage water is spilling across the entire lane, making walking impossible and emitting extreme foul odor. High risk of cholera and dengue.',
    'Water Supply & Drainage', 'Sewage Overflow', 'DEP-DJB', 'Delhi Jal Board (Water & Sewage)',
    'Er. Sunil Sharma (Senior Executive Engg, Ward 42)', 'Critical', 'In Progress',
    'Ward 42 - Greater Kailash / Kalkaji', 'Near Block B Community Hall, Opp House 42-B',
    'Lane 4, B-Block, Greater Kailash 1, New Delhi', 28.5355, 77.2410, 2,
    NOW() + INTERVAL '1 day', NOW() - INTERVAL '1 day',
    '["https://images.unsplash.com/photo-1541888946425-d0fbb1861593?w=800&auto=format&fit=crop&q=60"]'::jsonb
),
(
    'GRV-2026-1038', 'CIT-88219', 'Rajesh Kumar', '+91 98765 43210', 'rajesh.k@gmail.com',
    'Deep hazardous pothole on arterial road junction',
    'A 3-foot wide, 8-inch deep crater has formed after recent pipe repairs right at the turning towards Metro Station Gate 2. Multiple two-wheelers have skidded here during night hours.',
    'Roads & Infrastructure', 'Potholes & Cave-ins', 'DEP-PWD', 'Public Works Department (PWD)',
    'Er. Rameshwar Meena, Chief Engineer', 'High', 'Escalated',
    'Ward 42 - Greater Kailash / Kalkaji', 'Near Metro Pillar 142, Kalkaji Turning',
    'Nehru Enclave Junction, Outer Ring Rd, New Delhi', 28.5385, 77.2435, 5,
    NOW() - INTERVAL '2 days', NOW() - INTERVAL '7 days',
    '["https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=60"]'::jsonb
),
(
    'GRV-2026-1025', 'CIT-88219', 'Rajesh Kumar', '+91 98765 43210', 'rajesh.k@gmail.com',
    'Garbage dump not cleared for 5 consecutive days',
    'The municipal secondary waste collection bin is completely overflowing into the market walkway. Stray cattle and dogs are scattering decomposing plastic and waste.',
    'Sanitation & Waste', 'Garbage Dumps', 'DEP-MCD-SWM', 'Municipal Solid Waste & Sanitation',
    'Inspector Vinod Rawat (Sanitation Circle 9)', 'Medium', 'Resolved',
    'Ward 42 - Greater Kailash / Kalkaji', 'Behind Central Market Mother Dairy Booth',
    'Sector 3 Market Road, South Delhi', 28.5320, 77.2380, 2,
    NOW() - INTERVAL '3 days', NOW() - INTERVAL '5 days',
    '["https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800&auto=format&fit=crop&q=60"]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO community_issues (id, title, description, category, department_name, address, latitude, longitude, affected_count, status, progress_percent, last_update) VALUES
('COMM-2026-031', 'Frequent Low Water Pressure & Murky Supply across Pocket C', 'Residents of Pocket C have experienced negligible pipeline pressure for over two weeks, requiring private water tankers.', 'Water Supply & Drainage', 'Delhi Jal Board (Water & Sewage)', 'Pocket C, Alaknanda & CR Park Border, New Delhi', 28.5365, 77.2415, 68, 'Action Scheduled', 45, 'Hydro-pneumatic booster pump replacement sanctioned. Procurement order issued.'),
('COMM-2026-024', 'Severe Road Surface Degradation & Open Cable Trenches', 'After fiber optic trenching 3 months ago, the 400m road stretch was left unpaved with gravel heaps and exposed plastic ducting.', 'Roads & Infrastructure', 'Public Works Department (PWD)', 'Hansraj College Road towards Outer Ring, Ward 42', 28.5390, 77.2440, 114, 'In Progress', 70, 'Wet mix macadam laying 80% complete. Final bituminous asphalt layer scheduled this weekend.'),
('COMM-2026-042', 'Broken Children''s Playground Equipment & Unlit Public Park', 'Central Community Park swings are broken with jagged rusted metal edges. All perimeter high-mast floodlights are dead.', 'Public Health & Safety', 'Municipal Horticulture & Parks Division', 'District Park, Block E, Kalkaji Extension', 28.5330, 77.2370, 42, 'Investigating', 20, 'Joint inspection by Junior Engineer Horticulture and Electrical Division completed.')
ON CONFLICT (id) DO NOTHING;
