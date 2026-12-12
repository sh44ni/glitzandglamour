const assert=require('node:assert/strict'),{PrismaClient}=require('@prisma/client');
const target=new URL(process.env.DATABASE_URL||'invalid:');assert.equal(target.hostname,'127.0.0.1');assert.equal(target.port,'55433');assert.equal(target.pathname,'/glitz_crm_fixture');
const db=new PrismaClient();db.crmRateLimit.deleteMany().finally(()=>db.$disconnect()).then(()=>process.exit(0),()=>process.exit(1));
