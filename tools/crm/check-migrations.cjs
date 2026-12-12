const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const {repo,artifacts,environment}=require('./environment.cjs');
async function main(){
 const container='glitz-crm-local-db',name='crm_rehearsal_'+Date.now();assert(/^crm_rehearsal_\d+$/.test(name));
 const docker=args=>cp.execFileSync('docker',['exec',container,...args],{encoding:'utf8'});let created=false;
 try{
  docker(['createdb','-U','glitz_crm',name]);created=true;docker(['pg_restore','-U','glitz_crm','-d',name,'--no-owner','/tmp/crm-p0.dump']);
  const files=fs.readdirSync(path.join(repo,'prisma/sql')).filter(f=>/^202612(10|11)_0[1-4]_/.test(f)).sort();assert.equal(files.length,4);
  for(const file of files)cp.execFileSync('docker',['exec','-i',container,'psql','-U','glitz_crm','-d',name,'-v','ON_ERROR_STOP=1'],{input:fs.readFileSync(path.join(repo,'prisma/sql',file)),stdio:['pipe','pipe','pipe']});
  const url='postgresql://glitz_crm:local_fixture_only@127.0.0.1:55433/'+name;
  const diff=cp.execFileSync(process.execPath,['node_modules/prisma/build/index.js','migrate','diff','--from-url',url,'--to-schema-datamodel','prisma/schema.prisma','--script'],{cwd:repo,env:environment(),encoding:'utf8'});
  // Partial expression indexes are intentionally outside Prisma's schema model.
  const meaningful=diff.split('\n').filter(line=>line.trim()&&!line.trim().startsWith('--')&&!/DROP INDEX.*crm_admin_email_normalized/.test(line));assert.deepEqual(meaningful,[],diff);
  const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),baselineSyntheticDumpRestored:true,additiveMigrations:files,currentSchemaMatches:true,productionAccess:false};fs.writeFileSync(path.join(artifacts,'p7-migrations.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
 }finally{if(created)docker(['dropdb','-U','glitz_crm',name]);}
}
main().catch(error=>{console.error('Local migration rehearsal failed:',error.message);process.exitCode=1;});
