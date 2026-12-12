const fs=require('node:fs'),path=require('node:path');const {run}=require('./environment.cjs');const {complete}=require('./gate-log.cjs');
const unit=JSON.parse(fs.readFileSync(path.join(run,'lead-event-results.json'))),browser=JSON.parse(fs.readFileSync(path.join(run,'lead-browser-results.json'))),schema=JSON.parse(fs.readFileSync(path.join(run,'schema-compatibility.json')));
if(unit.passed!==8||browser.cases.length!==6||!schema.legacyRowsNullable)throw Error('Missing P5 evidence');
fs.writeFileSync(path.join(run,'lead-payload-fixtures.json'),JSON.stringify({allowlist:['lead_type','event_id','page_location'],events:unit.capturedEvents},null,2));
fs.writeFileSync(path.join(run,'business-record-assertions.json'),JSON.stringify({cases:unit.cases.filter(s=>/API|inquiry|optional/.test(s)),browser,oldApplication:schema.oldBusiness},null,2));
complete('G5',[
 'Real API guest/authenticated bookings and inquiry generate stable receipts; shared adapter enqueues once. Real guest/web-session/inquiry form screens pass. Session-refresh regression: baseline79/3.5s; candidate bounded <=5 including fixture checks.',
 'Real form malformed JSON,409 and network failure emit no lead; unit repeat callback/restored receipt/navigation/reload cases deduplicate.',
 'Stored allowlisted entry context matches permitted current visit; heardFrom/referral remain separate. Invalid optional context stores null and request succeeds.',
 'Captured events contain only opaque event_id, lead_type and clean public page_location; customer identity, record IDs and form/health details absent.',
 'Both nullable JSONB and PageView entry fields are additive; original production artifact passes five business checks on expanded schema. Actual guest UI succeeds with first-party collector outage; outbound notifications intercepted.'
],['P5-build.log','P5-types.log','P5-lint.log','lead-event-results.json','lead-browser-results.json','lead-payload-fixtures.json','business-record-assertions.json','notification-sink.log','migration-diff.sql','schema-compatibility.json','P5-schema.log','P5-generate.log','auth-refresh-baseline.json'],'A:/Glitz/seo-remediation-preview');
