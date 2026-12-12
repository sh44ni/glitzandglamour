const {spawn,execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const {repo,artifacts,environment}=require('./environment.cjs');
const children=[];const env=environment();fs.mkdirSync(artifacts,{recursive:true});
function launch(label,args){const log=fs.openSync(path.join(artifacts,label+'.log'),'w');const child=spawn(process.execPath,args,{cwd:repo,env:environment({DATABASE_URL:'postgresql://glitz_crm_runtime:local_runtime_fixture_only@127.0.0.1:55433/glitz_crm_fixture?schema=public'}),stdio:['ignore',log,log],windowsHide:true});children.push(child);child.on('exit',code=>{fs.closeSync(log);if(code)console.error(label+' stopped; see its local log.');});}
async function main(){
 execFileSync(process.execPath,['tools/crm/setup-local.cjs'],{cwd:repo,env,stdio:'inherit'});
 const mode=process.argv.includes('--production')?'start':'dev';
 launch('local-core',['tools/crm/next.cjs','core',mode]);launch('local-web',['tools/crm/next.cjs','web',mode]);launch('local-worker',['node_modules/tsx/dist/cli.mjs','tools/crm/worker.ts']);launch('local-mailbox',['tools/crm/local-mailbox.cjs']);
 console.log('LOCAL TEST DATA ONLY\nWebsite: http://127.0.0.1:3410\nCRM setup: http://localhost:3411/admin/setup\nTest mailbox: http://localhost:3412\nPress Ctrl+C to stop these local Node processes. PostgreSQL fixture is preserved.');
}
function stop(code=0){for(const child of children)if(child.exitCode===null){if(process.platform==='win32')try{execFileSync('taskkill',['/PID',String(child.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});}catch{}else child.kill('SIGTERM');}process.exit(code);}
process.on('SIGINT',()=>stop());process.on('SIGTERM',()=>stop());
main().catch(error=>{console.error('Local preview could not start:',error.message);stop(1);});
