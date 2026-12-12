ALTER TABLE "chat_conversations" ADD COLUMN "ownerHash" TEXT;
CREATE TABLE "crm_upload_grants" (
 "id" TEXT PRIMARY KEY,"tokenHash" TEXT NOT NULL UNIQUE,"ownerHash" TEXT NOT NULL,"userId" TEXT,
 "fileSize" INTEGER NOT NULL,"contentType" TEXT NOT NULL,"expiresAt" TIMESTAMPTZ(6) NOT NULL,
 "consumedAt" TIMESTAMPTZ(6),"createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "crm_media_assets" (
 "id" TEXT PRIMARY KEY,"storageKey" TEXT NOT NULL UNIQUE,"ownerHash" TEXT,"userId" TEXT,
 "contentType" TEXT NOT NULL,"size" INTEGER NOT NULL,"createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "version" INTEGER NOT NULL DEFAULT 0
);
CREATE TRIGGER crm_version BEFORE UPDATE ON crm_media_assets FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON crm_media_assets FOR EACH ROW EXECUTE FUNCTION crm_capture_change('MediaAsset');
