import {baseDesignPrompt,designPrompt,revisionPrompt} from '../src/ai-design.mjs';
import {normalizePractice,practiceChecks} from '../src/practice.mjs';
import {actionChecks,actionCsv,goals,makePlan,normalizeAction,planStats,weekPace} from '../src/action-plan.mjs';
import {analyzeRows,dailySummary,formatSchedule,normalizeSchedule,previewWeeklyBatch,readSchedule,saveSchedule,validDate} from '../src/schedule.mjs';
import {normalizeResearch,readResearch,writeResearch,researchChecks,safeListingUrl,formatResearch} from '../src/research.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {normalize,toggleFavorite,completed,recipe01Checks,recipe02Handoff,readState,writeState} from '../src/state.mjs';
import {jobs} from '../src/jobs.mjs';
import {recipes,stages} from '../src/recipes.mjs';
import {home} from '../src/home.mjs';
import {recipe01,formatRecipe01Result} from '../src/recipe01.mjs';

test('カタログは6件、完了対象は01〜06',()=>{
  assert.equal(recipes.length,6);
  assert.equal(stages.length,6);
  assert.equal(jobs.length,10);
  assert.deepEqual(recipes.filter(recipe=>recipe.status==='ready').map(recipe=>recipe.id),['01','02','03','04','05','06']);
  assert.equal((home(normalize()).match(/class="card-status">(?:一部)?準備中/g) ?? []).length,0);
  assert.equal((recipe01().match(/<details>/g) ?? []).length,10);
});

test('お気に入りは3件まで。最初の仕事を解除すると関連するチェックが外れる',()=>{
  let state = normalize({favorites:['01','02','03'],first:'02',checks:[true,true,true,true]});
  assert.equal(toggleFavorite(state,'04'),state);
  state = toggleFavorite(state,'02');
  assert.deepEqual(state.favorites,['01','03']);
  assert.equal(state.first,'');
  assert.deepEqual(state.checks,[true,true,true,true]);
  assert.deepEqual(recipe01Checks(state),[false,false,false,false]);
  assert.equal(completed(state),false);
});

test('保存し直した回答、候補、チェックが読み戻せる',()=>{
  const map = new Map();
  const storage = () => ({setItem:(key,value)=>map.set(key,value),getItem:key=>map.get(key)});
  const state = normalize({favorites:['01','03','05'],first:'03',answers:{roles:'接客',requests:'案内',daily:'予定',interests:'画像'},openedJobs:jobs.map(job=>job.id),plan:{reason:'動画が好き'},checks:[true,true,true,true]});
  assert.equal(writeState(storage,state),true);
  assert.deepEqual(readState(storage),{state,available:true});
  assert.match(home(state),/<b>0<\/b> \/ 6 完了/);
});

test('壊れた値と保存できないブラウザに対応',()=>{
  assert.deepEqual(normalize({favorites:['99','02','02','03','04','05'],first:'05'}).favorites,['02','03','04']);
  assert.equal(normalize({favorites:['01'],first:'02'}).first,'');
  const storage = () => {throw new Error('blocked');};
  assert.equal(readState(storage).available,false);
  assert.equal(writeState(storage,normalize()),false);
});

test('旧データを保持し、引き継ぎ内容と完了状態を計算する',()=>{
  const old = {favorites:['01','02','03'],first:'01',answers:{roles:'接客'},plan:{reason:'写真が好き',research:'枚数'},checks:[true,true,true,true],otherRecipe:{finished:true}};
  const state = normalize(old);
  assert.deepEqual(state.otherRecipe,old.otherRecipe);
  assert.deepEqual(state.checks,old.checks);
  assert.equal(completed(state),false);
  assert.deepEqual(recipe02Handoff(state),{jobId:'01',jobTitle:'Instagramフィード投稿制作',reason:'写真が好き',practice:'',research:'枚数'});
  assert.equal(recipe02Handoff(toggleFavorite(state,'01')),null);
  state.answers = {roles:'接客',requests:'案内',daily:'予定',interests:'　'};
  assert.equal(recipe01Checks(state)[2],false);
});

test('結果コピーは部分入力に対応し、空欄と入力例を含めない',()=>{
  assert.equal(formatRecipe01Result(normalize()),'');
  const state = normalize({favorites:['03'],first:'03',plan:{practice:' 表紙を1枚 '},answers:{roles:'接客',daily:'　'}});
  assert.equal(recipe02Handoff(state).practice,' 表紙を1枚 ');
  const result = formatRecipe01Result(state);
  assert.match(result,/気になるお仕事\n・YouTubeサムネイル制作/);
  assert.match(result,/最初に練習したい制作物\n表紙を1枚/);
  assert.match(result,/Q1.*\n接客/);
  assert.doesNotMatch(result,/選んだ理由|Q2|Q3|Q4|例　/);
});

test('RECIPE02の完了は異なる3件の主要項目、選択、練習計画に連動する',()=>{
  const state=normalizeResearch();
  state.read=[true,true];
  state.practice={item:'投稿',first30:'表紙の構成を考える'};
  state.selected='0';
  assert.equal(researchChecks(state)[3],false);
  state.comparison.reason='作業量を確認しやすい';
  state.records=state.records.map((record,i)=>({...record,title:'制作例',url:'https://example.com/'+i,description:'画像を制作',pay:'1,500円',unit:'1投稿',deadline:'5日',canva:'使用可'}));
  assert.deepEqual(researchChecks(state),[true,true,true,true,true]);
  state.records[2].url=state.records[1].url+'?utm_source=test';
  assert.deepEqual(researchChecks(state),[true,true,false,true,true]);
  state.records[2].url='javascript:alert(1)';
  assert.deepEqual(researchChecks(state),[true,true,false,true,true]);
  assert.equal(safeListingUrl(state.records[2].url),'');
  assert.match(formatResearch(state,null),/報酬の単位：1投稿/);
});

test('RECIPE02の書き込みはRECIPE01の保存キーや値を変更しない',()=>{
  const saved=new Map();
  const storage=()=>({setItem:(key,value)=>saved.set(key,value),getItem:key=>saved.get(key)});
  const original=normalize({favorites:['01'],first:'01',plan:{practice:'パンの表紙'}});
  assert.equal(writeState(storage,original),true);
  const research=normalizeResearch({records:[{url:'書きかけ'}]});
  assert.equal(writeResearch(storage,research),true);
  assert.deepEqual(readState(storage).state,original);
  assert.equal(readResearch(storage).state.records[0].url,'書きかけ');
});

test('日付をまたぐ予定と重複を集計し、睡眠と予定外の時間を分ける',()=>{
  const state=normalizeSchedule({wake:'07:00',bed:'00:30',daily:[
    {name:'仕事',start:'23:30',end:'00:15',category:'仕事'},
    {name:'休息',start:'23:45',end:'00:30',category:'休息'},
    {name:'同時刻',start:'10:00',end:'10:00',category:'その他'},
  ]});
  const summary=dailySummary(state);
  assert.equal(summary.activity.total,60);
  assert.equal(summary.sleep,390);
  assert.equal(summary.rest,45);
  assert.deepEqual(summary.activity.entries.map(entry=>[entry.valid,entry.overlap]),[[true,true],[true,true],[false,false]]);
  assert.deepEqual(summary.gaps,[[420,1410]]);
});

test('日曜深夜から月曜へまたがる予定を週の合計に一度だけ数える',()=>{
  const schedule=normalizeSchedule({weekly:[
    {weekday:'日曜日',start:'23:30',end:'00:30',task:'画像制作'},
    {weekday:'月曜日',start:'00:00',end:'01:00',task:'画像確認'},
    {weekday:'水曜日',start:'10:00',end:'10:30',task:'資料作り'},
  ]});
  assert.equal(analyzeRows(schedule.weekly,true).total,120);
  assert.match(formatSchedule(schedule),/日曜日 23:30〜翌00:30/);
  assert.equal(validDate('2028-02-29'),true);
  assert.equal(validDate('2026-02-29'),false);
});

test('RECIPE03は未保存時だけRECIPE02の最初の作業を提案する',()=>{
  const saved=new Map();
  const storage=()=>({getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)});
  const state=readSchedule(storage,'パンの画像を作る').state;
  assert.equal(state.first.task,'パンの画像を作る');
  state.first.task='';
  assert.equal(saveSchedule(storage,state),true);
  assert.equal(readSchedule(storage,'別の作業').state.first.task,'');
});

test('RECIPE04は重複しない週間作業枠を使い、開始日から30日分を配置する',()=>{
  const schedule=normalizeSchedule({weekly:[
    {weekday:'月曜日',start:'08:00',end:'08:15',task:'制作'},
    {weekday:'月曜日',start:'08:05',end:'08:20',task:'見直し'},
  ]});
  const pace=weekPace(schedule);
  assert.equal(pace[0].minutes,20);
  const state=normalizeAction({goals:[goals[0]],date:'2028-02-28',session:15},{},schedule);
  state.plan=makePlan(state);
  assert.equal(state.plan.days.length,30);
  assert.equal(state.plan.days[1].date,'2028-02-29');
  assert.equal(state.plan.days[29].date,'2028-03-28');
  assert.ok(state.plan.pending.length>0);
  for(const entry of state.plan.days){
    assert.ok(entry.tasks.reduce((total,task)=>total+task.minutes,0)<=entry.minutes);
    if(entry.type==='rest')assert.equal(entry.tasks.length,0);
  }
  const task=state.plan.days[0].tasks[0];
  state.firstId=task.id;
  state.reviewed=true;
  assert.deepEqual(actionChecks(state),[true,true,true,true,true]);
  assert.equal(planStats(state.plan,'2028-03-02').elapsed,3);
  assert.equal(planStats(state.plan).rate,0);
  task.title='=要確認';
  task.done=true;
  assert.match(actionCsv(state.plan),/^\uFEFF"DAY番号"/);
  assert.match(actionCsv(state.plan),/"'=要確認"/);
  const updated=makePlan(state);
  assert.deepEqual(updated.days[0].tasks[0],task);
  assert.ok(planStats(updated).rate>0);
  state.session=5;
  const resized=makePlan(state);
  assert.equal(planStats(resized).total,planStats(updated).total);
  assert.deepEqual(resized.days[0].tasks[0],task);
});

test('週間予定の一括登録は日曜深夜の重複を除き、隣接する予定を許可する',()=>{
  const weekly=[{weekday:'日曜日',start:'23:30',end:'00:30',task:'既存',memo:''}];
  const draft={start:'00:15',end:'01:15',task:'制作',memo:''};
  const {available,conflicts,duration,total,resultTotal}=previewWeeklyBatch(weekly,['月曜日','水曜日','水曜日'],draft);
  assert.deepEqual(available,[{weekday:'水曜日',...draft}]);
  assert.deepEqual(conflicts,weekly);
  assert.deepEqual([duration,total,resultTotal],[60,120,120]);
  assert.equal(previewWeeklyBatch(weekly,['月曜日'],{...draft,start:'00:30'}).available.length,1);
  assert.equal(previewWeeklyBatch(weekly,['月曜日'],{...draft,end:draft.start}),null);
  assert.equal(previewWeeklyBatch(weekly,[],draft),null);
  assert.equal(previewWeeklyBatch(weekly,['月曜日'],{...draft,task:' '}),null);
});

test('AI制作は旧制作チェックを維持し、新しい確認と振り返りで完了を判定する',()=>{
  const state=normalizePractice({
    brief:Array(5).fill('回答'),references:[['','余白','']],production:Array(5).fill(true),confirmed:true,
    revision:['写真の見せ方','見出しを修正','情報の順番'],generated:true,
    canvaReview:Array(5).fill(true),finalReview:Array(8).fill(true),reflection:Array(4).fill('記録'),
  });
  assert.deepEqual(practiceChecks(state),[true,false,true,true,true,true]);
  assert.ok(practiceChecks(state,[{}]).every(Boolean));
  state.references[0][0]='https://example.com/post';
  assert.ok(practiceChecks(state).every(Boolean));
  assert.ok(state.production.every(Boolean)&&state.confirmed);
  assert.equal(designPrompt([]),baseDesignPrompt);
  assert.match(designPrompt(['余白','ベージュ']),/希望する配色：ベージュ/);
  assert.match(revisionPrompt('写真を大きく'),/【修正したい点】\n写真を大きく/);
});

test('ポートフォリオの取り込みは架空案件の区分を維持し、承認済みの連絡先だけを掲載する',async()=>{
  const {importPractice,normalizePortfolio,portfolioChecks,portfolioText,profileDraft,workDraft}=await import('../src/portfolio.mjs');
  const original=normalizePractice({result:['パンの投稿','https://example.com/view','Instagram投稿3枚'],reflection:['AIで案を作った','','見出しを直した','']});
  const imported=importPractice(original);
  assert.equal(imported.type,'架空案件の練習作品');
  assert.equal(imported.adjust,'見出しを直した');
  const state=normalizePortfolio({works:[{...imported,id:'test',type:'実際の受注案件',story:workDraft(imported)}],
    reviewed:true,confirmed:true,finish:Array(6).fill(true),contact:'work@example.com',profile:{experience:'接客経験'},
    experience:{roles:'接客',skills:'情報整理',canva:'投稿制作'},strengths:['情報を整理する']});
  assert.equal(state.works[0].type,'架空案件の練習作品');
  state.short=profileDraft(state.profile,true);
  assert.match(state.short,/接客経験/);
  assert.ok(portfolioChecks(state).every(Boolean));
  assert.doesNotMatch(portfolioText(state),/work@example.com/);
  state.contactApproved=true;
  assert.match(portfolioText(state),/work@example.com/);
  assert.doesNotMatch(portfolioText(state,true),/work@example.com/);
  assert.equal(original.result[0],'パンの投稿');
});

test('営業記録は実際の応募日で数え、CSVの数式を無害化する',async()=>{
  const {normalizeRecord,normalizeSales,salesChecks,salesCsv,salesStats,reviewPrompt}=await import('../src/sales.mjs');
  const advanced=normalizeRecord({id:'a',title:'=案件',status:'面談予定',applied:'2026-12-02',interview:'2026-12-05'});
  const missing=normalizeRecord({id:'b',title:'未応募',status:'応募準備中',applied:'2026-02-30',next:'条件を読む'});
  assert.deepEqual(salesStats([normalizeRecord({...advanced,status:'見送り'}),missing]),{total:2,applied:1,replied:1,interviewed:1,hired:0});
  assert.match(salesCsv([advanced]),/^\uFEFF"案件名"/);
  assert.match(salesCsv([advanced]),/"'=案件"/);
  const state=normalizeSales({listing:{title:'案件',description:'連絡先 foo@example.com',requirements:'指定なし'},
    application:{recipient:'非公開担当者'},drafts:['非公開担当者 様 https://example.com/private'],review:Array(17).fill('na'),records:[missing]});
  assert.equal(salesChecks(state)[5],false);
  assert.equal(salesChecks(state)[6],true);
  assert.doesNotMatch(reviewPrompt(state),/非公開担当者|foo@example|https:\/\//);
});

test('既存の営業データを保持し、クラウドワークス用の下書きだけで追加の完了条件を満たせる',async()=>{
  const {normalizeSales,salesChecks,salesStepIds}=await import('../src/sales.mjs');
  const {appealDraft,appealLimit,normalizeCrowdProfile,selfPrDraft}=await import('../src/crowd-profile.mjs');
  const old=normalizeSales({drafts:['手編集した応募文'],records:[{id:'old',title:'案件名',next:'条件を確認'}],revised:true});
  assert.equal(salesChecks(old).length,7);
  assert.equal(salesChecks(old)[0],false);
  assert.equal(salesChecks(old)[4],true);
  assert.equal(salesChecks(old)[6],true);
  const state=normalizeSales({...old,crowdProfile:{pr:'自己PR',services:'投稿画像制作',skills:'Canva'}});
  assert.equal(salesChecks(state)[0],true);
  assert.equal(state.crowdProfile.setup.some(Boolean),false);
  assert.deepEqual(state.drafts,old.drafts);
  assert.deepEqual(state.records,old.records);
  assert.equal(salesStepIds[1],'sales-step-1');
  const profile=normalizeCrowdProfile({services:'Instagram投稿画像の制作',skills:'Canva'});
  assert.ok([...appealDraft(profile)].length<=appealLimit);
  assert.match(selfPrDraft(profile),/Canva/);
});

test('クライアント対応は架空と実案件を分離し、どちらか一方の全工程で完了する',async()=>{
  const {normalizeClientWork,clientWorkCompleted,workChecks,importSalesWork,buildMessage,deliveryReady,hasPlaceholder}=await import('../src/client-work.mjs');
  const state=normalizeClientWork({mode:'real',practice:{
    hearing:{purpose:'告知',target:'近隣の方',medium:'Instagram'},selected:['purpose','target','assets'],
    terms:{deliverable:{status:'known',value:'投稿'},quantity:{status:'known',value:'3枚'}},conditionsReviewed:true,
    revision:['曖昧な点','確認する点','返信する内容'],retro:Array(6).fill('振り返り'),followReviewed:true,
    messages:{start:{text:'制作開始'},delivery:{text:'納品案'}},
    delivery:Array.from({length:14},()=>({status:'ok'})),
  }});
  assert.equal(state.real.hearing.purpose,'');
  assert.ok(workChecks(state.practice,'practice').every(Boolean));
  assert.equal(clientWorkCompleted(state),true);
  assert.match(buildMessage(state.practice,'hearing'),/どのような方/);
  assert.ok(hasPlaceholder(buildMessage(state.real,'delay')));
  assert.equal(deliveryReady({status:'na',reason:'添付のみ'},11,'real'),true);
  assert.equal(deliveryReady({status:'na',reason:'理由'},0,'real'),false);
  const sales={listing:{title:'候補',url:'https://example.com/work',unknown:'素材'},confirmation:'権限',
    application:{questions:'枚数'},hypothesis:['来店の認知拡大']};
  const record={title:'実際の募集',url:'https://example.com/work',status:'採用'};
  assert.match(importSalesWork(record,sales).questions,/素材.*権限.*枚数/s);
  assert.equal(importSalesWork(record,sales).status,'採用');
  state.practice.retro[0]='';
  assert.equal(clientWorkCompleted(state),false);
});

test('カレンダーは週間の曜日を展開し、30日タスクを優先して重複枠を分割する',async()=>{
  const {buildCalendar,normalizeCalendar,calendarIcs,splitMinute}=await import('../src/calendar-export.mjs');
  const weekly=[
    {weekday:'月曜日',start:'09:00',end:'10:00',task:'作業枠',memo:''},
    {weekday:'日曜日',start:'23:30',end:'00:30',task:'日曜の作業',memo:''},
  ];
  const plan={start:'2026-12-07',pending:[{title:'未配置'}],days:[
    {date:'2026-12-07',minutes:60,tasks:[
      {id:'first',title:'案件リサーチ',minutes:15,note:'行1\n行2,続き;区切り\\最後'},
      {id:'overflow',title:'長いタスク',minutes:50},
    ]},
  ]};
  const settings=normalizeCalendar({mode:'both',start:'2026-12-07',end:'2026-12-14',period:'custom',zone:'Asia/Tokyo'});
  const before=JSON.stringify([weekly,plan]);
  const result=buildCalendar(weekly,plan,settings);
  assert.match(result.notices.join(' '),/未配置タスク 1 件/);
  const insufficient=result.events.find(event=>event.title==='長いタスク');
  assert.match(insufficient.issue,/時間が足りない/);
  const first=result.exportable.find(event=>event.title==='案件リサーチ');
  const night=result.exportable.find(event=>event.title==='日曜の作業');
  // The Sunday work slot is also available just after midnight on Monday.
  assert.deepEqual(splitMinute(first.from),['2026-12-07','00:00']);
  assert.deepEqual(splitMinute(night.to),['2026-12-14','00:30']);
  assert.ok(result.exportable.some(event=>event.date==='2026-12-14'&&event.title==='作業枠'));
  settings.edits[first.id]={event:{date:'2026-12-07',start:'09:15',endDate:'2026-12-07',end:'09:30',title:'案件リサーチ',memo:first.memo}};
  const updated=buildCalendar(weekly,plan,settings);
  assert.equal(updated.exportable.filter(event=>event.trimmed).length,2);
  const ics=calendarIcs(updated.exportable,settings,new Date('2026-12-07T00:00:00Z'));
  assert.match(ics,/DTSTART:20261207T001500Z/);
  assert.ok(ics.includes('DESCRIPTION:行1\\n行2\\,続き\\;区切り\\\\最後'));
  assert.doesNotMatch(ics,/未配置|長いタスク/);
  assert.equal(JSON.stringify([weekly,plan]),before);
});

test('iCalendarはタイムゾーン、夏時間とUTF-8の折り返しを扱う',async()=>{
  const {buildCalendar,normalizeCalendar,calendarIcs}=await import('../src/calendar-export.mjs');
  const weekly=[{weekday:'日曜日',start:'02:30',end:'03:30',task:'長い日本語の予定'.repeat(12),memo:''}];
  for(const [date,start,pattern] of [['2026-03-08','02:30',/存在しない/],['2026-11-01','01:30',/2回あります/]]){
    const settings=normalizeCalendar({mode:'weekly',start:date,end:date,period:'custom',zone:'America/New_York'});
    const reply=buildCalendar([{...weekly[0],start}],null,settings);
    assert.match(reply.events[0].issue,pattern);
    assert.equal(reply.exportable.length,0);
  }
  for(const zone of ['Australia/Perth','Asia/Makassar']){
    const settings=normalizeCalendar({mode:'weekly',start:'2026-12-06',end:'2026-12-06',period:'custom',zone});
    const result=buildCalendar(weekly,null,settings);
    const text=calendarIcs(result.exportable,settings);
    assert.match(text,/DTSTART:20261205T183000Z/);
    assert.ok(text.split('\r\n').every(line=>Buffer.byteLength(line)<=75));
    assert.ok(text.replaceAll('\r\n ','').includes('SUMMARY:'+weekly[0].task));
    assert.equal(result.exportable[0].id,buildCalendar(weekly,null,settings).exportable[0].id);
  }
});

test('カレンダーは重複を警告し、週間枠なしでも日付別の開始時刻を使用できる',async()=>{
  const {buildCalendar,normalizeCalendar,splitMinute}=await import('../src/calendar-export.mjs');
  const weekly=[
    {weekday:'月曜日',start:'09:00',end:'10:00',task:'制作',memo:''},
    {weekday:'月曜日',start:'09:30',end:'10:30',task:'確認',memo:''},
    {weekday:'月曜日',start:'09:00',end:'10:00',task:'制作',memo:''},
  ];
  let settings=normalizeCalendar({mode:'weekly',start:'2026-12-07',end:'2026-12-07',period:'custom',zone:'Asia/Tokyo'});
  const result=buildCalendar(weekly,null,settings);
  assert.equal(result.events.filter(event=>event.duplicate).length,1);
  assert.equal(result.events.filter(event=>event.conflict).length,2);
  assert.equal(result.exportable.length,0);
  settings.edits[result.events.find(event=>event.title==='確認').id]={excluded:true};
  assert.equal(buildCalendar(weekly,null,settings).exportable.length,1);
  const plan={start:'2026-12-07',days:[{date:'2026-12-07',minutes:40,tasks:[{id:'a',title:'作業',minutes:30}]}]};
  settings=normalizeCalendar({mode:'plan',timing:'manual',common:'09:00',weekdays:['10:00'],dates:{'2026-12-07':'23:45'},zone:'Asia/Tokyo'});
  const [event]=buildCalendar([],plan,settings).exportable;
  assert.deepEqual(splitMinute(event.from),['2026-12-07','23:45']);
  assert.deepEqual(splitMinute(event.to),['2026-12-08','00:15']);
});
