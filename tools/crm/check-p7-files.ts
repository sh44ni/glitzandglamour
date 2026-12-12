import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {renderHtmlToPdfLetter} from '../../src/lib/contracts/htmlToPdf';
import {uploadContractPdf,uploadContractHtmlSnapshot} from '../../src/lib/contracts/uploadPdf';
import {minioGetBuffer} from '../../src/lib/minioGetBuffer';
import {readSpecialEventsContractFragmentHtml} from '../../src/lib/contracts/contractFragment';
import {localCrm} from '../../src/lib/crm/config';
async function main(){
 assert(localCrm());const root=process.cwd();process.chdir(path.join(root,'apps/core'));
 try{
  for(const type of ['in-studio','on-location','in-studio-es','on-location-es'] as const){const html=readSpecialEventsContractFragmentHtml(type);assert(html.length>1000,type);}
  const pdf=await renderHtmlToPdfLetter('<!doctype html><html><body><h1>Local contract rendering fixture</h1><p>Synthetic data only.</p></body></html>');assert(pdf&&Buffer.from(pdf).subarray(0,5).toString()==='%PDF-');
  const key='contracts/local-split-fixture.pdf';await uploadContractPdf(key,pdf);assert.equal((await minioGetBuffer(key))?.buffer.length,pdf.length);await uploadContractHtmlSnapshot('contracts/local-split-fixture.html','<p>Synthetic snapshot only.</p>');assert((await minioGetBuffer('contracts/local-split-fixture.html'))?.buffer.toString().includes('Synthetic'));
  fs.writeFileSync(path.join(root,'artifacts/crm-local/p7-files.json'),JSON.stringify({scope:'LOCAL',result:'PASS',at:new Date().toISOString(),allFourContractTemplatesInCore:true,actualHeadlessChromePdf:true,pdfAndHtmlStoredAndRead:true,storage:'file fixture; production S3/MinIO and real signed flows pending'},null,2));console.log('PASS: core-relative contract templates, real PDF rendering and fixture storage');
 }finally{process.chdir(root);}
}
main().then(()=>process.exit(0),error=>{console.error(error);process.exit(1);});
