const fs=require('node:fs'),path=require('node:path');const {run}=require('./environment.cjs');const {complete}=require('./gate-log.cjs');
const unit=JSON.parse(fs.readFileSync(path.join(run,'measurement-results.json'))),browser=JSON.parse(fs.readFileSync(path.join(run,'measurement-browser.json'))),baseline=JSON.parse(fs.readFileSync(path.join(run,'baseline-six-second-counterexample.json')));
if(unit.passed!==9||browser.cases.length!==5||baseline.baselinePass!==false)throw Error('Measurement evidence incomplete');
const write=(name,data)=>fs.writeFileSync(path.join(run,name),JSON.stringify(data,null,2));
write('visit-ingestion-assertions.json',{cases:unit.cases.filter(x=>/PostgreSQL|HTTP|offline/.test(x)),browserVisits:browser.cases.slice(0,3),database:'disposable PostgreSQL, actual atomic SQL and HTTP route'});
write('lifecycle-timelines.json',{source:'measurement-checks.ts fake clock and real Chrome measurement-browser.cjs',cases:unit.cases.slice(0,5),browser:browser.cases,baseline});
write('captured-mock-requests.json',{adapter:'explicit; external collector stubbed',unitEvents:unit.ga,browser:browser.cases,accountAcceptance:'E1 pending; no production external mode enabled'});
write('consent-and-compatibility-results.json',{unit:unit.cases.filter(x=>/unknown|storage|legacy|allowlist|queue/.test(x)),browser:browser.cases[3],amendment:'contracts-P4.json; nullable entry context columns applied only to fixture'});
complete('G4',[
 'Passive 2s and 6s Chrome exits each create one identified row; within-TTL offline recovery reuses ID. Actual baseline six-second visit emits no start.',
 'Actual PostgreSQL concurrent/reordered upserts preserve greatest duration and one row; lifecycle replay and Strict Mode preserve IDs.',
 'Real Next Link A-B-A creates 3 rows/3 explicit invocations. Fake-clock BFCache/visibility/query-only/two-tab cases preserve identity, engagement and original attribution.',
 'Unknown/denied/revoked suppress collection; Chrome grant/revoke passes; blocked storage, 50-item queue, expiry and offline drop behavior pass.',
 'Malformed durations reject, conflicting ownership returns409, legacy duration returns202 without update; sanitized allowlist strips private input.',
 'Explicit adapter config disables initial automatic page view; 1 invocation per passive visit and 3 for SPA A-B-A with original public context. External history configuration remains E1 pending.'
],['P4-build-final.log','P4-types.log','P4-lint.log','measurement-results.json','measurement-browser.json','visit-ingestion-assertions.json','lifecycle-timelines.json','captured-mock-requests.json','consent-and-compatibility-results.json','P4-schema.log','baseline-six-second-counterexample.json'],'A:/Glitz/seo-remediation-preview');
