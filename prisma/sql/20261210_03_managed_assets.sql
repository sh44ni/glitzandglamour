CREATE TABLE "crm_managed_assets" ("id" TEXT PRIMARY KEY,"storageKey" TEXT NOT NULL,"contentType" TEXT NOT NULL,"version" INTEGER NOT NULL DEFAULT 0,"updatedAt" TIMESTAMPTZ(6) NOT NULL);
CREATE TRIGGER crm_version BEFORE UPDATE ON crm_managed_assets FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON crm_managed_assets FOR EACH ROW EXECUTE FUNCTION crm_capture_change('ManagedAsset');
