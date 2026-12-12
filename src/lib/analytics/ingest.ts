import type { PrismaClient } from '@prisma/client';
import { CAMPAIGN_KEYS, type Visit } from './contract';

/** One atomic upsert also handles exit-before-start and concurrent retries. */
export async function ingestVisit(db: PrismaClient, visit: Visit): Promise<boolean> {
  const c=visit.campaign;const query=new URLSearchParams();for(const key of CAMPAIGN_KEYS)if(c[key])query.set(key,c[key]!);
  const rows=await db.$queryRaw<{id:string}[]>`
    INSERT INTO "page_views" ("id","path","sessionId","referrer","referrerHost","entryPath","entryReferrer","device","queryString","utmSource","utmMedium","utmCampaign","utmTerm","utmContent","createdAt","duration")
    VALUES (${visit.pageViewId},${visit.path},${visit.sessionId},${visit.referrer},${visit.referrer?new URL(visit.referrer).host:null},${visit.entryPath},${visit.entryReferrer},${visit.device},${query.toString().slice(0,800)||null},${c.utm_source||null},${c.utm_medium||null},${c.utm_campaign||null},${c.utm_term||null},${c.utm_content||null},${new Date(visit.startedAt)},${visit.duration??null})
    ON CONFLICT ("id") DO UPDATE SET "duration" = CASE WHEN EXCLUDED."duration" IS NULL THEN "page_views"."duration" ELSE GREATEST(COALESCE("page_views"."duration",0), EXCLUDED."duration") END
    WHERE "page_views"."sessionId"=EXCLUDED."sessionId" AND "page_views"."path"=EXCLUDED."path"
    RETURNING "id"`;
  return rows.length===1;
}
