const fs=require('node:fs'),path=require('node:path'),ts=require('typescript'),assert=require('node:assert/strict');
const {artifacts}=require('./environment.cjs');
const methods=['GET','POST','PUT','PATCH','DELETE','OPTIONS','HEAD'];
function exportsFor(file){const source=fs.readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true),found=[];
 for(const node of ast.statements){if(ts.isFunctionDeclaration(node)&&node.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))found.push(node.name?.text);if(ts.isVariableStatement(node)&&node.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))for(const d of node.declarationList.declarations){if(ts.isObjectBindingPattern(d.name))found.push(...d.name.elements.map(e=>e.name.getText()));else found.push(d.name.getText());}if(ts.isExportDeclaration(node)&&node.exportClause&&ts.isNamedExports(node.exportClause))found.push(...node.exportClause.elements.map(e=>e.name.text));}
 const result=found.filter(name=>methods.includes(name));assert.equal(new Set(result).size,result.length,'Duplicate HTTP export: '+file);return {source,methods:result};
}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const baseline=JSON.parse(fs.readFileSync('packages/contracts/route-baseline.json'));for(const row of baseline){const current=exportsFor(row.file);for(const method of row.methods)assert(current.methods.includes(method),'Missing '+method+' '+row.route);}
let guardedMethods=0;for(const file of walk('src/app/api/admin').filter(f=>f.endsWith('route.ts'))){const current=exportsFor(file);assert(/withCrm|adminAuth/.test(current.source),'Unguarded staff route '+file);guardedMethods+=current.methods.length;}
const result={scope:'LOCAL',result:'PASS',at:new Date().toISOString(),baselineRouteFiles:baseline.length,baselineHttpMethods:baseline.reduce((n,r)=>n+r.methods.length,0),allBaselineMethodsPreserved:true,noDuplicateExports:true,staffMethodsWithNamedGuard:guardedMethods};fs.writeFileSync(path.join(artifacts,'p7-route-coverage.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
