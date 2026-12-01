import { attributionContext, campaignFromSearch, campaignValues, gaCampaign, opaqueId, parseVisit, publicPath, safeReferrer, type Consent, type EntryContext, type LeadType, type Visit } from './contract';

type Store = Pick<Storage,'getItem'|'setItem'|'removeItem'>;
type QueueItem = { payload: Visit; queuedAt: number };
type GaItem = { name: string; params: Record<string,unknown>; queuedAt: number };
type Receipt = { id: string; at: number };
export type MeasurementOptions = { now:()=>number; id:()=>string; send:(visit:Visit,beacon:boolean)=>Promise<boolean>|boolean; origin:string; url:string; referrer:string; device:string; consent:Consent; storage?:Store; mode:'off'|'legacy'|'explicit'; leadsEnabled:boolean };
const KEY='gg_measurement_v1',TTL=30*60*1000;

export class Measurement {
  private consent: Consent;
  private sessionId='';
  private entry: EntryContext | null=null;
  private current: Visit | null=null;
  private activeSince: number | null=null;
  private visibleMs=0;
  private lastDuration=-1;
  private queue: QueueItem[]=[];
  private receipts: Receipt[]=[];
  private gaQueue: GaItem[]=[];
  private gaSender: ((name:string,params:Record<string,unknown>)=>void)|null=null;
  private draining=false;
  private sequence=0;
  constructor(private options: MeasurementOptions){
    this.consent=options.consent;
    if(this.consent==='permitted')this.restore();
  }
  get permitted(){return this.consent==='permitted';}
  get visit(){return this.current;}
  private restore(){
    try {const saved=JSON.parse(this.options.storage?.getItem(KEY)||'null');if(!saved)return;
      if(opaqueId(saved.sessionId))this.sessionId=saved.sessionId;
      if(saved.entry&&publicPath(saved.entry.entryPath))this.entry={entryPath:publicPath(saved.entry.entryPath)!,entryReferrer:safeReferrer(saved.entry.entryReferrer,this.options.origin),campaign:campaignValues(saved.entry.campaign)};
      this.queue=(Array.isArray(saved.queue)?saved.queue:[]).slice(-50).flatMap((item:QueueItem)=>{const payload=parseVisit(item.payload,this.options.origin,this.options.now());return payload&&Number.isFinite(item.queuedAt)&&this.options.now()-item.queuedAt<TTL?[{payload,queuedAt:item.queuedAt}]:[];});
      this.receipts=(Array.isArray(saved.receipts)?saved.receipts:[]).filter((r:Receipt)=>/^lead_[a-f0-9]{32}$/.test(r.id)&&this.options.now()-r.at<86_400_000).slice(-100);
    } catch { /* Storage is optional. The active document still has an in-memory queue. */ }
  }
  private save(){try{if(this.permitted)this.options.storage?.setItem(KEY,JSON.stringify({sessionId:this.sessionId,entry:this.entry,queue:this.queue,receipts:this.receipts}));}catch{ /* A blocked/full store must not affect the page. */ }}
  private enqueue(payload:Visit){
    this.queue=this.queue.filter(q=>this.options.now()-q.queuedAt<TTL&&q.payload.pageViewId!==payload.pageViewId);
    this.queue.push({payload,queuedAt:this.options.now()});this.queue=this.queue.slice(-50);this.sequence++;this.save();void this.drain();
  }
  async drain(){
    if(this.draining||!this.permitted)return;this.draining=true;const sequence=this.sequence;
    try {this.queue=this.queue.filter(q=>this.options.now()-q.queuedAt<TTL);for(const item of [...this.queue]){if(!this.permitted)break;let ok=false;try{ok=await this.options.send(item.payload,false);}catch{}if(ok)this.queue=this.queue.filter(q=>q!==item);}}
    finally{this.draining=false;this.save();if(this.permitted&&this.sequence!==sequence)void this.drain();}
  }
  navigate(input:string,visible=true){
    if(!this.permitted)return;const path=publicPath(input);
    if(!path){this.flush();this.current=null;this.activeSince=null;return;}
    if(this.current?.path===path){void this.drain();return;}
    this.flush();
    if(!this.sessionId)this.sessionId=this.options.id();
    if(!this.entry){const location=new URL(this.options.url,this.options.origin);this.entry={entryPath:path,entryReferrer:safeReferrer(this.options.referrer,this.options.origin),campaign:campaignFromSearch(location.search)};}
    const referrer=this.current?this.options.origin+this.current.path:this.entry.entryReferrer;
    this.current={version:1,pageViewId:this.options.id(),sessionId:this.sessionId,path,entryPath:this.entry.entryPath,entryReferrer:this.entry.entryReferrer,campaign:{...this.entry.campaign},referrer,device:this.options.device,startedAt:new Date(this.options.now()).toISOString()};
    this.visibleMs=0;this.activeSince=visible?this.options.now():null;this.lastDuration=-1;this.enqueue({...this.current});
    if(this.options.mode==='explicit')this.ga('page_view',{page_location:this.options.origin+path,page_referrer:referrer||'',...gaCampaign(this.entry.campaign),event_id:this.current.pageViewId});
  }
  visibility(visible:boolean){
    if(!this.permitted||!this.current)return;
    if(!visible){if(this.activeSince!==null){this.visibleMs+=Math.max(0,this.options.now()-this.activeSince);this.activeSince=null;}this.flush(true);}
    else if(this.activeSince===null)this.activeSince=this.options.now();
  }
  flush(beacon=false){
    if(!this.permitted||!this.current)return;
    const duration=Math.min(3600,Math.floor((this.visibleMs+(this.activeSince===null?0:Math.max(0,this.options.now()-this.activeSince)))/1000));
    if(duration===this.lastDuration)return;this.lastDuration=duration;const payload={...this.current,duration};this.enqueue(payload);
    if(beacon){try{void this.options.send(payload,true);}catch{}}
  }
  setConsent(consent:Consent){
    if(consent===this.consent)return;this.consent=consent;
    if(!this.permitted){this.current=null;this.activeSince=null;this.visibleMs=0;this.entry=null;this.sessionId='';this.queue=[];this.gaQueue=[];this.receipts=[];this.gaSender=null;try{this.options.storage?.removeItem(KEY);}catch{}}
    else {this.restore();void this.drain();}
  }
  connectGa(sender:((name:string,params:Record<string,unknown>)=>void)|null){this.gaSender=sender;this.flushGa();}
  private ga(name:string,params:Record<string,unknown>){if(!this.permitted||this.options.mode==='off')return;this.gaQueue.push({name,params,queuedAt:this.options.now()});this.gaQueue=this.gaQueue.filter(e=>this.options.now()-e.queuedAt<TTL).slice(-50);this.flushGa();}
  private flushGa(){if(!this.permitted||!this.gaSender)return;const queue=this.gaQueue;this.gaQueue=[];for(const item of queue)if(this.options.now()-item.queuedAt<TTL){try{this.gaSender(item.name,item.params);}catch{}}}
  attribution(){return this.permitted&&this.current&&this.entry?attributionContext({version:1,pageViewId:this.current.pageViewId,sessionId:this.sessionId,...this.entry},this.options.origin):null;}
  lead(type:LeadType,receipt:string){
    if(!this.permitted||!this.options.leadsEnabled||this.options.mode==='off'||!/^lead_[a-f0-9]{32}$/.test(receipt))return false;
    this.receipts=this.receipts.filter(r=>this.options.now()-r.at<86_400_000);if(this.receipts.some(r=>r.id===receipt))return false;
    this.receipts.push({id:receipt,at:this.options.now()});this.receipts=this.receipts.slice(-100);this.save();this.ga('generate_lead',{lead_type:type,event_id:receipt,...(this.current?{page_location:this.options.origin+this.current.path}:{})});return true;
  }
}
