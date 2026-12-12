-- Additive CRM foundation. Apply through the controlled release process, never from a website build.
-- AlterTable
ALTER TABLE "admin_users" ADD COLUMN     "authVersion" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "devBadge" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "emailVerifiedAt" TIMESTAMPTZ(6),
ADD COLUMN     "lastLoginAt" TIMESTAMPTZ(6),
ADD COLUMN     "passwordSetAt" TIMESTAMPTZ(6),
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'PENDING_SETUP',
ALTER COLUMN "passwordHash" DROP NOT NULL;

-- AlterTable
ALTER TABLE "block_logs" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "blocked_dates" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "blog_comments" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "blog_posts" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "booking_consents" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "bookings" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "chat_conversations" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "chat_messages" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "client_blocks" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "contract_audit_logs" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "contract_signing_invites" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "customer_notes" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "discount_codes" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "gallery_images" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "guest_review_links" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "health_form_logs" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "health_forms" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "loyalty_cards" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "manual_blocks" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "push_campaigns" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "referrals" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "review_tokens" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "reviews" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "service_categories" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "slider_images" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "sms_campaign_recipients" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "sms_campaigns" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_categories" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_client_contracts" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_clients" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_gallery_photos" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_hero" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_hero_images" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_inquiries" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "special_event_services" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "staff_booking_logs" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "stamps" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "task_updates" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "tasks" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "crm_admin_sessions" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "csrfHash" TEXT NOT NULL,
    "authVersion" INTEGER NOT NULL,
    "rememberDevice" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "idleExpiresAt" TIMESTAMPTZ(6) NOT NULL,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "reauthenticatedAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revokedAt" TIMESTAMPTZ(6),
    "device" TEXT,

    CONSTRAINT "crm_admin_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_auth_challenges" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "flowHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "verifiedAt" TIMESTAMPTZ(6),
    "consumedAt" TIMESTAMPTZ(6),
    "supersededAt" TIMESTAMPTZ(6),
    "grantHash" TEXT,
    "grantExpiresAt" TIMESTAMPTZ(6),
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_auth_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_rate_limits" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetsAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "crm_rate_limits_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "crm_audit_events" (
    "id" TEXT NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT,
    "actorEmail" TEXT,
    "actorName" TEXT,
    "actorDevBadge" BOOLEAN NOT NULL DEFAULT false,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "previousVersion" INTEGER,
    "newVersion" INTEGER,

    CONSTRAINT "crm_audit_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_activity_events" (
    "id" TEXT NOT NULL,
    "occurredAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorType" TEXT NOT NULL,
    "actorId" TEXT,
    "actorEmail" TEXT,
    "actorName" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "requestId" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'INFO',
    "summary" TEXT NOT NULL,
    "metadata" JSONB,
    "sourceKey" TEXT,

    CONSTRAINT "crm_activity_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_notification_deliveries" (
    "id" TEXT NOT NULL,
    "adminId" TEXT,
    "challengeId" TEXT,
    "jobId" TEXT,
    "type" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'QUEUED',
    "trackingId" TEXT,
    "errorCode" TEXT,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "crm_notification_deliveries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_outbox_jobs" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "dedupeKey" TEXT NOT NULL,
    "payloadEncrypted" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "runAfter" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(6),
    "leaseUntil" TIMESTAMPTZ(6),
    "leaseOwner" TEXT,
    "actor" JSONB NOT NULL,
    "requestId" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "crm_outbox_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "crm_idempotency_records" (
    "id" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'PROCESSING',
    "response" JSONB,
    "statusCode" INTEGER,
    "expiresAt" TIMESTAMPTZ(6) NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "crm_idempotency_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "crm_admin_sessions_tokenHash_key" ON "crm_admin_sessions"("tokenHash");

-- CreateIndex
CREATE INDEX "crm_admin_sessions_adminId_revokedAt_idx" ON "crm_admin_sessions"("adminId", "revokedAt");

-- CreateIndex
CREATE UNIQUE INDEX "crm_auth_challenges_grantHash_key" ON "crm_auth_challenges"("grantHash");

-- CreateIndex
CREATE INDEX "crm_auth_challenges_adminId_purpose_createdAt_idx" ON "crm_auth_challenges"("adminId", "purpose", "createdAt");

-- CreateIndex
CREATE INDEX "crm_audit_events_entityType_entityId_occurredAt_id_idx" ON "crm_audit_events"("entityType", "entityId", "occurredAt", "id");

-- CreateIndex
CREATE INDEX "crm_audit_events_occurredAt_id_idx" ON "crm_audit_events"("occurredAt", "id");

-- CreateIndex
CREATE INDEX "crm_audit_events_actorId_occurredAt_idx" ON "crm_audit_events"("actorId", "occurredAt");

-- CreateIndex
CREATE INDEX "crm_audit_events_requestId_idx" ON "crm_audit_events"("requestId");

-- CreateIndex
CREATE UNIQUE INDEX "crm_activity_events_sourceKey_key" ON "crm_activity_events"("sourceKey");

-- CreateIndex
CREATE INDEX "crm_activity_events_occurredAt_id_idx" ON "crm_activity_events"("occurredAt", "id");

-- CreateIndex
CREATE INDEX "crm_activity_events_actorId_occurredAt_idx" ON "crm_activity_events"("actorId", "occurredAt");

-- CreateIndex
CREATE INDEX "crm_activity_events_requestId_idx" ON "crm_activity_events"("requestId");

-- CreateIndex
CREATE UNIQUE INDEX "crm_notification_deliveries_jobId_key" ON "crm_notification_deliveries"("jobId");

-- CreateIndex
CREATE INDEX "crm_notification_deliveries_adminId_createdAt_idx" ON "crm_notification_deliveries"("adminId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "crm_outbox_jobs_dedupeKey_key" ON "crm_outbox_jobs"("dedupeKey");

-- CreateIndex
CREATE INDEX "crm_outbox_jobs_state_runAfter_idx" ON "crm_outbox_jobs"("state", "runAfter");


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

CREATE TRIGGER crm_version BEFORE UPDATE ON "users" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "users" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('User');
CREATE TRIGGER crm_version BEFORE UPDATE ON "service_categories" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "service_categories" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ServiceCategory');
CREATE TRIGGER crm_version BEFORE UPDATE ON "services" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "services" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Service');
CREATE TRIGGER crm_version BEFORE UPDATE ON "bookings" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "bookings" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Booking');
CREATE TRIGGER crm_version BEFORE UPDATE ON "staff_booking_logs" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "staff_booking_logs" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('StaffBookingLog');
CREATE TRIGGER crm_version BEFORE UPDATE ON "review_tokens" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "review_tokens" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ReviewToken');
CREATE TRIGGER crm_version BEFORE UPDATE ON "guest_review_links" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "guest_review_links" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('GuestReviewLink');
CREATE TRIGGER crm_version BEFORE UPDATE ON "discount_codes" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "discount_codes" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('DiscountCode');
CREATE TRIGGER crm_version BEFORE UPDATE ON "loyalty_cards" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "loyalty_cards" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('LoyaltyCard');
CREATE TRIGGER crm_version BEFORE UPDATE ON "referrals" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "referrals" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Referral');
CREATE TRIGGER crm_version BEFORE UPDATE ON "stamps" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "stamps" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Stamp');
CREATE TRIGGER crm_version BEFORE UPDATE ON "reviews" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "reviews" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Review');
CREATE TRIGGER crm_version BEFORE UPDATE ON "slider_images" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "slider_images" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SliderImage');
CREATE TRIGGER crm_version BEFORE UPDATE ON "gallery_images" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "gallery_images" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('GalleryImage');
CREATE TRIGGER crm_version BEFORE UPDATE ON "customer_notes" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "customer_notes" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('CustomerNote');
CREATE TRIGGER crm_version BEFORE UPDATE ON "chat_conversations" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "chat_conversations" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ChatConversation');
CREATE TRIGGER crm_version BEFORE UPDATE ON "chat_messages" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "chat_messages" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ChatMessage');
CREATE TRIGGER crm_version BEFORE UPDATE ON "blog_posts" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "blog_posts" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('BlogPost');
CREATE TRIGGER crm_version BEFORE UPDATE ON "blog_comments" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "blog_comments" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('BlogComment');
CREATE TRIGGER crm_version BEFORE UPDATE ON "contract_signing_invites" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "contract_signing_invites" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ContractSigningInvite');
CREATE TRIGGER crm_version BEFORE UPDATE ON "contract_audit_logs" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "contract_audit_logs" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ContractAuditLog');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_clients" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_clients" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventClient');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_client_contracts" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_client_contracts" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventClientContract');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_categories" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_categories" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventCategory');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_services" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_services" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventService');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_hero" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_hero" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventHero');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_hero_images" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_hero_images" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventHeroImage');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_gallery_photos" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_gallery_photos" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventGalleryPhoto');
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_inquiries" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_inquiries" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventInquiry');
CREATE TRIGGER crm_version BEFORE UPDATE ON "health_forms" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "health_forms" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('HealthForm');
CREATE TRIGGER crm_version BEFORE UPDATE ON "health_form_logs" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "health_form_logs" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('HealthFormLog');
CREATE TRIGGER crm_version BEFORE UPDATE ON "client_blocks" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "client_blocks" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ClientBlock');
CREATE TRIGGER crm_version BEFORE UPDATE ON "block_logs" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "block_logs" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('BlockLog');
CREATE TRIGGER crm_version BEFORE UPDATE ON "booking_consents" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "booking_consents" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('BookingConsent');
CREATE TRIGGER crm_version BEFORE UPDATE ON "sms_campaigns" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "sms_campaigns" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SmsCampaign');
CREATE TRIGGER crm_version BEFORE UPDATE ON "sms_campaign_recipients" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "sms_campaign_recipients" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SmsCampaignRecipient');
CREATE TRIGGER crm_version BEFORE UPDATE ON "blocked_dates" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "blocked_dates" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('BlockedDate');
CREATE TRIGGER crm_version BEFORE UPDATE ON "manual_blocks" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "manual_blocks" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ManualBlock');
CREATE TRIGGER crm_version BEFORE UPDATE ON "push_campaigns" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "push_campaigns" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('PushCampaign');
CREATE TRIGGER crm_version BEFORE UPDATE ON "tasks" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "tasks" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('Task');
CREATE TRIGGER crm_version BEFORE UPDATE ON "task_updates" FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "task_updates" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('TaskUpdate');
CREATE UNIQUE INDEX crm_admin_email_normalized ON admin_users (lower(trim(email)));
