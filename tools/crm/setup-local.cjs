const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {repo,environment}=require('./environment.cjs');
const env=environment();
const run=(command,args,options={})=>cp.execFileSync(command,args,{cwd:repo,env,stdio:'pipe',...options});
async function main(){
  const container='glitz-crm-local-db';
  let info;try{info=JSON.parse(run('docker',['inspect',container]))[0];}catch{
    run('docker',['run','-d','--name',container,'--label','com.glitz.fixture=crm-local','-p','127.0.0.1:55433:5432','-e','POSTGRES_USER=glitz_crm','-e','POSTGRES_PASSWORD=local_fixture_only','-e','POSTGRES_DB=glitz_crm_fixture','postgres:16-alpine']);
    info=JSON.parse(run('docker',['inspect',container]))[0];
  }
  const bindings=info.HostConfig.PortBindings['5432/tcp'];assert(bindings.some(p=>p.HostIp==='127.0.0.1'&&p.HostPort==='55433'),'Fixture port must bind only loopback');
  if(!info.State.Running)run('docker',['start',container]);
  let ready=false;for(let attempt=0;attempt<40;attempt++){try{run('docker',['exec',container,'pg_isready','-U','glitz_crm','-d','glitz_crm_fixture']);ready=true;break;}catch{await new Promise(r=>setTimeout(r,500));}}assert(ready,'Local PostgreSQL did not become ready');
  // This path is exclusively for disposable local fixtures. Production uses
  // reviewed additive SQL migrations and a separately owned migration role.
  run(process.execPath,['node_modules/prisma/build/index.js','db','push','--skip-generate'],{stdio:'inherit'});
  let sql=fs.readFileSync(path.join(__dirname,'audit-functions.sql'),'utf8').replaceAll('CREATE FUNCTION ','CREATE OR REPLACE FUNCTION ');
  sql=sql.replace('CREATE TRIGGER crm_audit_immutable','DROP TRIGGER IF EXISTS crm_audit_immutable ON crm_audit_events;\nCREATE TRIGGER crm_audit_immutable').replace('CREATE TRIGGER crm_activity_immutable','DROP TRIGGER IF EXISTS crm_activity_immutable ON crm_activity_events;\nCREATE TRIGGER crm_activity_immutable');
  sql+='\n'+fs.readFileSync(path.join(repo,'prisma/sql/20261210_02_crm_parent_history.sql'),'utf8');
  for(const model of JSON.parse(fs.readFileSync(path.join(repo,'packages/contracts/audited-models.json')))){
    assert(/^[a-z_]+$/.test(model.table)&&/^\w+$/.test(model.name));
    sql+=`\nDROP TRIGGER IF EXISTS crm_version ON "${model.table}"; DROP TRIGGER IF EXISTS crm_audit ON "${model.table}"; CREATE TRIGGER crm_version BEFORE UPDATE ON "${model.table}" FOR EACH ROW EXECUTE FUNCTION crm_bump_version(); CREATE TRIGGER crm_audit AFTER INSERT OR UPDATE OR DELETE ON "${model.table}" FOR EACH ROW EXECUTE FUNCTION crm_capture_change('${model.name}');`;
  }
  sql+=`\nDO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='glitz_crm_runtime') THEN CREATE ROLE glitz_crm_runtime LOGIN PASSWORD 'local_runtime_fixture_only'; END IF; END $$; GRANT CONNECT ON DATABASE glitz_crm_fixture TO glitz_crm_runtime; GRANT USAGE ON SCHEMA public TO glitz_crm_runtime; GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO glitz_crm_runtime; REVOKE UPDATE,DELETE,TRUNCATE ON crm_audit_events,crm_activity_events FROM glitz_crm_runtime;`;
  run('docker',['exec','-i',container,'psql','-U','glitz_crm','-d','glitz_crm_fixture','-v','ON_ERROR_STOP=1'],{input:sql});
  run(process.execPath,['node_modules/tsx/dist/cli.mjs','tools/crm/seed-local.ts'],{stdio:'inherit'});
  console.log('Local fixture ready. Existing local account passwords are preserved.');
}
main().catch(error=>{console.error('Local fixture setup failed:',error.message);process.exitCode=1;});
