const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {repo,artifacts}=require('./environment.cjs');const [id]=process.argv.slice(2);const file=path.join(repo,'docs/crm-separation/gates.json'),register=JSON.parse(fs.readFileSync(file)),gate=register.gates.find(g=>g.id===id);assert(gate,'Unknown gate');
for(const parent of gate.dependsOn)assert.equal(register.gates.find(g=>g.id===parent).local?.status,'PASS','Previous local gate must pass first');
const evidenceFile=path.join(artifacts,id.toLowerCase()+'.json'),evidence=JSON.parse(fs.readFileSync(evidenceFile));assert.equal(evidence.gate,id);assert.equal(evidence.scope,'LOCAL');assert.equal(evidence.result,'PASS');
register.mode='LOCAL_IMPLEMENTATION_ONLY';register.rule='Local scope is authorized by the December 10 instruction. Each local gate must pass before the next local phase. Deployment, production email, DNS and production verification remain deferred; local passes do not pass rollout gates.';
gate.status='LOCAL_PASS_ROLLOUT_PENDING';gate.local={status:'PASS',verifiedAt:evidence.at,evidence:'artifacts/crm-local/'+id.toLowerCase()+'.json'};gate.rollout={status:'NOT_RUN',requirements:gate.criteria};
fs.writeFileSync(file,JSON.stringify(register,null,2)+'\n');console.log(id+' local verification recorded; rollout remains NOT_RUN');
