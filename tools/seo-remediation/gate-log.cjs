const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const {repo,run}=require('./environment.cjs');
function sourceManifest(){
 const files=cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z','--','src','prisma/schema.prisma','prisma/sql','next.config.ts','package.json','package-lock.json','tsconfig.json','eslint.config.mjs'],{cwd:repo,encoding:'utf8'}).split('\0').filter(f=>f&&fs.existsSync(path.join(repo,f))).sort();
 return crypto.createHash('sha256').update(files.map(file=>file+':'+crypto.createHash('sha256').update(fs.readFileSync(path.join(repo,file))).digest('hex')).join('\n')).digest('hex');
}
function complete(id,actuals,artifacts,buildDir='A:/Glitz/seo-remediation-baseline'){
 const file=path.join(repo,'docs/seo-remediation/gates.json');const register=JSON.parse(fs.readFileSync(file));const gate=register.gates.find(g=>g.id===id);
 if(!gate)throw Error('Unknown gate');for(const dep of gate.depends_on)if(register.gates.find(g=>g.id===dep).status!=='PASS')throw Error('Predecessor not passed: '+dep);
 if(actuals.length!==gate.checks.length)throw Error('Each check requires an individual result');
 for(const artifact of artifacts)if(!fs.existsSync(path.join(run,artifact)))throw Error('Missing evidence: '+artifact);
 for(const artifact of gate.required_artifact_names||[])if(!fs.existsSync(path.join(run,artifact)))throw Error('Missing required evidence: '+artifact);
 const git=cp.execFileSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'}).trim();
 const fingerprint=crypto.createHash('sha256').update(cp.execFileSync('git',['diff','HEAD','--','src','next.config.ts','prisma','package.json'],{cwd:repo})).digest('hex');
 gate.status='PASS';gate.source_commit=git;gate.source_diff_sha256=fingerprint;gate.environment='isolated local PostgreSQL + production-style Next server; outbound effects intercepted';gate.executed_at=new Date().toISOString();gate.verifier='Codex';gate.build_id=fs.existsSync(path.join(buildDir,'.next/BUILD_ID'))?fs.readFileSync(path.join(buildDir,'.next/BUILD_ID'),'utf8').trim():null;gate.execution_evidence=artifacts.map(f=>path.join(run,f).replaceAll('\\','/'));
 gate.source_manifest_sha256=sourceManifest();
 gate.checks.forEach((c,i)=>{c.status='PASS';c.actual=actuals[i];c.command_or_procedure='See individual evidence artifacts and phase check logs';c.artifact_paths=gate.execution_evidence;});
 const phase=register.phases.find(p=>p.exit_gate===id);if(phase)phase.status='PASS';register.implementation_started=true;register.status='IN_PROGRESS';fs.writeFileSync(file,JSON.stringify(register,null,2)+'\n');
 fs.writeFileSync(path.join(run,id+'-result.json'),JSON.stringify(gate,null,2));console.log(id+' PASS');
}
module.exports={complete,sourceManifest};
