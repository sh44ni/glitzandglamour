// Presentation only: stored audit actions, identities and values stay unchanged.
export type ActivityItem = {
  action: string; entityType?: string | null; summary?: string; actorType: string;
  actorName?: string | null; actorEmail?: string | null; outcome?: string; metadata?:Record<string,unknown>|null;
};

export const activityAreas = [
  {key:'appointments', label:'Appointments', models:['Booking','StaffBookingLog','BookingConsent']},
  {key:'clients', label:'Clients', models:['User','CustomerNote','HealthForm','HealthFormLog','ClientBlock','BlockLog','LoyaltyCard','Stamp','Referral']},
  {key:'chats', label:'Conversations', models:['ChatConversation','ChatMessage']},
  {key:'services', label:'Services & availability', models:['Service','ServiceCategory','BlockedDate','ManualBlock']},
  {key:'events', label:'Special events', models:['ContractSigningInvite','ContractAuditLog','SpecialEventClient','SpecialEventClientComment','SpecialEventClientContract','SpecialEventInquiry','SpecialEventInquiryComment','SpecialEventCategory','SpecialEventService','SpecialEventHero','SpecialEventHeroImage']},
  {key:'content', label:'Website content', models:['BlogPost','BlogComment','GalleryImage','SliderImage','SpecialEventGalleryPhoto','MediaAsset','ManagedAsset']},
  {key:'reviews', label:'Reviews', models:['Review','ReviewToken','GuestReviewLink']},
  {key:'campaigns', label:'Campaigns', models:['SmsCampaign','SmsCampaignRecipient','PushCampaign','DiscountCode']},
  {key:'team', label:'Team & security', models:['AdminUser','AdminSession','AdminAuthChallenge']},
  {key:'system', label:'Messages & automatic tasks', models:['OutboxJob','NotificationDelivery','Task','TaskUpdate']},
] as const;

const nouns: Record<string,string> = {
  Booking:'appointment', StaffBookingLog:'appointment note', BookingConsent:'consent preference',
  User:'client profile', CustomerNote:'client note', HealthForm:'health form', HealthFormLog:'health form history',
  ClientBlock:'client access restriction', BlockLog:'client access history', LoyaltyCard:'loyalty card', Stamp:'loyalty stamp', Referral:'referral',
  ChatConversation:'conversation', ChatMessage:'conversation message', Service:'service', ServiceCategory:'service category',
  BlockedDate:'unavailable date', ManualBlock:'unavailable time', ContractSigningInvite:'event agreement', ContractAuditLog:'agreement history',
  SpecialEventClient:'event client', SpecialEventClientComment:'event client note', SpecialEventClientContract:'client agreement', SpecialEventInquiry:'event enquiry', SpecialEventInquiryComment:'event enquiry note',
  SpecialEventCategory:'event category', SpecialEventService:'event service', SpecialEventHero:'event page banner', SpecialEventHeroImage:'event banner photo',
  BlogPost:'blog post', BlogComment:'blog comment', GalleryImage:'gallery photo', SliderImage:'homepage photo', SpecialEventGalleryPhoto:'event photo',
  MediaAsset:'uploaded image', ManagedAsset:'studio image', Review:'review', ReviewToken:'review invitation', GuestReviewLink:'review link',
  SmsCampaign:'SMS campaign', SmsCampaignRecipient:'campaign recipient', PushCampaign:'app notification campaign', DiscountCode:'discount code',
  AdminUser:'team account', AdminSession:'signed-in device', AdminAuthChallenge:'email verification', OutboxJob:'message or task',
  NotificationDelivery:'message delivery', Task:'task', TaskUpdate:'task update',
};

export const actionPhrases: Record<string,string> = {
  'account.provisioned':'added a team account',
  'account.access_changed':'changed a team member’s access',
  'auth.login':'signed in', 'auth.login_failed':'could not sign in', 'auth.logout':'signed out',
  'auth.setup_requested':'requested an account setup code', 'auth.setup_completed':'finished setting up their account',
  'auth.reset_requested':'requested a password reset', 'auth.password_changed':'changed their password',
  'auth.sessions_revoked':'signed out all their devices', 'auth.account_disabled':'paused a team member’s access',
  'auth.account_enabled':'restored a team member’s access',
  'booking.status_changed':'changed an appointment’s status', 'booking.rescheduled':'rescheduled an appointment',
  'notification.queued':'queued a message', 'notification.accepted':'sent a message to the delivery service',
  'notification.delivered':'delivered a message', 'notification.failed':'could not send a message',
  'notification.unknown':'could not confirm whether a message was delivered',
  'notification.expired':'let an expired message lapse', 'notification.cancelled':'cancelled an outdated message',
  'notification.retry':'scheduled another delivery attempt', 'campaign.queued':'queued an SMS campaign',
  'push.queued':'queued an app notification', 'email.queued':'queued an email',
  'reviews.sync_queued':'requested a review update', 'reviews.sync_completed':'finished updating reviews',
  'wallet.banner_queued':'queued a loyalty card image update', 'wallet.banner_updated':'updated the loyalty card image',
  'crm.operation_failed':'could not save a change', 'crm.sensitive_read':'viewed or exported private information',
  'local.review_prepared':'prepared the local preview for review',
};

export function readableWords(value:string){
  return value.replace(/([a-z0-9])([A-Z])/g,'$1 $2').replace(/[_.-]+/g,' ').replace(/\s+/g,' ').trim();
}
export function recordLabel(type:string){return nouns[type]||readableWords(type).toLowerCase()||'record';}
export function actorLabel(event:ActivityItem){
  if(event.actorEmail?.toLowerCase()==='spitz760@gmail.com')return 'Lava';
  if(event.actorType==='STAFF'||event.actorType==='CUSTOMER')return event.actorName||event.actorEmail||(event.actorType==='STAFF'?'A team member':'A client');
  return ({GUEST:'A website visitor',KITTY:'Kitty',SYSTEM_JOB:'An automatic task',EXTERNAL_PROVIDER:'The delivery service'} as Record<string,string>)[event.actorType]||event.actorName||'The studio';
}
export function activityPhrase(event:ActivityItem){
  const kind=typeof event.metadata?.kind==='string'?event.metadata.kind:'';
  if(kind&&event.action.startsWith('notification.')&&!['EMAIL','SMS','SECURITY_EMAIL','RESEND_EMAIL'].includes(kind)){
    const task=({REVALIDATE:'website refresh',REVIEW_SYNC:'review update',WALLET_BANNER:'loyalty card image update',WALLET_CARD:'loyalty card update',GOOGLE_WALLET:'Google Wallet update',SMS_CAMPAIGN:'SMS campaign',EXPO_PUSH:'app notification campaign'} as Record<string,string>)[kind]||'background task';
    const verb=event.action.split('.').at(-1);
    return ({queued:`queued a ${task}`,delivered:`finished a ${task}`,accepted:`sent a ${task} to the service`,failed:`could not finish a ${task}`,unknown:`could not confirm the result of a ${task}`,retry:`scheduled another attempt at a ${task}`,cancelled:`cancelled an outdated ${task}`,expired:`let an expired ${task} lapse`} as Record<string,string>)[verb||'']||`updated a ${task}`;
  }
  if(actionPhrases[event.action])return actionPhrases[event.action];
  if(event.action.startsWith('pagination-'))return 'checked the local activity history';
  const verb=event.action.split('.').at(-1);
  const noun=recordLabel(event.entityType||'');
  if(['insert','create'].includes(verb||''))return `added ${/^[aeiou]/i.test(noun)?'an':'a'} ${noun}`;
  if(verb==='update')return `updated ${/^[aeiou]/i.test(noun)?'an':'a'} ${noun}`;
  if(verb==='delete')return `removed ${/^[aeiou]/i.test(noun)?'an':'a'} ${noun}`;
  if(event.summary)return event.summary.charAt(0).toLowerCase()+event.summary.slice(1);
  return readableWords(event.action).toLowerCase();
}
export function activityStatus(event:ActivityItem):{label:string;tone:'green'|'amber'|'pink'|'muted'}{
  if(event.action.endsWith('.queued'))return {label:'Queued',tone:'amber'};
  if(event.action.endsWith('.unknown'))return {label:'Needs checking',tone:'amber'};
  if(event.action.endsWith('.retry'))return {label:'Trying again',tone:'amber'};
  if(event.action.endsWith('.accepted'))return {label:'Sent to service',tone:'muted'};
  if(event.action.endsWith('.delivered'))return {label:event.metadata?.kind&&!['EMAIL','SMS','SECURITY_EMAIL','RESEND_EMAIL'].includes(String(event.metadata.kind))?'Completed':'Delivered',tone:'green'};
  if(event.action.endsWith('.expired'))return {label:'Expired',tone:'muted'};
  if(event.action.endsWith('.cancelled'))return {label:'Cancelled',tone:'muted'};
  return event.outcome==='FAILURE'?{label:'Unsuccessful',tone:'pink'}:{label:'Completed',tone:'green'};
}

const fieldNames:Record<string,string>={preferredDate:'Appointment date',preferredTime:'Appointment time',status:'Status',heardFrom:'How they found us',guestName:'Guest name',guestEmail:'Guest email',guestPhone:'Guest phone',bookingChannel:'Booked through',serviceId:'Service',isActive:'Available',isTakenOver:'Team takeover',takenOverBy:'Team member',hasBooking:'Appointment requested',lastBookingId:'Appointment',displayOrder:'Display order',priceFrom:'Starting price',priceLabel:'Displayed price',durationMins:'Duration in minutes',name:'Name',label:'Label',text:'Note',content:'Content',notes:'Notes',email:'Email address',phone:'Phone number',imageUrl:'Photo',url:'Link',role:'Access level',devBadge:'Developer badge',authVersion:'Security update',title:'Title',published:'Published',retainerReceived:'Retainer received',lifecycleStatus:'Agreement status',isVoided:'Voided',isArchived:'Archived',metadata:'Details'};
export function fieldLabel(key:string){return fieldNames[key]||readableWords(key).replace(/^\w/,c=>c.toUpperCase());}
const values:Record<string,string>={PENDING:'New request',CONTACTED:'Contacted',IN_TALKS:'Discussing details',CONFIRMED:'Confirmed',COMPLETED:'Completed',CANCELLED:'Cancelled',ACTIVE:'Access enabled',DISABLED:'Access paused',PENDING_SETUP:'Needs setup',SENT:'Sent',SIGNED:'Signed',CLIENT_SIGNED:'Client signed',DRAFT:'Draft',WEBSITE:'Website',ADMIN:'Studio team',HELLO_KITTY:'Kitty',FIXTURE:'Local preview',STAFF:'Studio team',CUSTOMER:'Client',SYSTEM_JOB:'Automatic task'};
export function readableValue(value:unknown):string{
  if(value===null||value===undefined||value==='')return 'Not set';
  if(typeof value==='boolean')return value?'Yes':'No';
  if(typeof value==='number')return String(value);
  if(typeof value==='string'){
    if(value==='[restricted]')return 'Private information';
    if(values[value])return values[value];
    if(/^\d{4}-\d{2}-\d{2}$/.test(value))return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
    return value.length>180?value.slice(0,180)+'…':value;
  }
  if(Array.isArray(value))return value.length?value.slice(0,5).map(readableValue).join(', ')+(value.length>5?'…':''):'None';
  return 'Updated details';
}
export function changedFields(before?:Record<string,unknown>|null,after?:Record<string,unknown>|null){
  return [...new Set([...Object.keys(before||{}),...Object.keys(after||{})])].filter(key=>!/(?:Id|Hash)$/.test(key)&&!['id','version','createdAt','updatedAt','authVersion','__crmEntity'].includes(key)&&JSON.stringify(before?.[key])!==JSON.stringify(after?.[key]));
}
export function browserDeviceLabel(device:string|null){
  if(!device)return 'Web browser';
  if(device==='Local UI verification')return 'Local preview check';
  const browser=/Edg\//.test(device)?'Edge':/Firefox\//.test(device)?'Firefox':/Chrome\//.test(device)?'Chrome':/Safari\//.test(device)?'Safari':'Web browser';
  const system=/iPhone/.test(device)?'iPhone':/iPad/.test(device)?'iPad':/Android/.test(device)?'Android':/Windows/.test(device)?'Windows':/Macintosh|Mac OS/.test(device)?'Mac':/Linux/.test(device)?'Linux':'';
  return system?`${browser} on ${system}`:browser;
}
