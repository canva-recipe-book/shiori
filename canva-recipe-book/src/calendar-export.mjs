import {days,minutes,validDate} from './schedule.mjs';
import {dayDate,weekday,localToday} from './action-plan.mjs';

export const calendarKey='shiori-canva-recipe-book:calendar-export:v1';
export const calendarModes=['weekly','plan','both'];
export const calendarFiles={weekly:'canva-weekly-schedule.ics',plan:'canva-30day-plan.ics',both:'canva-complete-schedule.ics'};
const day=1440;
const toMinute=(date,time='00:00')=>validDate(date)&&minutes(time)!==null?Date.parse(date+'T00:00Z')/60000+minutes(time):null;
const text=(value,max=2500)=>typeof value==='string'?value.slice(0,max):'';
const isRecord=value=>value&&typeof value==='object'&&!Array.isArray(value);
export const splitMinute=value=>new Date(value*60000).toISOString().slice(0,16).split('T');
const validTime=value=>minutes(value)!==null;
const formatters=new Map();

function zoneFormatter(zone){
  if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{
    timeZone:zone,calendar:'iso8601',numberingSystem:'latn',hourCycle:'h23',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',
  }));
  return formatters.get(zone);
}
export function validZone(zone){
  if(typeof zone!=='string'||!/^[A-Za-z_][A-Za-z0-9_+/-]*$/.test(zone))return false;
  try{zoneFormatter(zone);return true;}catch{return false;}
}
const browserZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
function wallMinute(formatter,utc){
  const parts=Object.fromEntries(formatter.formatToParts(new Date(utc*60000)).map(({type,value})=>[type,value]));
  return toMinute(parts.year.padStart(4,'0')+'-'+parts.month+'-'+parts.day,parts.hour+':'+parts.minute);
}
export function zoneConverter(zone){
  const format=zoneFormatter(zone);
  const offsetsByDay=new Map();
  return local=>{
    const date=Math.floor(local/day);
    if(!offsetsByDay.has(date)){
      const offsets=new Set();
      // Sample both sides of the date to cover offset changes, then round-trip each candidate.
      for(let hour=-36;hour<=60;hour+=6){
        const probe=date*day+hour*60;
        const wall=wallMinute(format,probe);
        if(wall!==null)offsets.add(wall-probe);
      }
      offsetsByDay.set(date,offsets);
    }
    const matches=[...offsetsByDay.get(date)].map(offset=>local-offset).filter(utc=>wallMinute(format,utc)===local);
    if(matches.length===1)return {utc:matches[0]};
    return {error:matches.length?'夏時間の切り替えで同じ現地時刻が2回あります。':'夏時間の切り替えなどで存在しない現地時刻です。'};
  };
}

export function normalizeCalendar(raw){
  const edits=isRecord(raw?.edits)?raw.edits:{};
  return {
    mode:calendarModes.includes(raw?.mode)?raw.mode:'',
    start:validDate(raw?.start)?raw.start:localToday(),
    period:['28','30','custom'].includes(raw?.period)?raw.period:'28',
    end:validDate(raw?.end)?raw.end:'',
    zone:validZone(raw?.zone)?raw.zone:browserZone(),
    prefix:text(raw?.prefix,120),memo:raw?.memo!==false,
    timing:raw?.timing==='manual'?'manual':'weekly',
    common:validTime(raw?.common)?raw.common:'',
    weekdays:days.map((_,i)=>validTime(raw?.weekdays?.[i])?raw.weekdays[i]:''),
    dates:Object.fromEntries(Object.entries(isRecord(raw?.dates)?raw.dates:{}).filter(([date,time])=>validDate(date)&&validTime(time))),
    edits:Object.fromEntries(Object.entries(edits).filter(([,value])=>isRecord(value)).map(([id,value])=>[id,{
      excluded:value.excluded===true,
      ...(isRecord(value.event)?{event:Object.fromEntries(['date','start','endDate','end','title','memo'].map(key=>[key,text(value.event[key])]))}:{}),
    }])),
    checks:[0,1,2].map(i=>raw?.checks?.[i]===true),
  };
}
export function readCalendar(storage){
  try{return {state:normalizeCalendar(JSON.parse(storage().getItem(calendarKey)??'null')),available:true};}
  catch{return {state:normalizeCalendar(),available:false};}
}
export function saveCalendar(storage,state){
  try{storage().setItem(calendarKey,JSON.stringify(state));return true;}
  catch{return false;}
}
const fingerprint=value=>{
  let a=2166136261,b=2246822519;
  for(const char of value){
    const code=char.codePointAt(0);
    a=Math.imul(a^code,16777619);
    b=Math.imul(b^code,3266489917);
  }
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
};
const weeklyRows=weekly=>weekly.filter(row=>days.includes(row.weekday)&&
  validTime(row.start)&&validTime(row.end)&&row.start!==row.end&&row.task.trim());
const planDays=plan=>(plan?.days??[]).filter(entry=>validDate(entry.date)&&Array.isArray(entry.tasks));
const validTask=task=>Boolean(task&&typeof task.title==='string'&&task.title.trim()&&Number.isInteger(task.minutes)&&task.minutes>0);
export function calendarAvailability(weekly,plan){
  return {weekly:weeklyRows(weekly).length>0,plan:planDays(plan).some(entry=>entry.tasks.some(validTask))};
}
function weeklyOnDate(rows,date){
  return rows.filter(row=>days[weekday(date)]===row.weekday).map(row=>{
    const from=toMinute(date,row.start);
    const to=toMinute(date,row.end)+(row.end<row.start?day:0);
    const id='weekly-'+fingerprint(JSON.stringify([date,row.start,row.end,row.task,row.memo]));
    return {id,kind:'weekly',date,from,to,title:row.task.trim(),memo:row.memo};
  });
}

function weeklySlots(rows,date){
  const start=toMinute(date);
  const windows=[...weeklyOnDate(rows,dayDate(date,-1)),...weeklyOnDate(rows,date)]
    .map(event=>[Math.max(start,event.from),event.to])
    .filter(([from,to])=>from<to).sort((a,b)=>a[0]-b[0]);
  const combined=[];
  for(const [from,to] of windows){
    const last=combined.at(-1);
    if(last&&last[1]>=from)last[1]=Math.max(last[1],to);
    else combined.push([from,to]);
  }
  return combined;
}
function withEdits(event,settings){
  const edit=settings.edits[event.id];
  if(!edit?.event)return {...event,excluded:edit?.excluded===true};
  const {date,start,endDate,end,title,memo}=edit.event;
  return {...event,date,from:toMinute(date,start),to:toMinute(endDate,end),title:title.trim(),memo,issue:'',excluded:edit.excluded};
}
function planEvents(plan,rows,settings){
  return planDays(plan).flatMap(entry=>{
    const date=entry.date;
    const startTime=settings.dates[date]||settings.weekdays[weekday(date)]||settings.common;
    const manual=settings.timing==='manual'||Boolean(settings.dates[date]);
    const start=toMinute(date,startTime);
    const windows=manual?(start===null?[]:[[start,start+entry.minutes]]):weeklySlots(rows,date);
    let remaining=Number.isInteger(entry.minutes)&&entry.minutes>0?entry.minutes:0;
    return entry.tasks.filter(validTask).map((task,index)=>{
      const window=windows.find(([from,to])=>to-from>=task.minutes);
      let from=null,to=null,issue='';
      if(!windows.length)issue=manual?'開始時刻が未設定です。':'この曜日の週間作業枠がありません。';
      else if(!window||remaining<task.minutes)issue='時間が足りないタスクです。予定時刻を調整するか、出力対象から除外してください。';
      else{
        from=window[0];
        to=from+task.minutes;
        window[0]=to;
        remaining-=task.minutes;
      }
      return withEdits({
        id:'plan-'+fingerprint(JSON.stringify([plan.start,date,task.id??index])),
        kind:'plan',date,from,to,title:task.title.trim(),memo:task.note??'',issue,
      },settings);
    });
  });
}
function trimWeekly(event,plan){
  if(event.excluded||event.from===null||event.to===null||event.to<=event.from)return [event];
  let ranges=[[event.from,event.to]];
  for(const task of plan){
    ranges=ranges.flatMap(([from,to])=>task.to<=from||task.from>=to?[[from,to]]:
      [[from,Math.min(to,task.from)],[Math.max(from,task.to),to]].filter(([start,end])=>start<end));
    if(!ranges.length)break;
  }
  if(ranges.length===1&&ranges[0][0]===event.from&&ranges[0][1]===event.to)return [event];
  if(!ranges.length)return [{...event,replaced:true}];
  return ranges.map(([from,to])=>({...event,id:event.id+'-'+fingerprint(from+'-'+to),from,to,date:splitMinute(from)[0],trimmed:true}));
}
function eventError(event){
  if(event.issue)return event.issue;
  if(event.from===null||event.to===null)return '開始・終了の日付と時刻を入力してください。';
  if(event.to<=event.from)return '終了日時は開始日時より後にしてください。';
  if(!event.title)return '予定タイトルを入力してください。';
  return '';
}
export function buildCalendar(weekly,plan,settings){
  const validRows=weeklyRows(weekly);
  const notices=[];
  const events=[];
  const includeWeekly=settings.mode==='weekly'||settings.mode==='both';
  const includePlan=settings.mode==='plan'||settings.mode==='both';
  const correctZone=validZone(settings.zone);
  const convert=correctZone?zoneConverter(settings.zone):null;
  const converted=new Map();
  const timestamp=value=>{
    if(!converted.has(value))converted.set(value,convert(value));
    return converted.get(value);
  };
  function validate(event){
    if(event.excluded||event.replaced)return event;
    const issue=eventError(event);
    if(issue||!convert)return {...event,issue:issue||'タイムゾーンを確認してください。'};
    const from=timestamp(event.from),to=timestamp(event.to);
    if(from.error||to.error)return {...event,issue:from.error||to.error};
    return {...event,utcFrom:from.utc,utcTo:to.utc};
  }
  const planned=includePlan?planEvents(plan,validRows,settings).map(validate):[];
  if(includeWeekly){
    const start=toMinute(settings.start);
    const end=toMinute(settings.end);
    const count=settings.period==='custom'?(start===null||end===null?0:(end-start)/day+1):Number(settings.period);
    if(start===null||count<1||count>366||settings.start>'9998-12-31'){
      notices.push('週間予定の開始日と終了日を確認してください。指定できる期間は366日以内です。');
    }else{
      const active=planned.filter(event=>!event.issue&&!event.excluded);
      for(let offset=0;offset<count;offset++){
        const date=dayDate(settings.start,offset);
        for(const original of weeklyOnDate(validRows,date)){
          const base=withEdits(original,settings);
          const pieces=includePlan?trimWeekly(base,active):[base];
          events.push(...pieces.map(event=>validate(event.trimmed?withEdits(event,settings):event)));
        }
      }
    }
    if(validRows.length!==weekly.length)notices.push('曜日・時刻・作業内容が未入力または無効な週間予定は除外しました。');
  }
  if(includePlan&&plan?.pending?.length)notices.push('未配置タスク '+plan.pending.length+' 件は日付がないため出力しません。');
  events.push(...planned);
  const unique=new Set();
  const sorted=events.sort((a,b)=>a.date.localeCompare(b.date)||(a.from??Infinity)-(b.from??Infinity));
  const valid=[];
  for(const event of sorted){
    if(event.excluded||event.replaced||event.issue)continue;
    const signature=JSON.stringify([event.utcFrom,event.utcTo,event.title]);
    if(unique.has(signature)){event.duplicate=true;continue;}
    unique.add(signature);
    valid.push(event);
  }
  let longest;
  for(const event of valid.sort((a,b)=>a.utcFrom-b.utcFrom)){
    if(longest&&event.utcFrom<longest.utcTo){event.conflict=true;longest.conflict=true;}
    if(!longest||event.utcTo>longest.utcTo)longest=event;
  }
  return {events:sorted,notices,exportable:valid.filter(event=>!event.conflict)};
}

export function calendarIcs(events,settings,now=new Date()){
  const encode=value=>String(value).replaceAll('\\','\\\\').replace(/\r\n|[\r\n]/g,'\\n').replaceAll(',','\\,').replaceAll(';','\\;');
  const timestamp=date=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Shiori Canva Recipe Book//Calendar Export//JA','CALSCALE:GREGORIAN'];
  for(const event of events){
    lines.push('BEGIN:VEVENT','UID:'+event.id+'@shiori-canva-recipe-book','DTSTAMP:'+timestamp(now),
      'DTSTART:'+timestamp(new Date(event.utcFrom*60000)),'DTEND:'+timestamp(new Date(event.utcTo*60000)),
      'SUMMARY:'+encode([settings.prefix.trim(),event.title].filter(Boolean).join(' ')));
    if(settings.memo&&event.memo?.trim())lines.push('DESCRIPTION:'+encode(event.memo));
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const utf8=new TextEncoder();
  const folded=lines.map(line=>{
    let result='',bytes=0;
    for(const character of line){
      const size=utf8.encode(character).length;
      if(bytes+size>75){result+='\r\n ';bytes=1;}
      result+=character;
      bytes+=size;
    }
    return result;
  });
  return folded.join('\r\n')+'\r\n';
}
