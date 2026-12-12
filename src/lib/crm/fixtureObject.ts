import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {localCrm} from './config';
function location(key:string){if(!localCrm()||!process.env.CRM_ASSET_DIR)throw Error('Disposable local fixture required');return path.join(process.env.CRM_ASSET_DIR,'objects',createHash('sha256').update(key).digest('hex'));}
export async function putFixtureObject(key:string,bytes:Uint8Array,type:string){const file=location(key);await mkdir(path.dirname(file),{recursive:true});await writeFile(file,bytes);await writeFile(file+'.json',JSON.stringify({contentType:type}));}
export async function getFixtureObject(key:string){try{const file=location(key);return {buffer:await readFile(file),contentType:JSON.parse(await readFile(file+'.json','utf8')).contentType as string};}catch{return null;}}
