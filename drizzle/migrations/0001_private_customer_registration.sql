CREATE TABLE public.customer_registration_keys (token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'), customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE);
GRANT ALL ON public.customer_registration_keys TO service_role;
ALTER TABLE public.customer_registration_keys ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.register_store_customer(_customer jsonb, _token_hash text, _ip_hash text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c_id uuid; attempt_count integer;
BEGIN
 IF length(trim(coalesce(_customer->>'name',''))) NOT BETWEEN 1 AND 100 OR coalesce(_customer->>'phone','') !~ '^[0-9]{10,15}$' OR length(coalesce(_customer->>'email',''))>255 OR coalesce(_customer->>'email','') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' OR coalesce(_token_hash,'') !~ '^[a-f0-9]{64}$' OR coalesce(_ip_hash,'') !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Confira os dados do cliente.'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_token_hash,0));
 SELECT customer_id INTO c_id FROM public.customer_registration_keys WHERE token_hash=_token_hash;
 IF c_id IS NOT NULL THEN
 UPDATE public.customers SET name=trim(_customer->>'name'),phone=_customer->>'phone',email=lower(_customer->>'email') WHERE id=c_id;
 RETURN c_id;
 END IF;
 INSERT INTO public.order_rate_limits(ip_hash) VALUES(_ip_hash) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN order_rate_limits.window_start<now()-interval '1 hour' THEN 1 ELSE order_rate_limits.attempts+1 END,window_start=CASE WHEN order_rate_limits.window_start<now()-interval '1 hour' THEN now() ELSE order_rate_limits.window_start END RETURNING attempts INTO attempt_count;
 IF attempt_count>10 THEN RAISE EXCEPTION 'Limite de cadastros atingido. Tente mais tarde.'; END IF;
 INSERT INTO public.customers(name,phone,email) VALUES(trim(_customer->>'name'),_customer->>'phone',lower(_customer->>'email')) RETURNING id INTO c_id;
 INSERT INTO public.customer_registration_keys(token_hash,customer_id) VALUES(_token_hash,c_id);
 RETURN c_id;
END $$;
REVOKE ALL ON FUNCTION public.register_store_customer(jsonb,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.register_store_customer(jsonb,text,text) TO service_role;
DO $patch$
DECLARE definition text;
BEGIN
 SELECT pg_get_functiondef(oid) INTO definition FROM pg_proc WHERE oid='public.register_store_order(jsonb,jsonb,uuid,text)'::regprocedure;
 definition := replace(definition, 'INSERT INTO public.customers(name,phone,email) VALUES(trim(_customer->>''name''),_customer->>''phone'',lower(_customer->>''email'')) RETURNING id INTO c_id;', 'SELECT customer_id INTO c_id FROM public.customer_registration_keys WHERE token_hash=_customer->>''registration_hash'';
 IF c_id IS NULL THEN
 INSERT INTO public.customers(name,phone,email) VALUES(trim(_customer->>''name''),_customer->>''phone'',lower(_customer->>''email'')) RETURNING id INTO c_id;
 ELSE
 UPDATE public.customers SET name=trim(_customer->>''name''),phone=_customer->>''phone'',email=lower(_customer->>''email'') WHERE id=c_id;
 END IF;');
 EXECUTE definition;
END $patch$;