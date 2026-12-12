export function displayTime(value:Date|string,zone='America/Los_Angeles'){return new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'long',timeZone:zone}).format(new Date(value));}
export function dateBoundary(value:string,zone:string,nextDay=false){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)){const date=new Date(value);if(Number.isNaN(+date))throw new Error('Invalid date');return date;}
  const [year,month,day]=value.split('-').map(Number);const normalized=new Date(Date.UTC(year,month-1,day+(nextDay?1:0)));const target=normalized.getTime();let guess=target;
  const format=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  for(let iteration=0;iteration<3;iteration++){const parts=Object.fromEntries(format.formatToParts(new Date(guess)).map(p=>[p.type,p.value]));const shown=Date.UTC(Number(parts.year),Number(parts.month)-1,Number(parts.day),Number(parts.hour),Number(parts.minute),Number(parts.second));guess+=target-shown;}
  return new Date(guess);
}
