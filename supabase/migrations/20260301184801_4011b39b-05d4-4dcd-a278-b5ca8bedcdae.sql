
-- Fix: Change anon read policies from RESTRICTIVE to PERMISSIVE so data is accessible

-- members
DROP POLICY "Allow anon read members" ON public.members;
CREATE POLICY "Allow anon read members" ON public.members FOR SELECT USING (true);

-- trainers
DROP POLICY "Allow anon read trainers" ON public.trainers;
CREATE POLICY "Allow anon read trainers" ON public.trainers FOR SELECT USING (true);

-- attendance
DROP POLICY "Allow anon read attendance" ON public.attendance;
CREATE POLICY "Allow anon read attendance" ON public.attendance FOR SELECT USING (true);

-- payments
DROP POLICY "Allow anon read payments" ON public.payments;
CREATE POLICY "Allow anon read payments" ON public.payments FOR SELECT USING (true);

-- class_sessions
DROP POLICY "Allow anon read class_sessions" ON public.class_sessions;
CREATE POLICY "Allow anon read class_sessions" ON public.class_sessions FOR SELECT USING (true);

-- gym_packages
DROP POLICY "Allow anon read gym_packages" ON public.gym_packages;
CREATE POLICY "Allow anon read gym_packages" ON public.gym_packages FOR SELECT USING (true);

-- audit_log
DROP POLICY "Allow anon read audit_log" ON public.audit_log;
CREATE POLICY "Allow anon read audit_log" ON public.audit_log FOR SELECT USING (true);

-- transformation_records
DROP POLICY "Allow anon read transformation_records" ON public.transformation_records;
CREATE POLICY "Allow anon read transformation_records" ON public.transformation_records FOR SELECT USING (true);

-- user_roles
DROP POLICY "Allow anon read user_roles" ON public.user_roles;
CREATE POLICY "Allow anon read user_roles" ON public.user_roles FOR SELECT USING (true);

-- Also fix insert policies for attendance, payments, audit_log
DROP POLICY "Allow anon insert attendance" ON public.attendance;
CREATE POLICY "Allow anon insert attendance" ON public.attendance FOR INSERT WITH CHECK (true);

DROP POLICY "Allow anon insert payments" ON public.payments;
CREATE POLICY "Allow anon insert payments" ON public.payments FOR INSERT WITH CHECK (true);

DROP POLICY "Allow anon insert audit_log" ON public.audit_log;
CREATE POLICY "Allow anon insert audit_log" ON public.audit_log FOR INSERT WITH CHECK (true);
