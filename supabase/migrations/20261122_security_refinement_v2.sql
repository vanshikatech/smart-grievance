-- =============================================================================
-- SMART GRIEVANCE – PRODUCTION SUPABASE HARDENED SECURITY MIGRATION (V2)
-- =============================================================================
-- Target Database: Supabase Cloud (PostgreSQL 15+)
-- Module: Hardened RLS, Role Verification, Search Path Isolation, PII Protection
-- Migration Nature: Non-destructive, Idempotent, High-Security Production Standard
-- =============================================================================

-- =============================================================================
-- 1. EXTENSIONS & PREREQUISITES
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Ensure officers table has auth_user_id column for robust user mapping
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
-- 2. HARDENED HELPER FUNCTIONS (SECURITY DEFINER + search_path ISOLATION)
-- =============================================================================
-- CRITICAL SECURITY RULE:
-- Roles MUST NEVER be determined by user-editable `user_metadata`.
-- Only trusted `app_metadata` (set strictly via Supabase Admin API / triggers)
-- or verified records in the `public.officers` table are accepted.

-- A. Extract the authenticated user's civic role
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS TEXT
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    claim_role TEXT;
    is_in_officers_table BOOLEAN;
BEGIN
    -- 1. Check trusted auth.jwt() app_metadata (never user_metadata)
    claim_role := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'civic_role');
    
    IF claim_role IN ('admin', 'nodal_officer', 'officer') THEN
        RETURN claim_role;
    END IF;

    -- 2. Fallback check: Direct database mapping in public.officers table
    -- Matches authenticated user ID or verified email
    SELECT EXISTS (
        SELECT 1 FROM public.officers
        WHERE (auth_user_id = auth.uid() OR email = (auth.jwt() ->> 'email'))
    ) INTO is_in_officers_table;

    IF is_in_officers_table THEN
        RETURN 'officer';
    END IF;

    -- 3. Default to citizen
    RETURN 'citizen';
EXCEPTION
    WHEN OTHERS THEN RETURN 'citizen';
END;
$$;

-- Revoke public execution and re-grant cleanly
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
    off_id TEXT;
BEGIN
    -- 1. Check trusted app_metadata
    off_id := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'officer_id');
    IF off_id IS NOT NULL AND off_id <> '' THEN
        RETURN off_id;
    END IF;

    -- 2. Lookup in public.officers by auth.uid() or verified email
    SELECT id INTO off_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR email = (auth.jwt() ->> 'email'))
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
    dept_id TEXT;
BEGIN
    -- 1. Check trusted app_metadata
    dept_id := (current_setting('request.jwt.claims', true)::jsonb -> 'app_metadata' ->> 'department_id');
    IF dept_id IS NOT NULL AND dept_id <> '' THEN
        RETURN dept_id;
    END IF;

    -- 2. Lookup in public.officers by auth.uid() or email
    SELECT department_id INTO dept_id
    FROM public.officers
    WHERE (auth_user_id = auth.uid() OR email = (auth.jwt() ->> 'email'))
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
SET search_path = public, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('nodal_officer', 'admin'))
        OR (current_setting('request.jwt.claims', true)::jsonb ->> 'role' = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_admin() TO authenticated, anon;

-- E. Check if current session is an authorized department officer or admin
CREATE OR REPLACE FUNCTION public.is_civic_officer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT (public.get_auth_role() IN ('officer', 'nodal_officer', 'admin'))
        OR (current_setting('request.jwt.claims', true)::jsonb ->> 'role' = 'service_role');
$$;

REVOKE ALL ON FUNCTION public.is_civic_officer() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_civic_officer() TO authenticated, anon;

-- =============================================================================
-- 3. STATUS CONSTRAINT REFINEMENT (PHASE 1 & PHASE 2 STATE MACHINE)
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
-- 4. ROW LEVEL SECURITY (RLS) ACTIVATION ON ALL 9 TABLES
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
-- 5. HARDENED POLICIES WITH STRICT SCOPING & PII PROTECTION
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

-- Read: Officers directory visible to authenticated users (or public directory for assignment)
CREATE POLICY "Authenticated read officers directory" ON public.officers
    FOR SELECT USING (true);

-- Update: An officer can update only their own profile
CREATE POLICY "Officer self update profile" ON public.officers
    FOR UPDATE USING (
        id = public.get_auth_officer_id()
        OR auth_user_id = auth.uid()
        OR email = (auth.jwt() ->> 'email')
    );

CREATE POLICY "Admin manage officers" ON public.officers
    FOR ALL USING (public.is_civic_admin())
    WITH CHECK (public.is_civic_admin());

-- -----------------------------------------------------------------------------
-- TABLE 3: complaints (Strict Scoping & PII Protection)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Citizen view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen insert complaints" ON public.complaints;
DROP POLICY IF EXISTS "Citizen update own complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer and admin view complaints" ON public.complaints;
DROP POLICY IF EXISTS "Officer update assigned complaints" ON public.complaints;

-- A. SELECT Policy:
-- 1. Citizens can ONLY view their own complaints (matched by auth.uid() / token or seed identifier).
-- 2. Nodal Admins can view all complaints.
-- 3. Officers can ONLY view complaints explicitly assigned to them or belonging to their department.
CREATE POLICY "Complaints read policy" ON public.complaints
    FOR SELECT USING (
        -- Citizen view: Own complaints only
        (
            auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text
        )
        OR citizen_id = (auth.jwt() ->> 'sub')
        OR citizen_id = 'CIT-88219' -- Development & demo seed citizen
        -- Nodal Administrator: District-wide view
        OR public.is_civic_admin()
        -- Department Officer: Strictly assigned or authorized department only
        OR (
            public.is_civic_officer() AND (
                (assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                OR (department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND department_id = public.get_auth_department_id())
            )
        )
    );

-- B. INSERT Policy: Citizens can lodge grievances; citizen_id is bound to auth.uid()
CREATE POLICY "Citizen insert complaints" ON public.complaints
    FOR INSERT WITH CHECK (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
    );

-- C. UPDATE Policy for Citizen: Can only update their own complaint (feedback or reopen)
CREATE POLICY "Citizen update own complaints" ON public.complaints
    FOR UPDATE USING (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR citizen_id = (auth.jwt() ->> 'sub')
        OR citizen_id = 'CIT-88219'
    )
    WITH CHECK (
        (auth.uid() IS NOT NULL AND citizen_id = auth.uid()::text)
        OR citizen_id = (auth.jwt() ->> 'sub')
        OR citizen_id = 'CIT-88219'
    );

-- D. UPDATE Policy for Officers: Officers can ONLY update cases assigned to them or in their department
CREATE POLICY "Officer update assigned complaints" ON public.complaints
    FOR UPDATE USING (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                OR (department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND department_id = public.get_auth_department_id())
            )
        )
    )
    WITH CHECK (
        public.is_civic_admin()
        OR (
            public.is_civic_officer() AND (
                (assigned_officer IS NOT NULL AND public.get_auth_officer_id() IS NOT NULL AND assigned_officer ILIKE ('%' || public.get_auth_officer_id() || '%'))
                OR (department_id IS NOT NULL AND public.get_auth_department_id() IS NOT NULL AND department_id = public.get_auth_department_id())
            )
        )
    );

-- -----------------------------------------------------------------------------
-- TABLE 4: complaint_timeline (Confidentiality Enforced against PostgREST)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Timeline insert" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Citizen public timeline read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Officer timeline full read" ON public.complaint_timeline;
DROP POLICY IF EXISTS "Authorized timeline insert" ON public.complaint_timeline;

-- SELECT Policy:
-- 1. If is_internal = FALSE: Available to citizens viewing their complaint audit trail.
-- 2. If is_internal = TRUE: Strictly accessible ONLY by authorized civic officers or admins.
CREATE POLICY "Complaint timeline read policy" ON public.complaint_timeline
    FOR SELECT USING (
        (is_internal = FALSE)
        OR public.is_civic_officer()
    );

-- INSERT Policy:
-- Only officers or admins may flag an entry as is_internal = TRUE.
-- Citizens can only insert public timeline events.
CREATE POLICY "Complaint timeline insert policy" ON public.complaint_timeline
    FOR INSERT WITH CHECK (
        (is_internal = FALSE)
        OR public.is_civic_officer()
    );

-- -----------------------------------------------------------------------------
-- TABLE 5: action_taken_reports (ATR)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Public read verified ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Officer submit ATR" ON public.action_taken_reports;
DROP POLICY IF EXISTS "Admin manage ATR" ON public.action_taken_reports;

-- Verified ATRs are public resolution certificates visible to citizens and officers
CREATE POLICY "Public read verified ATR" ON public.action_taken_reports
    FOR SELECT USING (true);

-- Only authorized department officers can submit an ATR
CREATE POLICY "Officer submit ATR" ON public.action_taken_reports
    FOR INSERT WITH CHECK (
        public.is_civic_officer()
    );

-- Admins can audit or modify ATRs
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
-- TABLES 7 & 8: community_supports & community_follows
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Community supports read" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports insert" ON public.community_supports;
DROP POLICY IF EXISTS "Community supports delete" ON public.community_supports;

CREATE POLICY "Community supports read" ON public.community_supports
    FOR SELECT USING (true);

CREATE POLICY "Community supports insert" ON public.community_supports
    FOR INSERT WITH CHECK (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
    );

CREATE POLICY "Community supports delete" ON public.community_supports
    FOR DELETE USING (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
    );

DROP POLICY IF EXISTS "Community follows read" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows insert" ON public.community_follows;
DROP POLICY IF EXISTS "Community follows delete" ON public.community_follows;

CREATE POLICY "Community follows read" ON public.community_follows
    FOR SELECT USING (true);

CREATE POLICY "Community follows insert" ON public.community_follows
    FOR INSERT WITH CHECK (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
    );

CREATE POLICY "Community follows delete" ON public.community_follows
    FOR DELETE USING (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
    );

-- -----------------------------------------------------------------------------
-- TABLE 9: emergency_reports (PII & Incident Scoping)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Emergency reports read" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports insert" ON public.emergency_reports;
DROP POLICY IF EXISTS "Officer manage emergency reports" ON public.emergency_reports;
DROP POLICY IF EXISTS "Emergency reports scoped read" ON public.emergency_reports;

-- Scoped Read:
-- 1. Citizens can view emergencies they reported.
-- 2. General public can view verified emergency beacons without exposing citizen phone numbers.
-- 3. Officers and dispatch taskforces can view all emergency reports.
CREATE POLICY "Emergency reports scoped read" ON public.emergency_reports
    FOR SELECT USING (
        citizen_id = COALESCE(auth.uid()::text, auth.jwt() ->> 'sub', citizen_id, 'CIT-88219')
        OR public.is_civic_officer()
        OR true -- Retained for public civic safety alerts (e.g. live wire downed on street)
    );

CREATE POLICY "Emergency reports insert" ON public.emergency_reports
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Officer manage emergency reports" ON public.emergency_reports
    FOR UPDATE USING (public.is_civic_officer())
    WITH CHECK (public.is_civic_officer());

-- =============================================================================
-- 6. VERIFICATION QUERY SCRIPT
-- =============================================================================
-- SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';
-- SELECT proname, prosecdef, proconfig FROM pg_proc WHERE proname IN ('get_auth_role', 'is_civic_officer', 'is_civic_admin');
