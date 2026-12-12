-- Preserve parent record references in canonical history, including later child edits.
CREATE OR REPLACE FUNCTION crm_capture_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE previous jsonb; current jsonb; old_patch jsonb:='{}'; new_patch jsonb:='{}'; k text; actor jsonb; request_id text; action text; entity_id text;
BEGIN
  IF TG_OP<>'INSERT' THEN previous:=to_jsonb(OLD); END IF;
  IF TG_OP<>'DELETE' THEN current:=to_jsonb(NEW); END IF;
  IF TG_OP='UPDATE' AND (previous-'version'-'updatedAt') IS NOT DISTINCT FROM (current-'version'-'updatedAt') THEN RETURN NEW; END IF;
  FOR k IN SELECT jsonb_object_keys(COALESCE(previous,'{}'::jsonb)||COALESCE(current,'{}'::jsonb)) LOOP
    IF k NOT IN ('updatedAt','version') AND (previous->k) IS DISTINCT FROM (current->k) THEN
      IF previous ? k THEN old_patch:=old_patch||jsonb_build_object(k,previous->k); END IF;
      IF current ? k THEN new_patch:=new_patch||jsonb_build_object(k,current->k); END IF;
    END IF;
  END LOOP;
  FOREACH k IN ARRAY ARRAY['bookingId','conversationId','userId','healthFormId','inviteId','blockId','postId','taskId'] LOOP
    IF previous ? k THEN old_patch:=old_patch||jsonb_build_object(k,previous->k); END IF;
    IF current ? k THEN new_patch:=new_patch||jsonb_build_object(k,current->k); END IF;
  END LOOP;
  actor:=COALESCE(NULLIF(current_setting('crm.actor',true),'')::jsonb,'{"type":"SYSTEM_JOB","name":"Legacy writer — identity unavailable"}'::jsonb);
  request_id:=COALESCE(NULLIF(current_setting('crm.request_id',true),''),gen_random_uuid()::text);
  action:=lower(TG_ARGV[0])||'.'||lower(TG_OP);
  IF TG_TABLE_NAME='bookings' AND TG_OP='UPDATE' AND new_patch ? 'status' THEN action:='booking.status_changed';
  ELSIF TG_TABLE_NAME='bookings' AND TG_OP='UPDATE' AND (new_patch ? 'preferredDate' OR new_patch ? 'preferredTime') THEN action:='booking.rescheduled'; END IF;
  entity_id:=COALESCE(current->>'id',previous->>'id');
  INSERT INTO public.crm_audit_events (id,"occurredAt","actorType","actorId","actorEmail","actorName","actorDevBadge",action,"entityType","entityId","requestId",source,before,after,"previousVersion","newVersion")
  VALUES ('evt_'||gen_random_uuid()::text,clock_timestamp(),COALESCE(actor->>'type','SYSTEM_JOB'),actor->>'id',actor->>'email',actor->>'name',COALESCE((actor->>'devBadge')::boolean,false),action,TG_ARGV[0],entity_id,request_id,COALESCE(NULLIF(current_setting('crm.action',true),''),'database'),public.crm_redact(old_patch),public.crm_redact(new_patch),(previous->>'version')::int,(current->>'version')::int);
  IF TG_OP='DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END; $$;

