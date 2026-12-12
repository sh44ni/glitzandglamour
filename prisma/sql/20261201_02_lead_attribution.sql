-- Additive and idempotent. Apply before deploying the new application.
-- Retain these nullable fields when rolling application code back.
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "analyticsAttribution" JSONB;
ALTER TABLE "special_event_inquiries" ADD COLUMN IF NOT EXISTS "analyticsAttribution" JSONB;
