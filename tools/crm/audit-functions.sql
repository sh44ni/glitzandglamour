-- Ledger writes share the business transaction. Security-definer functions use
-- qualified tables and a fixed search path; request values are data, not SQL.
CREATE FUNCTION crm_bump_version() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (to_jsonb(NEW) - 'version' - 'updatedAt') IS DISTINCT FROM (to_jsonb(OLD) - 'version' - 'updatedAt') THEN
    NEW.version := OLD.version + 1;
  ELSE NEW.version := OLD.version;
  END IF;
  RETURN NEW;
END; $$;

CREATE FUNCTION crm_redact(payload jsonb) RETURNS jsonb LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE k text; v jsonb; output jsonb := '{}'::jsonb; str text;
BEGIN
  IF payload IS NULL THEN RETURN NULL; END IF;
  FOR k,v IN SELECT * FROM jsonb_each(payload) LOOP
    IF k ~* '(password|token|secret|health|medication|allerg|emergency|signature|consent.*data|payload|^data$|^diff$|^content$|^text$|^notes$|attachments|inspo|phone|latitude|longitude|Ip$|UserAgent)' THEN
      output := output || jsonb_build_object(k, CASE WHEN v = 'null'::jsonb THEN 'null'::jsonb ELSE '"[restricted]"'::jsonb END);
    ELSIF k ~* 'email' AND jsonb_typeof(v)='string' THEN
      str := v #>> '{}'; output := output || jsonb_build_object(k,left(str,1)||'***@'||split_part(str,'@',2));
    ELSIF jsonb_typeof(v)='string' AND length(v #>> '{}')>500 THEN
      output := output || jsonb_build_object(k,left(v #>> '{}',500)||' [truncated]');
    ELSE output := output || jsonb_build_object(k,v);
    END IF;
  END LOOP;
  RETURN output;
END; $$;

CREATE FUNCTION crm_capture_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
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

CREATE FUNCTION crm_immutable_ledger() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'CRM history is append-only' USING ERRCODE='42501'; END; $$;
CREATE TRIGGER crm_audit_immutable BEFORE UPDATE OR DELETE ON crm_audit_events FOR EACH ROW EXECUTE FUNCTION crm_immutable_ledger();
CREATE TRIGGER crm_activity_immutable BEFORE UPDATE OR DELETE ON crm_activity_events FOR EACH ROW EXECUTE FUNCTION crm_immutable_ledger();
