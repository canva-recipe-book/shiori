import {analyzeRows,days,duration,validDate} from './schedule.mjs';
import {recipe02Handoff} from './state.mjs';

export const actionKey = 'shiori-canva-recipe-book:recipe04:v1';
export const goals = ['Canvaの基本操作に慣れる','練習用の制作物を完成させる','ポートフォリオを作成する','応募できる準備を整える','実際の案件に応募する','自由入力'];
export const phases = [
  ['WEEK 01','仕事・案件の理解','募集と参考作品を見て、練習するものを決めます。','作るものと必要なスキルを一つずつ言葉にする。'],
  ['WEEK 02','Canva制作の基礎','用途とサイズを調べ、小さな制作を始めます。','見直せる下書きを一つ作る。'],
  ['WEEK 03','応募準備','作品を見直し、選んだ目標に合わせて紹介や応募の準備を進めます。','次に使える作品や応募の材料をそろえる。'],
  ['WEEK 04＋2日','案件応募と振り返り','条件が合えば応募を検討し、30日間を振り返ります。','できたことと、次に続けることを整理する。'],
];
export const reviewLabels=['今週、できたことは？','予定どおりに進まなかったことは？','来週、改善したいことは？','次に優先することは？'];
const dayMs=86400000;
const string=value=>typeof value==='string'?value.slice(0,2000):'';
const strings=(value,keys)=>Object.fromEntries(keys.map(key=>[key,string(value?.[key])]));
const count=(value,max)=>Number.isInteger(Number(value))&&Number(value)>=0&&Number(value)<=max?Number(value):0;
const filled=value=>typeof value==='string'&&Boolean(value.trim());

export function localToday(date=new Date()) {
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map((value,i)=>String(value).padStart(i?2:4,'0')).join('-');
}
export function dayDate(start,index) {
  return new Date(Date.parse(start+'T00:00:00Z')+index*dayMs).toISOString().slice(0,10);
}
export function weekday(date) {
  return (new Date(date+'T00:00:00Z').getUTCDay()+6)%7;
}
export function weekPace(schedule) {
  const {combined}=analyzeRows(schedule.weekly,true);
  return days.map((_,index)=>{
    const lo=index*1440, hi=lo+1440;
    const minutes=combined.reduce((sum,[start,end])=>sum+Math.max(0,Math.min(end,hi)-Math.max(start,lo)),0);
    return {type:minutes?'work':'rest',minutes};
  });
}
export function priorNotes(old,research,schedule) {
  const handoff=recipe02Handoff(old);
  const listings=research.records.map(record=>record.title.trim()).filter(Boolean);
  const minutes=weekPace(schedule).reduce((sum,entry)=>sum+entry.minutes,0);
  const {entries}=analyzeRows(schedule.weekly,true);
  const times=schedule.weekly.filter((_,index)=>entries[index].valid)
    .map(row=>`${row.weekday} ${row.start}〜${row.end<row.start?'翌':''}${row.end}　${row.task}`);
  return {
    jobId:handoff?.jobId??'',job:handoff?.jobTitle??'',reason:handoff?.reason??'',
    item:research.practice.item||handoff?.practice||'',skills:research.comparison.gap||research.practice.skills,
    first:schedule.first.task||research.practice.first30, listings,minutes,times,
    researchFirst:research.practice.first30,
  };
}
export function normalizeAction(raw,notes={},schedule={weekly:[]}) {
  const plan=raw?.plan;
  return {
    goals:Array.isArray(raw?.goals)?raw.goals.filter(goal=>goals.includes(goal)):[],
    objective:strings(raw?.objective,['outcome','reason','worry','gap','custom']),
    context:strings(raw?.context??notes,['job','item','skills','first']),
    date:validDate(raw?.date)?raw.date:'',
    session:count(raw?.session??(schedule.reflection?duration(schedule):null),720),
    pace:Array.isArray(raw?.pace)?days.map((_,i)=>({
      type:['work','rest','reserve'].includes(raw.pace[i]?.type)?raw.pace[i].type:'rest',
      minutes:count(raw.pace[i]?.minutes,1440),
    })):weekPace(schedule),
    plan:validDate(plan?.start)&&Array.isArray(plan.days)&&plan.days.length===30?plan:null,
    firstId:string(raw?.firstId),
    deleted:Array.isArray(raw?.deleted)?raw.deleted.filter(id=>typeof id==='string'&&id.startsWith('plan-')):[],
    reviews:phases.map((_,i)=>reviewLabels.map((__,j)=>string(raw?.reviews?.[i]?.[j]))),
    reviewed:raw?.reviewed===true,
  };
}
export function readAction(storage,notes,schedule) {
  try {return {state:normalizeAction(JSON.parse(storage().getItem(actionKey)??'null'),notes,schedule),available:true};}
  catch {return {state:normalizeAction(null,notes,schedule),available:false};}
}
export function saveAction(storage,state) {
  try {storage().setItem(actionKey,JSON.stringify(state));return true;}
  catch {return false;}
}

const goalChosen=(state,index)=>state.goals.includes(goals[index]);
export function goalReady(state) {
  return filled(state.objective.outcome)||state.goals.some(goal=>goal!=='自由入力')||
    (goalChosen(state,5)&&filled(state.objective.custom));
}
export const paceReady=state=>validDate(state.date)&&state.date<='9999-12-02'&&state.session>0&&state.pace.some(entry=>entry.type==='work'&&entry.minutes>0);
export function calendarTasks(plan) {
  if(!plan)return [];
  return plan.days.flatMap((date,index)=>date.tasks.map(task=>({task,index})));
}
export function actionChecks(state) {
  const tasks=calendarTasks(state.plan);
  return [
    goalReady(state),paceReady(state),Boolean(state.plan&&state.plan.start===state.date),
    tasks.some(({task})=>task.id===state.firstId&&filled(task.title)),state.reviewed,
  ];
}
export const actionCompleted=state=>Boolean(state&&actionChecks(state).every(Boolean));

function taskSpecs(state) {
  const item=state.context.item.trim()||'練習作品';
  const job=state.context.job.trim()||'気になる仕事';
  const skills=state.context.skills.trim()||state.objective.gap.trim()||'必要な操作';
  const applicant=goalChosen(state,3)||goalChosen(state,4);
  const portfolio=goalChosen(state,2)||applicant;
  const production=goalChosen(state,0)||goalChosen(state,1)||portfolio;
  const specs=[
    ['aim',0,'30日後の目標を1文にする',5],
    ['market',0,`${job}の募集から制作物と応募条件を1件分確認する`,10],
    ['skill',0,`${skills}から、先に練習することを1つ選ぶ`,10],
    ['reference',0,`${item}の参考を1件探し、構成をメモする`,10],
  ];
  if(filled(state.context.first))specs.push(['seed',1,state.context.first.trim(),state.session]);
  specs.push(['format',1,`${item}の用途とサイズを調べる`,10],['draft',1,`${item}の構成を下書きする`,15]);
  if(production)specs.push(['make',1,`${item}の1ページ目をCanvaで作る`,15],['polish',2,`${item}の文字・余白・誤字を見直す`,15]);
  if(portfolio)specs.push(['folio',2,'作品に制作の目的と工夫した点を添える',15]);
  if(applicant)specs.push(['profile',2,'プロフィールに載せる経験を書き出す',10],['proposal',3,'気になる募集に合わせて応募文の要点を書く',15]);
  if(goalChosen(state,4))specs.push(['apply',3,'条件と作業時間を確認し、対応できそうなら応募を検討する',10]);
  specs.push(['review',3,'できたことと次の目標を1つずつ書く',10]);
  return specs;
}

export function makePlan(state) {
  if(!goalReady(state)||!paceReady(state))return null;
  const prior=state.plan;
  const calendar=Array.from({length:30},(_,index)=>{
    const date=dayDate(state.date,index);
    const pace=state.pace[weekday(date)];
    const saved=prior?.days[index];
    return {
      date,
      type:saved?.edited?saved.type:pace.type,
      minutes:saved?.edited?saved.minutes:pace.type==='work'?pace.minutes:0,
      note:saved?.note??'',edited:saved?.edited??false,
      tasks:(saved?.tasks??[]).map(task=>({...task})),
    };
  });
  const known=new Set(calendar.flatMap(entry=>entry.tasks.map(task=>task.id)));
  const specs=taskSpecs(state);
  const unit=Math.min(state.session,15,Math.max(...calendar.filter(entry=>entry.type==='work').map(entry=>entry.minutes),1));
  const savedPending=new Map((prior?.pending??[]).map(task=>[task.id,task]));
  const deleted=new Set(state.deleted);
  const previousIds=new Set([...known,...savedPending.keys(),...deleted]);
  const pending=[];
  let cursor=0;
  for(const [key,phase,title,estimate] of specs){
    const prefix=`plan-${key}-`;
    const previousParts=[...previousIds].filter(id=>id.startsWith(prefix)).sort((a,b)=>Number(a.slice(prefix.length))-Number(b.slice(prefix.length)));
    const pieces=Math.ceil(estimate/unit);
    const ids=previousParts.length?previousParts:Array.from({length:pieces},(_,part)=>prefix+part);
    for(const [part,id] of ids.entries()){
      if(deleted.has(id))continue;
      if(known.has(id)) {
        cursor=Math.max(cursor,calendar.findIndex(entry=>entry.tasks.some(task=>task.id===id)));
        continue;
      }
      const saved=savedPending.get(id);
      const minutes=saved?.minutes??Math.min(unit,estimate-part*unit);
      const idx=calendar.findIndex((entry,index)=>index>=Math.max(cursor,phase*7)&&entry.type==='work'&&entry.minutes-entry.tasks.reduce((sum,task)=>sum+task.minutes,0)>=minutes);
      const task=saved?{...saved}:{id,title:pieces>1?`${title}（${part+1}/${pieces}）`:title,minutes,done:false,note:''};
      if(idx<0){
        pending.push(task);
        cursor=calendar.length;
      }else{
        calendar[idx].tasks.push(task);
        cursor=idx;
      }
    }
  }
  const relevant=new Map(pending.map(task=>[task.id,task]));
  for(const task of prior?.pending??[]){
    if(!known.has(task.id))relevant.set(task.id,{...task});
  }
  // A previously unplaced task may have been assigned in the new proposal.
  const placed=new Set(calendar.flatMap(entry=>entry.tasks.map(task=>task.id)));
  return {start:state.date,days:calendar,pending:[...relevant.values()].filter(task=>!placed.has(task.id))};
}
export function planStats(plan,today=localToday()) {
  const assigned=calendarTasks(plan);
  const tasks=assigned.map(({task})=>task).concat(plan?.pending??[]);
  const done=tasks.filter(task=>task.done).length;
  return {
    elapsed:plan?Math.min(30,Math.max(0,Math.floor((Date.parse(today)-Date.parse(plan.start))/dayMs))):0,
    total:tasks.length,done,rate:tasks.length?Math.round(100*done/tasks.length):0,
    minutes:plan?.days.reduce((sum,entry)=>sum+entry.minutes,0)??0,
  };
}

export function formatAction(state) {
  if(!state.plan)return '';
  const {plan}=state;
  const names=state.goals.filter(value=>value!=='自由入力');
  const first=calendarTasks(plan).find(({task})=>task.id===state.firstId)?.task;
  const notes=[...names,state.objective.outcome,state.objective.custom].filter(filled);
  const lines=['30日間アクションプラン','開始日 '+plan.start,...notes.map(value=>'目標 '+value)];
  if(first)lines.push('最初に取り組むタスク '+first.title);
  for (const [index,pace] of state.pace.entries()){
    const label=pace.type==='work'?`作業 ${pace.minutes}分`:pace.type==='reserve'?'予備日':'休息日';
    lines.push(days[index]+' '+label);
  }
  for(const [i,entry] of plan.days.entries()){
    lines.push(`\nDAY${String(i+1).padStart(2,'0')} ${entry.date} ${entry.minutes}分${entry.type==='rest'?' 休息日':entry.type==='reserve'?' 予備日':''}`);
    if(filled(entry.note))lines.push(entry.note);
    for(const task of entry.tasks)lines.push(`${task.done?'完了':'予定'} ${task.title}（${task.minutes}分）${filled(task.note)?' '+task.note:''}`);
  }
  if(plan.pending.length)lines.push('\n未配置タスク',...plan.pending.map(task=>`${task.title}（${task.minutes}分）`));
  for(const [i,review] of state.reviews.entries()){
    const values=review.flatMap((value,j)=>filled(value)?[reviewLabels[j]+' '+value]:[]);
    if(values.length)lines.push('\n'+phases[i][0]+'の振り返り',...values);
  }
  const done=plan.days.flatMap(entry=>entry.tasks).concat(plan.pending).filter(task=>task.done).map(task=>task.title);
  if(done.length)lines.push('\n完了済みタスク',...done);
  return lines.join('\n');
}

export function actionCsv(plan) {
  const rows=[['DAY番号','日付','タスク名','予定時間（分）','完了状態','メモ']];
  for(const [index,entry] of plan.days.entries()){
    const day='DAY'+String(index+1).padStart(2,'0');
    if(!entry.tasks.length)rows.push([day,entry.date,'',entry.minutes,entry.type==='rest'?'休息日':entry.type==='reserve'?'予備日':'予定なし',entry.note]);
    for(const task of entry.tasks)rows.push([day,entry.date,task.title,task.minutes,task.done?'完了':'未完了',[entry.note,task.note].filter(filled).join('\n')]);
  }
  for(const task of plan.pending)rows.push(['未配置','',task.title,task.minutes,task.done?'完了':'未配置',task.note]);
  const csvCell=value=>{
    const text=String(value??'');
    const safe=/^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text)?"'"+text:text;
    return '"'+safe.replaceAll('"','""')+'"';
  };
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
