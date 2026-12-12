import {runOneJob} from '../../src/lib/crm/worker';
import {localCrm} from '../../src/lib/crm/config';
import {enqueue} from '../../src/lib/crm/outbox';
if(!localCrm())throw new Error('This runner is for local fixtures only');
async function main(){for(;;){await enqueue('REVIEW_SYNC',{}, {dedupeKey:'daily-review-sync:'+new Date().toISOString().slice(0,10)});await runOneJob();await new Promise(resolve=>setTimeout(resolve,1000));}}
main().catch(()=>{console.error('Local notification worker failed');process.exit(1);});
