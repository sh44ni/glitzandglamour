CREATE TABLE "special_event_inquiry_comments" (
    "id" TEXT NOT NULL,
    "inquiryId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "authorEmail" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "version" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "special_event_inquiry_comments_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "special_event_inquiry_comments_inquiryId_fkey" FOREIGN KEY ("inquiryId")
        REFERENCES "special_event_inquiries"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "special_event_inquiry_comments_inquiryId_createdAt_id_idx"
    ON "special_event_inquiry_comments"("inquiryId", "createdAt", "id");
CREATE TRIGGER crm_version BEFORE UPDATE ON "special_event_inquiry_comments"
    FOR EACH ROW EXECUTE FUNCTION crm_bump_version();
CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "special_event_inquiry_comments"
    FOR EACH ROW EXECUTE FUNCTION crm_capture_change('SpecialEventInquiryComment');
GRANT SELECT, INSERT ON "special_event_inquiry_comments" TO glitz_crm_app;
