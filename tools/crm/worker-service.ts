// VPS worker entry point; configuration is supplied by the service manager.
// This file is never invoked by a website build or a Vercel function.
import {runOneJob} from '../../src/lib/crm/worker';
import {enqueue} from '../../src/lib/crm/outbox';
import {crmConfig} from '../../src/lib/crm/config';
async function main(){crmConfig();for(;;){await enqueue('REVIEW_SYNC',{}, {dedupeKey:'daily-review-sync:'+new Date().toISOString().slice(0,10)});await runOneJob();await new Promise(resolve=>setTimeout(resolve,1000));}}
main().catch(()=>{console.error('CRM worker stopped; inspect redacted activity and service health');process.exit(1);});
