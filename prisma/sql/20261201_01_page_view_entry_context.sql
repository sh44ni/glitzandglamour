-- Additive migration for an existing PostgreSQL database; never resets/baselines tables.
ALTER TABLE "page_views" ADD COLUMN IF NOT EXISTS "entryPath" TEXT;
ALTER TABLE "page_views" ADD COLUMN IF NOT EXISTS "entryReferrer" TEXT;
