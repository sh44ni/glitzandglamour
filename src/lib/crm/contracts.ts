export function primaryModels(path:string):string[]{
  if(path==='/api/special-events-inquiry')return ['SpecialEventInquiry'];
  if(path==='/api/admin/sync-reviews')return ['Review'];
  const p=path.replace(/^\/api\/admin\//,'');
  if(p==='special-events-content')return ['SpecialEventHero','SpecialEventHeroImage','SpecialEventCategory','SpecialEventService'];
  if(p==='categories')return ['ServiceCategory'];
  if(p.includes('/typing'))return [];
  if(p.includes('staff-log'))return ['StaffBookingLog'];
  if(p.includes('/notes'))return ['CustomerNote'];
  if(p.includes('health'))return ['HealthForm'];
  if(p.startsWith('contracts/clients'))return ['SpecialEventClient','SpecialEventClientContract'];
  const map:Record<string,string[]>={bookings:['Booking'],customers:['User'],services:['Service','ServiceCategory'],blogs:['BlogPost'],chats:['ChatConversation'],gallery:['GalleryImage'],'gallery-photos':['SpecialEventGalleryPhoto'],slider:['SliderImage'],codes:['DiscountCode'],reviews:['Review','GuestReviewLink'],contracts:['ContractSigningInvite'],blocklist:['ClientBlock'],'blocked-dates':['BlockedDate'],'manual-blocks':['ManualBlock'],campaigns:['SmsCampaign','SmsCampaignRecipient'],push:['PushCampaign']};
  return map[p.split('/')[0]]||[];
}
export class CrmConflict extends Error{constructor(message='This record changed while you were editing. Refresh to see the latest version.',public status=409){super(message);}}
