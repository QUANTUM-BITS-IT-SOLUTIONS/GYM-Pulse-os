
-- Add permissive SELECT policies for all tables so data loads during development (no auth required)

CREATE POLICY "Allow anon read members" ON public.members FOR SELECT USING (true);
CREATE POLICY "Allow anon read trainers" ON public.trainers FOR SELECT USING (true);
CREATE POLICY "Allow anon read class_sessions" ON public.class_sessions FOR SELECT USING (true);
CREATE POLICY "Allow anon read gym_packages" ON public.gym_packages FOR SELECT USING (true);
CREATE POLICY "Allow anon read payments" ON public.payments FOR SELECT USING (true);
CREATE POLICY "Allow anon read attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow anon read audit_log" ON public.audit_log FOR SELECT USING (true);
CREATE POLICY "Allow anon read transformation_records" ON public.transformation_records FOR SELECT USING (true);
CREATE POLICY "Allow anon read user_roles" ON public.user_roles FOR SELECT USING (true);

-- Also allow anon inserts for data console functionality
CREATE POLICY "Allow anon insert attendance" ON public.attendance FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon insert payments" ON public.payments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow anon insert audit_log" ON public.audit_log FOR INSERT WITH CHECK (true);
