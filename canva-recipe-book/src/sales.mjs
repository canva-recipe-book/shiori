import {validDate} from './schedule.mjs';
import {crowdProfileStep,normalizeCrowdProfile,profilePrepared} from './crowd-profile.mjs';

export const salesKey='shiori-canva-recipe-book:sales:v1';
export const maxSalesRecords=100;
export const listingFields=[
  ['title','案件タイトル'],['url','募集ページURL','url'],['platform','募集元のサービス名'],['description','仕事内容','textarea'],
  ['deliverable','制作物'],['quantity','制作量'],['pay','報酬'],['unit','報酬の単位'],['deadline','納期'],
  ['requirements','応募条件','textarea'],['skills','必要なスキル','textarea'],['submission','提出が必要なもの','textarea'],
  ['applyBy','応募期限','date'],['interest','気になった理由','textarea'],['unknown','募集文の不明点','textarea'],
];
export const factQuestions=['企業が依頼したい業務は何ですか？','どんな制作物や成果を求めていますか？','応募する人に必要なスキルや条件は何ですか？','納期や稼働条件に無理はありませんか？','不明な点や確認したいことはありますか？'];
export const hypothesisQuestions=['この企業は、なぜ外部の人に依頼するのでしょうか？','どんな課題を解決したいと考えられますか？','その課題に対して、自分はどのように役立てそうですか？'];
export const applicationFields=[
  ['recipient','応募先の企業名または担当者名（任意）'],['reason','応募した理由','textarea'],['attention','企業の募集内容で注目したこと','textarea'],
  ['strength','自分の強み','textarea'],['experience','関連する経験','textarea'],['work','紹介したい制作作品','textarea'],['portfolio','ポートフォリオURL','url'],
  ['services','対応可能な業務','textarea'],['availability','稼働可能な時間'],['questions','企業に確認したいこと','textarea'],['other','その他の伝えたい内容','textarea'],
];
export const styles=['A｜標準的な応募文','B｜簡潔な応募文','C｜経験・作品を詳しく伝える応募文'];
export const reviewGroups=[
  ['募集条件',[['仕事内容を理解している'],['応募条件を確認した'],['納期や制作量を確認した'],['報酬の金額と単位を確認した'],['不明点を整理した']]],
  ['応募文',[['応募先に合わせた内容になっている'],['応募理由が明確である'],['自分の経験を誇張していない'],['誤字脱字を確認した'],['必要な質問に回答している','募集に指定の質問がない場合']]],
  ['提出物',[['ポートフォリオURLが正しい','URLを提出しない場合'],['共有権限を確認した','共有リンクを提出しない場合'],['必要な資料がそろっている','提出資料の指定がない場合'],['個人情報や機密情報を含んでいないか確認した']]],
  ['安全性',[['発注者の情報を確認した'],['契約や報酬の条件を確認した'],['不審な外部誘導や費用請求がないか確認した']]],
];
export const reviewItems=reviewGroups.flatMap(([,items])=>items);
export const recordStatuses=['応募検討中','応募準備中','応募済み','返信あり','面談予定','面談完了','採用','見送り','辞退'];
export const recordFields=[
  ['title','案件名'],['url','募集URL','url'],['platform','募集元'],['description','仕事内容','textarea'],['applied','応募日','date'],['status','応募状況','status'],
  ['reply','返信日','date'],['interview','面談予定日','date'],['outcome','結果'],['next','次に行うこと','textarea'],['due','次の対応期限','date'],
  ['memo','振り返りメモ','textarea'],['letter','使用した応募文（任意）','textarea'],
];
export const reflectionQuestions=['どんな案件に興味を持ちましたか？','応募文を作成するとき、難しかったことは何ですか？','企業の立場で考えて気づいたことはありますか？','次に改善したいことは何ですか？','次の1週間で取り組むことは何ですか？'];
export const salesStepIds=['sales-step-profile',...Array.from({length:6},(_,i)=>'sales-step-'+(i+1))];
export const salesSteps=[crowdProfileStep,'応募する案件を選ぶ','募集内容を分析する','応募文を作成する','ChatGPTで応募文を改善する','応募前の最終確認','応募・営業活動を記録する'];
export const salesChecklist=['クラウドワークス用プロフィールを準備した','応募する案件を1件選んだ','募集内容と企業の目的を整理した','応募文を作成した','応募文を見直した','応募前の確認を行った','営業活動の記録と次の行動を整理した'];

const clean=(value,max=2500)=>typeof value==='string'?value.slice(0,max):'';
const filled=value=>Boolean(value?.trim());
const cleanDate=value=>validDate(value)?value:'';
const pluck=(value,fields)=>Object.fromEntries(fields.map(([key,,type])=>[key,type==='date'?cleanDate(value?.[key]):clean(value?.[key],key==='letter'?12000:2500)]));
const textArray=(value,count,max)=>Array.from({length:count},(_,i)=>clean(value?.[i],max));

export function normalizeRecord(raw){
  const record=pluck(raw,recordFields);
  return {
    ...record,id:clean(raw?.id,80),status:recordStatuses.includes(record.status)?record.status:recordStatuses[0],
    milestones:{
      reply:raw?.milestones?.reply===true||['返信あり','面談予定','面談完了','採用'].includes(record.status),
      interview:raw?.milestones?.interview===true||['面談予定','面談完了'].includes(record.status),
    },
  };
}
export function normalizeSales(raw){
  const records=Array.isArray(raw?.records)?raw.records.map(normalizeRecord).filter(record=>record.id):[];
  return {
    crowdProfile:normalizeCrowdProfile(raw?.crowdProfile),
    listing:pluck(raw?.listing,listingFields),facts:textArray(raw?.facts,factQuestions.length),hypothesis:textArray(raw?.hypothesis,hypothesisQuestions.length),
    confirmation:clean(raw?.confirmation),application:pluck(raw?.application,applicationFields),drafts:textArray(raw?.drafts,styles.length,12000),
    style:[0,1,2].includes(raw?.style)?raw.style:0,advice:clean(raw?.advice,12000),preview:clean(raw?.preview,24000),
    revised:raw?.revised===true,review:reviewItems.map((item,i)=>raw?.review?.[i]==='ok'?'ok':item[1]&&raw?.review?.[i]==='na'?'na':''),
    records:[...new Map(records.map(record=>[record.id,record])).values()].slice(0,maxSalesRecords),
    reflection:textArray(raw?.reflection,reflectionQuestions.length),
    next:{task:clean(raw?.next?.task),date:cleanDate(raw?.next?.date),done:raw?.next?.done===true},
  };
}
export function readSales(storage){
  try{return {state:normalizeSales(JSON.parse(storage().getItem(salesKey)??'null')),available:true};}
  catch{return {state:normalizeSales(),available:false};}
}
export function saveSales(storage,state){
  try{storage().setItem(salesKey,JSON.stringify(state));return true;}
  catch{return false;}
}
export function listingFromResearch(record){
  return pluck({...record,submission:record.portfolio&&record.portfolio!=='未記載'?'ポートフォリオ：'+record.portfolio:''},listingFields);
}
export function salesChecks(state){
  return [
    profilePrepared(state.crowdProfile),
    [state.listing.title,state.listing.description,state.listing.requirements].every(filled),
    [state.facts[0],state.facts[1],state.hypothesis[2]].every(filled),
    state.drafts.some(filled),
    state.revised,
    state.review.every(Boolean),
    state.records.some(record=>filled(record.title)&&filled(record.next)),
  ];
}
export const salesCompleted=state=>Boolean(state&&salesChecks(state).every(Boolean));

const lines=entries=>entries.flatMap(([label,value])=>filled(value)?[label+'：'+value.trim()]:[]);
export function applicationDraft(listing,application,style){
  if(![listing.title,...Object.values(application)].some(filled))return '';
  const value=key=>application[key].trim();
  const sections=[
    value('recipient')?value('recipient')+' 様':'ご担当者様',
    ['はじめまして。',filled(listing.title)?`「${listing.title.trim()}」の募集を拝見しました。`:'募集内容を拝見しました。'].join(''),
    ...lines([['応募理由',value('reason')],['募集内容で注目した点',value('attention')]]),
    ...lines(style===1?[['関連する経験・作品',value('experience')||value('work')||value('strength')]]:style===2?
      [['関連する経験',value('experience')],['制作作品',value('work')],['自分の強み',value('strength')]]:
      [['経験と強み',[value('experience'),value('strength')].filter(Boolean).join('／')],['制作作品',value('work')]]),
    ...lines([['ポートフォリオ',value('portfolio')],['対応可能な業務',value('services')],['稼働可能な時間',value('availability')],['確認したいこと',value('questions')],
      ...(style===1?[]:[['補足',value('other')]])]),
    'ご検討いただけますと幸いです。どうぞよろしくお願いいたします。',
  ];
  return sections.join(style===1?'\n':'\n\n');
}
export function redactSalesText(value,known){
  for(const word of known.map(item=>item.trim()).filter(Boolean).sort((a,b)=>b.length-a.length))value=value.replaceAll(word,'［非公開］');
  return value.replace(/https?:\/\/[^\s\u3000<>]+/gi,'［URL省略］')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,'［連絡先省略］')
    .replace(/(?:\+81[ -]?|0)(?:\d[ -]?){9,10}\b/g,'［連絡先省略］');
}
export function reviewPrompt(state,displayName=''){
  const {listing,application,hypothesis}=state;
  const restricted=[application.recipient,displayName].filter(Boolean);
  const format=value=>redactSalesText(value,restricted).trim()||'（要確認）';
  return `【応募文改善プロンプト】

あなたは、フリーランスの営業メンターです。
以下の募集内容と応募文を確認し、企業の立場から、より伝わりやすい応募文に改善してください。

【募集内容】
${format(listing.description)}

【応募条件】
${format(listing.requirements)}

【企業の目的について考えた仮説】
${format(hypothesis.slice(0,2).filter(filled).join('\n'))}

【応募者の経験と強み】
${format(lines([['経験',application.experience],['強み',application.strength]]).join('\n'))}

【現在の応募文】
${format(state.drafts[state.style])}

【添削してほしいこと】
1. 応募理由が伝わっているか
2. 募集内容との接点が明確か
3. 自分がどのように貢献できるかが伝わるか
4. 過度な自己アピールがないか
5. 文章が長すぎないか
6. 企業の目的を決めつけていないか
7. 実際にない経験や成果を追加していないか
8. 応募条件に対する回答が不足していないか

【出力形式】
① 良い点
② 改善した方がよい点
③ 改善後の応募文
④ 改善理由
⑤ 応募前に確認すべき点

【重要】
応募者の経験や実績を創作せず、確認できない情報は「要確認」としてください。
企業の課題についての仮説を、事実として断定しないでください。`;
}
export function salesStats(records){
  return {
    total:records.length,
    applied:records.filter(record=>validDate(record.applied)).length,
    replied:records.filter(record=>validDate(record.reply)||record.milestones.reply).length,
    interviewed:records.filter(record=>validDate(record.interview)||record.milestones.interview).length,
    hired:records.filter(record=>record.status==='採用').length,
  };
}
export function salesCsv(records){
  const cells=[['案件名','募集元','応募日','ステータス','返信日','面談予定日','次の対応期限','次の行動','振り返りメモ'],
    ...records.map(record=>[record.title,record.platform,record.applied,record.status,record.reply,record.interview,record.due,record.next,record.memo])];
  return '\uFEFF'+cells.map(row=>row.map(value=>{
    const text=/^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(value)?"'"+value:value;
    return '"'+text.replaceAll('"','""')+'"';
  }).join(',')).join('\r\n')+'\r\n';
}
export function salesSummary(state){
  return [...lines(listingFields.map(([key,label])=>[label,state.listing[key]])),
    ...lines([['企業の目的について考えた仮説',state.hypothesis.slice(0,2).filter(filled).join('\n')],
      ['どう役立てそうか',state.hypothesis[2]],['自分の強み',state.application.strength],
      ['企業への確認事項',[state.confirmation,state.application.questions].filter(filled).join('\n')],
      ['応募文',state.drafts[state.style]]])].join('\n\n');
}
