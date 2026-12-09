export const scheduleKey = 'shiori-canva-recipe-book:recipe03:v1';
export const days = ['月曜日','火曜日','水曜日','木曜日','金曜日','土曜日','日曜日'];
export const categories = ['家事','育児','仕事','自分の時間','休息','その他'];
const day = 1440;
const pick = (value,keys) => Object.fromEntries(keys.map(key=>[key,typeof value?.[key]==='string'?value[key].slice(0,2000):'']));
const rows = (value,keys) => Array.isArray(value) ? value.map(row=>pick(row,keys)) : [];

export function normalizeSchedule(raw) {
  return {
    ...pick(raw,['wake','bed']),
    daily:rows(raw?.daily,['name','start','end','category']),
    weekly:rows(raw?.weekly,['weekday','start','end','task','memo']),
    reflection:pick(raw?.reflection,['adjust','focus','duration','custom','concern']),
    styles:Array.isArray(raw?.styles) ? raw.styles.filter(value=>['朝','日中','夜'].includes(value)) : [],
    first:pick(raw?.first,['date','time','task','goal']),
  };
}
export function readSchedule(storage,seed='') {
  try {
    const raw=storage().getItem(scheduleKey);
    return {state:normalizeSchedule(raw===null?{first:{task:seed}}:JSON.parse(raw)),available:true};
  } catch {return {state:normalizeSchedule({first:{task:seed}}),available:false};}
}
export function saveSchedule(storage,state) {
  try {storage().setItem(scheduleKey,JSON.stringify(state));return true;}
  catch {return false;}
}
export function minutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
  const [hours,mins]=value.split(':').map(Number);
  return hours*60+mins;
}
export const clock = value => String(Math.floor(value/60)).padStart(2,'0')+':'+String(value%60).padStart(2,'0');
export const timeRange = (start,end) => clock(start)+'〜'+(end===day?'24:00':clock(end));
const union = spans => {
  const merged=[];
  for(const span of [...spans].sort((a,b)=>a[0]-b[0])){
    const last=merged.at(-1);
    if(last && last[1]>=span[0])last[1]=Math.max(last[1],span[1]);
    else merged.push([...span]);
  }
  return merged;
};
const size = spans => spans.reduce((sum,[start,end])=>sum+end-start,0);
const overlaps = (entry,other) => entry.spans.some(([s,e])=>other.spans.some(([a,b])=>s<b&&a<e));
export function analyzeRows(records,weekly=false) {
  const limit=weekly?7*day:day;
  const entries=records.map(row=>{
    const start=minutes(row.start), end=minutes(row.end);
    const weekday=weekly?days.indexOf(row.weekday):0;
    const title=weekly?row.task:row.name;
    if(start===null||end===null||start===end||weekday<0||!title.trim()) return {valid:false,spans:[],overnight:false};
    const from=weekday*day+start;
    const to=weekday*day+end+(end<start?day:0);
    const spans=to>limit?[[from,limit],[0,to-limit]]:[[from,to]];
    return {valid:true,spans,overnight:end<start,from,duration:to-from};
  });
  for (const [i,entry] of entries.entries()) {
    entry.overlap=entries.some((other,j)=>j!==i&&overlaps(entry,other));
  }
  const combined=union(entries.flatMap(entry=>entry.spans));
  return {entries,combined,total:size(combined)};
}
export function previewWeeklyBatch(weekly,weekdays,{start,end,task,memo}) {
  const candidates=days.filter(weekday=>weekdays.includes(weekday)).map(weekday=>({weekday,start,end,task,memo}));
  const {entries}=analyzeRows(candidates,true);
  if(!entries.length||!entries[0].valid)return null;
  const existing=analyzeRows(weekly,true);
  const conflicts=new Set();
  const available=candidates.filter((_,index)=>{
    const matching=weekly.filter((_,i)=>overlaps(entries[index],existing.entries[i]));
    matching.forEach(row=>conflicts.add(row));
    return !matching.length;
  });
  const {duration,overnight}=entries[0];
  return {candidates,available,conflicts:[...conflicts],duration,overnight,
    total:candidates.length*duration,resultTotal:existing.total+available.length*duration};
}
export function dailySummary(state) {
  const wake=minutes(state.wake),bed=minutes(state.bed);
  const activity=analyzeRows(state.daily);
  const sleep=wake===null||bed===null||wake===bed?null:(wake-bed+day)%day;
  const awake=sleep===null?[]:wake<bed?[[wake,bed]]:[[0,bed],[wake,day]];
  const gaps=[];
  for(const [start,end] of awake){
    let cursor=start;
    for(const [from,to] of activity.combined){
      if(to<=cursor||from>=end)continue;
      if(from>cursor)gaps.push([cursor,from]);
      cursor=Math.max(cursor,to);
    }
    if(cursor<end)gaps.push([cursor,end]);
  }
  const rest=size(union(activity.entries.flatMap((entry,i)=>state.daily[i].category==='休息'?entry.spans:[])
    .flatMap(([start,end])=>awake.map(([a,b])=>[Math.max(start,a),Math.min(end,b)]).filter(([a,b])=>a<b))));
  return {activity,sleep,gaps,rest};
}
export function duration(state) {
  const {duration,custom}=state.reflection;
  if(['15','30','45','60'].includes(duration))return Number(duration);
  return duration==='custom' && /^\d{1,3}$/.test(custom) && Number(custom)>0 && Number(custom)<=720 ? Number(custom) : null;
}
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(date.valueOf())&&date.toISOString().slice(0,10)===value;
}
export function scheduleChecks(state) {
  return [
    analyzeRows(state.daily).entries.some(entry=>entry.valid),
    Boolean(state.reflection.focus.trim()) || state.styles.length>0,
    analyzeRows(state.weekly,true).entries.some(entry=>entry.valid),
    validDate(state.first.date)&&minutes(state.first.time)!==null&&Boolean(state.first.task.trim()),
  ];
}
export const scheduleCompleted = state => state ? scheduleChecks(state).every(Boolean) : false;

export function formatSchedule(state) {
  const daily=dailySummary(state);
  const weekly=analyzeRows(state.weekly,true);
  const list=(records,analysis,weekly)=>records.flatMap((row,i)=>analysis.entries[i].valid
    ? [{from:analysis.entries[i].from,text:(weekly?row.weekday+' ':'')+row.start+'〜'+(analysis.entries[i].overnight?'翌':'')+row.end+' '+(weekly?row.task:row.name)+(weekly&&row.memo.trim()?'（'+row.memo.trim()+'）':'')}]:[])
    .sort((a,b)=>a.from-b.from).map(item=>item.text);
  const lines=[];
  if(state.wake||state.bed||daily.activity.total)lines.push(['普段の生活リズム',...(state.wake?['起床 '+state.wake]:[]),...(state.bed?['就寝 '+state.bed]:[]),...list(state.daily,daily.activity,false)].join('\n'));
  const focus=[state.reflection.focus.trim(),duration(state)?'1回 '+duration(state)+'分':'',...state.styles].filter(Boolean);
  if(focus.length)lines.push(['確保できそうな時間帯',...focus].join('\n'));
  if(weekly.total)lines.push(['1週間の副業スケジュール',...list(state.weekly,weekly,true),'合計 '+weekly.total+'分／週'].join('\n'));
  const first=[state.first.date,state.first.time].filter(Boolean).join(' ');
  if(first||state.first.task.trim()||state.first.goal.trim())lines.push(['最初に取り組むこと',first,state.first.task.trim(),state.first.goal.trim()?'完了の目安 '+state.first.goal.trim():''].filter(Boolean).join('\n'));
  return lines.length?['私の副業スケジュール',...lines].join('\n\n'):'';
}
