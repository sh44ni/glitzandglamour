const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const {run}=require('./environment.cjs');
const baseline=JSON.parse(fs.readFileSync(path.join(run,'baseline-lint.json'))),candidate=JSON.parse(fs.readFileSync(path.join(run,'candidate-lint.json')));
const relative=p=>p.replaceAll('\\','/').replace(/^.*?\/(?:glitzandglamourmvp|seo-remediation-baseline|seo-remediation-preview)\//,'');
// React diagnostics embed absolute worktree paths and source excerpts. Compare
// their semantic message, retaining occurrence counts, without location noise.
const semantic=message=>message.split(/\n\n[A-Za-z]:[\\/]/)[0];
const key=(file,m)=>JSON.stringify([relative(file).replace('src/app/reviews/ReviewsClient.tsx','src/app/reviews/page.tsx'),m.ruleId,m.severity,semantic(m.message)]);
const counts=new Map();for(const f of baseline)for(const m of f.messages)counts.set(key(f.filePath,m),(counts.get(key(f.filePath,m))||0)+1);
const added=[];for(const f of candidate)for(const m of f.messages){const k=key(f.filePath,m),n=counts.get(k)||0;if(n)counts.set(k,n-1);else added.push({file:relative(f.filePath),line:m.line,rule:m.ruleId,severity:m.severity,message:m.message});}
const total=a=>a.reduce((r,f)=>({errors:r.errors+f.errorCount,warnings:r.warnings+f.warningCount}),{errors:0,warnings:0});const result={baseline:total(baseline),candidate:total(candidate),newDiagnostics:added,passes:added.length===0,legacyDiagnosticsPolicy:'Existing diagnostics may remain; all new diagnostic occurrences fail. Moved reviews client compared with its original page.'};fs.writeFileSync(path.join(run,'lint-comparison.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({baseline:result.baseline,candidate:result.candidate,newDiagnostics:added.slice(0,30),addedCount:added.length},null,2));assert.equal(added.length,0,'New lint diagnostics');
