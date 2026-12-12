const fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),assert=require('node:assert/strict');
const {repo,artifacts}=require('./environment.cjs');const target=process.argv[2];assert(['web','core'].includes(target));
const base=path.join(repo,'apps',target),source=path.join(repo,'src'),dest=path.join(base,'src');
fs.mkdirSync(dest,{recursive:true});
// A build view of canonical source avoids maintaining two copies of shared UI.
// Only previously generated files in this exact workspace may be removed.
const manifest=path.join(base,'.generated-files.json');
if(fs.existsSync(manifest))for(const relative of JSON.parse(fs.readFileSync(manifest))){const file=path.resolve(base,relative);assert(file.startsWith(base+path.sep));if(fs.existsSync(file)&&fs.statSync(file).isFile())fs.unlinkSync(file);}
const copied=new Set(),queue=[];
function copy(file){if(copied.has(file)||!fs.existsSync(file)||!fs.statSync(file).isFile())return;copied.add(file);const relative=path.relative(source,file);const external=relative.startsWith('..');assert(!external||file.startsWith(path.join(repo,'packages')+path.sep));const to=external?path.join(base,path.relative(repo,file)):path.join(dest,relative);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(file,to);if(/\.[cm]?[jt]sx?$/.test(file))queue.push(file);}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const app=path.join(source,'app');
for(const file of walk(app)){
 const rel=path.relative(app,file).replaceAll('\\','/'),isApi=rel.startsWith('api/'),isStaff=rel.startsWith('admin/')||rel.startsWith('noremail/'),callback=rel.startsWith('app/auth/callback/');
 if(target==='core'&&(isApi||isStaff||callback||rel==='globals.css'))copy(file);
 if(target==='web'&&!isApi&&!isStaff&&!callback)copy(file);
}
const overrides=path.join(base,'overrides');if(fs.existsSync(overrides))for(const file of walk(overrides))if(/\.[jt]sx?$/.test(file))queue.push(file);
if(target==='core')copy(path.join(source,'middleware.ts'));
while(queue.length){const file=queue.shift(),text=fs.readFileSync(file,'utf8'),ast=ts.createSourceFile(file,text,ts.ScriptTarget.Latest,true);const modules=[];
 function visit(n){if((ts.isImportDeclaration(n)||ts.isExportDeclaration(n))&&n.moduleSpecifier&&ts.isStringLiteral(n.moduleSpecifier))modules.push(n.moduleSpecifier.text);if(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword&&ts.isStringLiteral(n.arguments[0]))modules.push(n.arguments[0].text);ts.forEachChild(n,visit);}visit(ast);
 for(const name of modules){if(!name.startsWith('@/')&&!name.startsWith('.'))continue;const stem=name.startsWith('@/')?path.join(source,name.slice(2)):path.resolve(path.dirname(file),name);const resolved=[stem,...['.ts','.tsx','.js','.jsx','.css','/index.ts','/index.tsx'].map(s=>stem+s)].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());if(resolved)copy(resolved);}
}
if(target==='core'){
 for(const file of walk(path.join(source,'contracts')))copy(file);
 const layout=path.join(dest,'app/layout.tsx');fs.writeFileSync(layout,"import '../app/globals.css'; import '@/styles/shell.css'; import { Poppins } from 'next/font/google'; const font=Poppins({subsets:['latin'],weight:['400','600','700','800'],display:'swap'}); export const metadata={title:'Glitz & Glamour CRM',robots:{index:false,follow:false}};export default function Layout({children}:{children:React.ReactNode}){return <html lang=\"en\"><body className={font.className}>{children}</body></html>;}\n");
 const root=path.join(dest,'app/page.tsx');fs.writeFileSync(root,"import {redirect} from 'next/navigation';export default function Page(){redirect('/admin');}\n");
 const middleware=path.join(source,'middleware.ts');copy(middleware);
}
if(fs.existsSync(overrides))for(const file of walk(overrides)){const relative=path.relative(overrides,file),to=path.join(dest,relative);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(file,to);}
// Styles contain additional CSS imports that TypeScript's AST does not enumerate.
for(const file of walk(path.join(source,'styles')))copy(file);
const publicDir=path.join(base,'public');fs.mkdirSync(publicDir,{recursive:true});fs.cpSync(path.join(repo,'public'),publicDir,{recursive:true});
const generated=walk(dest).map(f=>path.relative(base,f));fs.writeFileSync(manifest,JSON.stringify(generated,null,2));
if(target==='web'){
 const forbidden=walk(dest).filter(f=>/\.[jt]sx?$/.test(f)).filter(f=>/from\s+['"](?:@prisma\/client|.*\/prisma|.*\/auth['"]|.*\/googleReviews['"]|.*\/pingramClient['"])/.test(fs.readFileSync(f,'utf8')));
 assert.equal(forbidden.length,0,'Website imports operational backend modules: '+forbidden.map(f=>path.relative(base,f)).join(','));
}
fs.mkdirSync(artifacts,{recursive:true});fs.writeFileSync(path.join(artifacts,target+'-boundary.json'),JSON.stringify({target,canonicalFiles:copied.size,databaseOrProviderDependency:target==='core',generatedFiles:generated.length}));console.log(JSON.stringify({target,files:generated.length}));
