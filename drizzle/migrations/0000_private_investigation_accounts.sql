CREATE TABLE public.investigation_cases (
 user_id uuid NOT NULL DEFAULT auth.uid(),
 case_id text NOT NULL,
 data jsonb NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, case_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investigation_cases TO authenticated;
GRANT ALL ON public.investigation_cases TO service_role;
ALTER TABLE public.investigation_cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage their cases" ON public.investigation_cases FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TABLE public.investigation_evidence (
 user_id uuid NOT NULL DEFAULT auth.uid(),
 evidence_id text NOT NULL,
 case_id text NOT NULL,
 data jsonb NOT NULL,
 storage_path text,
 PRIMARY KEY (user_id, evidence_id),
 FOREIGN KEY (user_id, case_id) REFERENCES public.investigation_cases(user_id, case_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investigation_evidence TO authenticated;
GRANT ALL ON public.investigation_evidence TO service_role;
ALTER TABLE public.investigation_evidence ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage their evidence" ON public.investigation_evidence FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TABLE public.app_user_connections (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 connector_id text NOT NULL,
 connection_key_ciphertext text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (user_id, connector_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_user_connections TO service_role;
ALTER TABLE public.app_user_connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads original evidence" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'evidence-originals' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Owner uploads original evidence" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'evidence-originals' AND (storage.foldername(name))[1] = auth.uid()::text);