import fs from 'node:fs';
import nextConfig from '../../next.config';
import { SERVICES_DETAILED } from '../../src/data/servicesDetailed';
import { SPECIAL_EVENTS_DETAILED } from '../../src/data/specialEventsDetailed';
const file='artifacts/seo-remediation/2026-12-01/url-inventory.json';
async function main(){const inventory=JSON.parse(fs.readFileSync(file,'utf8'));inventory.allDeclaredAliases=[...SERVICES_DETAILED.flatMap(s=>s.aliases.map(alias=>({source:'/services/'+alias,destination:'/services/'+s.slug}))),...SPECIAL_EVENTS_DETAILED.flatMap(e=>e.aliases.map(alias=>({source:'/special-events/'+alias,destination:'/special-events/'+e.slug})))];inventory.configuredRedirects=await nextConfig.redirects?.();inventory.consolidationRedirects=inventory.configuredRedirects.filter((r:{source:string})=>r.source.startsWith('/blogs/')||r.source==='/service-areas/san-marcos-ca'||['prom-homecoming','bridal-showers-bachelorettes','baby-showers','corporate-gala','photo-video-shoots'].some(s=>r.source==='/special-events/'+s));fs.writeFileSync(file,JSON.stringify(inventory,null,2));console.log('Frozen',inventory.allDeclaredAliases.length,'declared aliases;',inventory.consolidationRedirects.length,'consolidations');}
main();
