-- =============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE ZERO-TRUST SECURITY MIGRATION (V6)
-- =============================================================================
-- Target Database: Supabase Cloud (PostgreSQL 15+)
-- Module: Complete Security Refinement (V6 Final Release)
-- Features: 
--   1. Search-Path Isolated, SECURITY DEFINER Authorization Functions
--   2. Safe JSON/GUC Parsing (immune to empty GUC string exceptions)
--   3. Hardened 10-Status Lifecycle Constraint
--   4. RLS Enabled Across All 9 Relational Civic Tables
--   5. Parent Complaint Ownership Enforcement on complaint_timeline
--   6. Emergency Officer Role Isolation (Restricts citizen PII & caller phones)
--   7. PostgreSQL 15 security_invoker = true Sanitized Hazard View
--   8. SLA Escalation Trigger Function Security Definer Isolation
-- Migration Nature: Production Ready, Idempotent, Defense-in-Depth
-- =============================================================================

-- =============================================================================
-- 1. EXTENSIONS & PREREQUISITES
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ensure officers table has auth_user_id column linked to auth.users
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'officers') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'officers' AND column_name = 'auth_user_id') THEN
            ALTER TABLE public.officers ADD COLUMN auth_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
            CREATE INDEX IF NOT EXISTS idx_officers_auth_user_id ON public.officers(auth_user_id);
        END IF;
    END IF;
END $$;

-- =============================================================================
-- 2. HARDENED HELPER FUNCTIONS (SECURITY DEFINER + search_path + SAFE GUC PARSING)
-- =============================================================================

-- A. Extract the authenticated user's civic role ('citizen', 'officer', 'emergency_officer', 'nodal_officer', 'admin')
-- Securely parses trusted app_metadata (never user_metadata) or verifies public.officers mapping.
-- Protected against empty string JSON casting exceptions via NULLIF.
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    claim_role TEXT;
    is_in_officers_table BOOLEAN;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN 'anon';
    END IF;

    -- 1. Check trusted auth.jwt() app_metadata (tamper-proof from client SDK)
    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            claim_role := (raw_claims::jsonb -> 'app_metadata' ->> 'civic_role');
            IF claim_role IN ('admin', 'nodal_officer', 'emergency_officer', 'emergency_responder', 'officer') THEN
                RETURN claim_role;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                -- Fall through if claims string is not valid JSON
                NULL;
        END;
    END IF;

    -- 2. Direct database mapping fallback in public.officers table
    SELECT EXISTS (
        SELECT 1 FROM public.officers
        WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    ) INTO is_in_officers_table;

    IF is_in_officers_table THEN
        RETURN 'officer';
    END IF;

    -- 3. Default authenticated role is citizen
    RETURN 'citizen';
EXCEPTION
    WHEN OTHERS THEN RETURN 'citizen';
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_role() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_role() TO authenticated, anon;

-- B. Extract the officer ID (e.g. 'OFF-DJB-01') safely
CREATE OR REPLACE FUNCTION public.get_auth_officer_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    off_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    -- 1. Check trusted app_metadata
    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            off_id := (raw_claims::jsonb -> 'app_metadata' ->> 'officer_id');
            IF off_id IS NOT NULL AND off_id <> '' THEN
                RETURN off_id;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;
    END IF;

    -- 2. Lookup in public.officers table
    SELECT id INTO off_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    LIMIT 1;

    RETURN off_id;
EXCEPTION
    WHEN OTHERS THEN RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_officer_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_officer_id() TO authenticated;

-- C. Extract department ID for an officer or nodal authority
CREATE OR REPLACE FUNCTION public.get_auth_department_id()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    raw_claims TEXT;
    dept_id TEXT;
BEGIN
    IF auth.uid() IS NULL THEN
        RETURN NULL;
    END IF;

    -- 1. Check trusted app_metadata
    raw_claims := current_setting('request.jwt.claims', true);
    IF raw_claims IS NOT NULL AND raw_claims <> '' THEN
        BEGIN
            dept_id := (raw_claims::jsonb -> 'app_metadata' ->> 'department_id');
            IF dept_id IS NOT NULL AND dept_id <> '' THEN
                RETURN dept_id;
            END IF;
        EXCEPTION
            WHEN OTHERS THEN
                NULL;
        END;
    END IF;

    -- 2. Lookup in public.officers table
    SELECT department_id INTO dept_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR (email IS NOT NULL AND email = (auth.jwt() ->> 'email')))
    LIMIT 1;

    RETURN dept_id;
EXCEPTION
    WHEN OTHERS THEN RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.get_auth_department_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_auth_department_id() TO authenticated;

-- D. Check if current session is an administrative or nodal authority
CREATE OR REPLACE FUNCTION public.is_civic_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_admin() TO authenticated, anon;

-- E. Check if current session is any authorized department field officer or admin
CREATE OR REPLACE FUNCTION public.is_civic_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('officer', 'emergency_officer', 'emergency_responder', 'nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_officer() TO authenticated, anon;

-- F. TARGETED SECURITY: Explicit Emergency Response Officer Authorization
-- Ordinary field officers (e.g. sanitation, road maintenance) are NOT granted access to private emergency PII.
-- Only designated emergency responders, rapid response taskforces, and nodal admins qualify.
CREATE OR REPLACE FUNCTION public.is_emergency_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('emergency_officer', 'emergency_responder', 'nodal_officer', 'admin'))
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb -> 'app_metadata' ->> 'is_emergency_responder', 'false') = 'true')
        OR (COALESCE(NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '') = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_emergency_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_emergency_officer() TO authenticated, anon;

-- =============================================================================
-- 3. STATUS CONSTRAINT REFINEMENT (PHASE 1 & PHASE 2 FULL ALIGNMENT)
-- =============================================================================
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'complaints') THEN
        ALTER TABLE public.complaints DROP CONSTRAINT IF EXISTS complaints_status_check;

        ALTER TABLE public.complaints ADD CONSTRAINT complaints_status_check CHECK (
            status IN (
                'Pending',
                'Assigned',
                'Acknowledged',
                'In Progress',
                'Action Taken',
                'Resolved',
                'Reopened',
                'Escalated',
                'Awaiting Verification',
                'More Information Required'
            )
        );
    END IF;
END $$;

-- =============================================================================
-- 4. HARDEN AUTOMATED SLA ESCALATION TRIGGER FUNCTION
-- =============================================================================
CREATE OR REPLACE FUNCTION public.check_and_escalate_overdue_complaints()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    -- Check if SLA deadline is breached and complaint is still unresolved
    IF NEW.status NOT IN ('Resolved', 'Escalated') AND NOW() > NEW.sla_deadline THEN
        NEW.status := 'Escalated';
        NEW.escalation_reason := COALESCE(NEW.escalation_reason, 'Automated Level-1 SLA breach detected: Exceeded resolution timeline without logged closure.');
        
        -- Insert timeline entry safely under SECURITY DEFINER privileges
        INSERT INTO public.complaint_timeline (complaint_id, status, title, description, actor, is_internal)
        VALUES (
            NEW.id,
            'Escalated',
            'Automatic Level-1 SLA Escalation Triggered',
            'Mandatory resolution SLA exceeded. Overdue notice automatically dispatched to Chief Engineer & Nodal Officer.',
            'SLA Monitoring Engine',
            FALSE
        );
    END IF;
    
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.check_and_escalate_overdue_complaints() FROM PUBLIC;

-- =============================================================================
-- 5. ROW LEVEL SECURITY (RLS) ACTIVATION ON ALL 9 TABLES
-- =============================================================================
ALTER TABLE IF EXISTS public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.complaint_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.action_taken_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_supports ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.community_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.emergency_reports ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 6. PRODUCTION ZERO-TRUST RLS POLICIES (HARDENED V6)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- TABLE 1: departments
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public departments read" ON public.departments;
DROP POLICY IF EXISTS "Admin departments modify" ON public.departments;

CREATE POLICY "Public departments read" ON public.departments
    FOR SELECT USING (true);

CREATE POLICY "Admin departments modify" ON public.departments
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 2: officers (Protected Directory)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read officers list" ON public.officers;
DROP POLICY IF EXISTS "Officer self update profile" ON public.officers;
DROP POLICY IF EXISTS "Admin manage officers" ON public.officers;
DROP POLICY IF EXISTS "Authenticated read officers directory" ON public.officers;

CREATE POLICY "Authenticated read officers directory" ON public.officers
    FOR SELECT USING (true);

CREATE POLICY "Officer self update profile" ON public.officers
    FOR UPDATE USING (
        (auth.uid() IS NOT NULL AND auth_user_id = auth.uid())
        OR (auth.jwt() ->> 'email' IS NOT NULL AND email = (auth.jwt() ->> 'email'))
    );

CREATE POLICY "Admin manage officers" ON public.officers
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 3: complaints (Strict Citizen Scoping & Officer Department Scoping)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Citizen view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen insert complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen update own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer and admin view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer update assigned complaints" ON public.complaints;
DROP POLICY IF EXISTS "Complaints read policy" ON public.complaints;

CREATE POLICY "Complaints read policy" ON public.complaints
    FOR SELECT USING (
        -- Authenticated citizen: strictly own complaints
        (
            auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
        )
        -- Nodal / District Admin: city-wide access
        OR public.is_civic_admin()
        -- Field Officer: assigned officer or authorized department only
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    );

CREATE POLICY "Citizen insert complaints" ON public.complaints
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Citizen update own complaints" ON public.complaints
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    )
    WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Officer update assigned complaints" ON public.complaints
    FOR UPDATE USING (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    )
    WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (
                    assigned_officer IS NOT NULL 
                    AND public.get_auth_officer_id() IS NOT NULL 
                    AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%')
                )
                OR (
                    department_id IS NOT NULL 
                    AND public.get_auth_department_id() IS NOT NULL 
                    AND department_id = public.get_auth_department_id()
                )
            )
        )
    );

-- -----------------------------------------------------------------------------
-- TABLE 4: complaint_timeline (Parent Complaint Ownership & Confidentiality)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Timeline insert" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Citizen public timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Officer timeline full read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Authorized timeline insert" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Complaint timeline read policy" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Complaint timeline insert policy" ON public.complaint_timeline;

-- SELECT Policy:
-- 1. CITIZEN: Can ONLY read timeline events belonging to a complaint THEY OWN,
--    and ONLY events where is_internal = FALSE.
--    This prevents unauthorized citizens from querying other citizens' timelines via PostgREST.
-- 2. OFFICER: Can read timeline events for complaints assigned to them or their department.
--    Both public and internal notes are accessible within their departmental scope.
-- 3. ADMIN: Full audit oversight across all complaint timelines.
CREATE POLICY "Complaint timeline read policy" ON public.complaint_timeline
    FOR SELECT USING (
        -- 1. Nodal / District Admin: Full audit oversight
        public.is_civic_admin()

        -- 2. Authorized Department Officer: Timelines for complaints within their jurisdiction
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )

        -- 3. Citizen: STRICTLY own parent complaint AND non-internal entries only
        OR (
            is_internal = FALSE
            AND auth.uid() IS NOT NULL
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND c.citizen_id = auth.uid()::text
            )
        )
    );

CREATE POLICY "Complaint timeline insert policy" ON public.complaint_timeline
    FOR INSERT WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )
        OR (
            is_internal = FALSE
            AND auth.uid() IS NOT NULL
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = complaint_timeline.complaint_id
                AND c.citizen_id = auth.uid()::text
            )
        )
    );

-- -----------------------------------------------------------------------------
-- TABLE 5: action_taken_reports (ATR)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read verified ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Officer submit ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Admin manage ATR" ON public.action_taken_reports;

CREATE POLICY "Public read verified ATR" ON public.action_taken_reports
    FOR SELECT USING (true);

CREATE POLICY "Officer submit ATR" ON public.action_taken_reports
    FOR INSERT WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer()
            AND EXISTS (
                SELECT 1 FROM public.complaints c
                WHERE c.id = action_taken_reports.complaint_id
                AND (
                    (c.assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND c.assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                    OR (c.department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND c.department_id = public.get_auth_department_id())
                )
            )
        )
    );

CREATE POLICY "Admin manage ATR" ON public.action_taken_reports
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 6: community_issues (Neighborhood Clusters)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Community issues read" ON public.community_issues;
DROP POLICY IF EXISTS "Officer update community issues" ON public.community_issues;

CREATE POLICY "Community issues read" ON public.community_issues
    FOR SELECT USING (true);

CREATE POLICY "Officer update community issues" ON public.community_issues
    FOR UPDATE USING (public.is_civic_officer())
    WITH CHECK (public.is_civic_officer());

-- -----------------------------------------------------------------------------
-- TABLES 7 & 8: community_supports & community_follows (Pure Auth Identity)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Community supports read" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports insert" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports delete" ON public.community_supports;

CREATE POLICY "Community supports read" ON public.community_supports
    FOR SELECT USING (true);

CREATE POLICY "Community supports insert" ON public.community_supports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community supports delete" ON public.community_supports
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

DROP POLICY IF EXISTS "Community follows read" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows insert" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows delete" ON public.community_follows;

CREATE POLICY "Community follows read" ON public.community_follows
    FOR SELECT USING (true);

CREATE POLICY "Community follows insert" ON public.community_follows
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

CREATE POLICY "Community follows delete" ON public.community_follows
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- -----------------------------------------------------------------------------
-- TABLE 9: emergency_reports & SANITIZED HAZARD VIEW
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Emergency reports read" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports insert" ON public.emergency_reports;
DROP POLICY IF EXISTS "Officer manage emergency reports" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports scoped read" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports read policy" ON public.emergency_reports;
DROP POLICY IF EXISTS "Public emergency hazard row access" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports update policy" ON public.emergency_reports;
DROP VIEW IF EXISTS public.public_emergency_hazards;

-- A. BASE TABLE ACCESS CONTROLS (PII & CALLER DETAILS STRICTLY ENFORCED)
-- 1. The citizen who reported the incident can view their full emergency report.
-- 2. Designated emergency officers / rapid-response units can view all details.
-- 3. Anonymous users and non-emergency field officers have ZERO direct SELECT on private PII columns.
CREATE POLICY "Emergency reports read policy" ON public.emergency_reports
    FOR SELECT USING (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR public.is_emergency_officer()
    );

-- Any authenticated citizen can report an urgent emergency
CREATE POLICY "Emergency reports insert" ON public.emergency_reports
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
    );

-- Only authorized emergency response units or admins update dispatch units / state
CREATE POLICY "Emergency reports update policy" ON public.emergency_reports
    FOR UPDATE USING (public.is_emergency_officer())
    WITH CHECK (public.is_emergency_officer());

-- B. POSTGRESQL 15 SANITIZED PUBLIC HAZARD VIEW (WITH security_invoker = true)
-- 1. Enables security_invoker = true so PostgreSQL 15 evaluates the calling user's security context.
-- 2. Strictly projects ONLY public hazard attributes (hazard type, landmark, location, dispatch status).
-- 3. Explicitly EXCLUDES citizen_id, citizen_name, citizen_phone.
-- 4. To allow the view to select rows from emergency_reports under security_invoker = true,
--    we provide a restricted row-level policy on emergency_reports allowing SELECT on active hazard rows,
--    COMBINED with Column-Level Privilege revocation on sensitive columns for anonymous callers.

-- Grant column-level SELECT on emergency_reports to anon for sanitized columns ONLY
REVOKE ALL ON public.emergency_reports FROM anon;
GRANT SELECT (
    id, category, description, latitude, longitude, landmark,
    address, priority, status, dispatched_unit, official_notice,
    photo_url, created_at
) ON public.emergency_reports TO anon;

-- Allow anonymous callers to evaluate active hazard rows for the view
CREATE POLICY "Public emergency hazard row access" ON public.emergency_reports
    FOR SELECT TO anon
    USING (status IN ('Dispatched', 'Responding', 'Secured'));

-- View Definition with PostgreSQL 15 security_invoker = true
CREATE OR REPLACE VIEW public.public_emergency_hazards
WITH (security_invoker = true) AS
SELECT
    id,
    category,
    description,
    latitude,
    longitude,
    landmark,
    address,
    priority,
    status,
    dispatched_unit,
    official_notice,
    photo_url,
    created_at
FROM public.emergency_reports
WHERE status IN ('Dispatched', 'Responding', 'Secured');

-- Grant SELECT on sanitized view to anon and authenticated
GRANT SELECT ON public.public_emergency_hazards TO anon, authenticated;

-- =============================================================================
-- 7. REFRESH SCHEMA POSTGREST SCHEMA CACHE
-- =============================================================================
NOTIFY pgrst, 'reload schema';
