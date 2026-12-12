const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {repo}=require('./environment.cjs');
const target='A:/Glitz/seo-remediation-preview';
if(path.resolve(target)===path.resolve(repo))throw Error('Preview cannot replace workspace');
const files=cp.execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:repo,encoding:'utf8'}).split('\0').filter(Boolean);
for(const file of files){
 if(!/^(src\/|public\/|prisma\/|tools\/seo-remediation\/)|^(package(-lock)?\.json|next\.config\.ts|tsconfig\.json|eslint\.config\.mjs|postcss\.config\.mjs)$/.test(file))continue;
 const from=path.join(repo,file),to=path.resolve(target,file);
 if(!to.startsWith(path.resolve(target)+path.sep))throw Error('Preview boundary');
 if(fs.existsSync(from)){fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);}else if(fs.existsSync(to))fs.unlinkSync(to);
}
for(const dir of ['src/lib/seo'])if(fs.existsSync(path.join(repo,dir)))fs.cpSync(path.join(repo,dir),path.join(target,dir),{recursive:true});
// Phase builds use the separately recorded tsc result; the final G6 build checks types itself.
if(process.argv[2]!=='final'){
 const file=path.join(target,'next.config.ts');let text=fs.readFileSync(file,'utf8');text=text.replace('const nextConfig: NextConfig = {','const nextConfig: NextConfig = {\n  typescript: { ignoreBuildErrors: true },');fs.writeFileSync(file,text);
}
console.log('Preview synchronized; production env files excluded');
