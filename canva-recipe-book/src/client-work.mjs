import {safeListingUrl} from './research.mjs';
import {redactSalesText} from './sales.mjs';

export const clientWorkKey='shiori-canva-recipe-book:client-work:v1';
export const clientModes=['practice','real'];
export const clientSteps=['ヒアリングで必要な情報を整理する','制作条件を確認する','制作中の連絡・修正対応を学ぶ','納品と完了報告を準備する','振り返りと継続依頼への対応'];
export const clientChecks=['ヒアリングで確認する項目を整理した','制作条件を確認・整理した','制作中の連絡・修正対応を練習した','納品前チェックと納品メッセージを準備した','振り返りと継続依頼への対応を確認した'];
export const caseFields=[['title','案件名'],['description','依頼内容'],['deliverable','制作物'],['client','クライアント名または呼称（任意）'],['url','募集URL（任意）'],['status','応募ステータス（参考）'],['questions','応募時の確認事項（参考）'],['hypothesis','企業の目的について考えた仮説（参考）']];
export const hearingFields=[
  ['purpose','制作の目的','今回の制作で特に実現したいことを教えていただけますか。'],
  ['target','ターゲット','主にどのような方に届けたいか教えていただけますか。'],
  ['medium','制作物と使用媒体','制作物を使う媒体や掲載場所を教えていただけますか。'],
  ['content','掲載する情報','必ず掲載したい文章や情報を教えていただけますか。'],
  ['style','希望するデザイン','希望する雰囲気や参考デザインがあれば教えていただけますか。'],
  ['assets','素材の支給','使用できる写真やロゴ、テキストのご用意について教えていただけますか。'],
  ['success','完成のイメージ','どのような仕上がりなら目的に合うとお考えでしょうか。'],
  ['unknown','不明点・追加確認事項','制作前にほかに確認しておくべき点があれば教えていただけますか。'],
];
export const terms=[
  ['deliverable','制作物',true],['quantity','制作点数',true],['size','画像サイズ'],['scope','担当する作業範囲',true],
  ['copy','文章作成の有無'],['assets','素材準備の担当'],['first','初稿の提出日'],['deadline','最終納期',true],
  ['pay','報酬金額',true],['unit','報酬の単位'],['payment','支払条件',true],['revisionScope','修正対応の範囲'],
  ['revisions','修正回数',true],['extras','追加作業の扱い'],['format','納品形式',true],['method','納品先・納品方法'],
  ['rights','著作権や利用範囲に関する合意事項',true],['other','その他の条件'],
];
export const revisions=['この修正依頼で、内容が曖昧な部分はどこですか？','クライアントに確認したいことは何ですか？','どのような返信をしますか？'];
export const retros=['今回、良かった対応は何ですか？','ヒアリングで改善したいことはありますか？','制作中の連絡で気づいたことはありますか？','納品前に確認しておいて良かったことは何ですか？','次回、改善したいことは何ですか？','今後、対応してみたい仕事は何ですか？'];
export const deliveryGroups=[
  ['依頼内容',[['制作物の内容が依頼に合っている',true],['必要な情報が掲載されている',true],['未確認情報が残っていない',true],['誤字脱字がない',true],['承認済みの修正が反映されている']]],
  ['ファイル',[['指定サイズで書き出した'],['指定のファイル形式になっている',true],['ファイル名が分かりやすい'],['必要なデータがすべてそろっている',true],['画像や素材の利用条件を確認した',true]]],
  ['納品条件',[['納品先を確認した',true],['共有権限を確認した'],['納期を確認した',true],['納品メッセージを準備した',true]]],
];
export const deliveryChecks=deliveryGroups.flatMap(([,items])=>items);
const greeting='お世話になっております。';
const signoff='どうぞよろしくお願いいたします。';

export const templates=[
  {id:'hearing',title:'ヒアリング依頼',category:'事前確認',fields:[]},
  {id:'terms',title:'制作条件の確認',category:'事前確認',fields:[]},
  {id:'start',title:'制作開始の連絡',category:'制作中',fields:[['date','初稿の提出予定日']],build:v=>[greeting,'制作内容を確認しましたので、作業を進めます。',`初稿は${v('date','提出予定日')}にお送りする予定です。`,signoff]},
  {id:'draft',title:'初稿提出',category:'制作中',fields:[['purpose','制作の目的'],['effort','工夫したこと'],['method','初稿の確認方法']],build:v=>[greeting,'初稿をお送りします。',`目的：${v('purpose','制作の目的')}\n工夫した点：${v('effort','工夫したこと')}\n確認方法：${v('method','初稿の確認方法')}`,'ご確認いただき、修正のご希望があればお知らせください。',signoff]},
  {id:'revision',title:'修正依頼への返信',category:'制作中',fields:[['changes','修正内容・確認したいこと'],['date','再提出の予定']],build:v=>['ご確認いただき、ありがとうございます。','修正について、以下の認識で相違がないか確認させてください。',`${v('changes','修正内容・確認事項')}\n再提出の予定：${v('date','再提出の予定')}`,'認識をそろえたうえで修正を進めます。',signoff]},
  {id:'extra',title:'追加作業の相談',category:'制作中',fields:[['task','追加作業の内容'],['proposal','納期や費用の相談内容']],build:v=>['追加のご相談をいただき、ありがとうございます。',`${v('task','追加作業の内容')}は、当初の対応範囲に含まれない可能性があります。`,`進める前に、対応内容と納期・費用を確認させてください。\n${v('proposal','相談内容')}`,signoff]},
  {id:'delay',title:'納期変更の相談',category:'制作中',fields:[['reason','変更が必要な理由'],['oldDate','当初の提出日'],['newDate','新しい提出候補日']],build:v=>[greeting,`${v('reason','変更が必要な理由')}により、当初の提出日（${v('oldDate','当初の提出日')}）での提出が難しい見込みです。`,`ご迷惑をおかけし申し訳ありません。${v('newDate','新しい提出候補日')}での提出をご相談できますでしょうか。`,signoff]},
  {id:'remind',title:'返信がない場合の確認',category:'制作中',fields:[['topic','確認したい内容']],build:v=>[greeting,`先日お送りした${v('topic','確認事項')}について、進行状況を確認したくご連絡しました。`,'お手すきの際に、ご確認状況をお知らせいただけますと幸いです。',signoff]},
  {id:'delivery',title:'納品メッセージ',category:'納品',fields:[['client','クライアント名'],['title','案件名'],['items','納品物'],['format','ファイル形式'],['url','共有URL（任意）'],['method','提出方法'],['note','連絡事項（任意）']],
    build:(v,input)=>[greeting,`ご依頼いただいた「${v('title','案件名')}」の制作が完了しましたので、納品いたします。`,
      `【納品内容】\n${v('items','納品物')}\nファイル形式：${v('format','ファイル形式')}`,
      `【納品方法】\n${input.url||v('method','共有URLまたは提出方法')}`,input.url&&input.method?input.method:'',input.note,'お手数ですが、ご確認をお願いいたします。',signoff]},
  {id:'thanks',title:'納品後のお礼',category:'納品後',fields:[['effort','制作で意識したこと']],build:v=>['この度はご依頼いただき、ありがとうございました。',`今回の制作では、${v('effort','制作で意識したこと')}を大切にしました。`,'制作についてご不明な点がありましたら、お知らせください。','引き続き、どうぞよろしくお願いいたします。']},
  {id:'follow',title:'継続依頼についての案内',category:'納品後',fields:[['services','今後も対応できる内容']],build:v=>[`今後も${v('services','対応できる内容')}が必要になりましたら、ご相談ください。`,'ご希望の内容や頻度を伺い、対応できる範囲や納期を確認したうえで進め方をご提案します。',signoff]},
];
const str=(value,max=2500)=>typeof value==='string'?value.slice(0,max):'';
const filled=value=>Boolean(value?.trim());
const mapFields=(raw,fields)=>Object.fromEntries(fields.map(([key])=>[key,str(raw?.[key])]));
const list=(raw,n)=>Array.from({length:n},(_,i)=>str(raw?.[i]));
const decision=(value,choices)=>choices.includes(value)?value:'';

function normalizeMode(raw,practice){
  const initial=practice?{title:'BAKERY NOTE｜新しい食パンの告知',client:'BAKERY NOTE',deliverable:'Instagramフィード投稿3枚'}:{};
  return {
    project:mapFields({...initial,...raw?.project},caseFields),
    common:mapFields(raw?.common,[['client'],['title']]),
    hearing:mapFields(raw?.hearing,hearingFields),
    selected:Array.isArray(raw?.selected)?[...new Set(raw.selected.filter(key=>hearingFields.some(([id])=>id===key)))].slice(0,3):[],
    terms:Object.fromEntries(terms.map(([key])=>[key,{status:decision(raw?.terms?.[key]?.status,['known','na']),value:str(raw?.terms?.[key]?.value)}])),
    revision:list(raw?.revision,revisions.length),retro:list(raw?.retro,retros.length),
    delivery:deliveryChecks.map((_,i)=>({status:decision(raw?.delivery?.[i]?.status,['ok','na']),reason:str(raw?.delivery?.[i]?.reason)})),
    messages:Object.fromEntries(templates.map(({id,fields})=>[id,{text:str(raw?.messages?.[id]?.text,15000),inputs:mapFields(raw?.messages?.[id]?.inputs,fields)}])),
    conditionsReviewed:raw?.conditionsReviewed===true,followReviewed:raw?.followReviewed===true,
    ai:{situation:str(raw?.ai?.situation),preview:str(raw?.ai?.preview,22000)},
  };
}
export function normalizeClientWork(raw){
  return {mode:raw?.mode==='real'?'real':'practice',practice:normalizeMode(raw?.practice,true),real:normalizeMode(raw?.real,false)};
}
export function readClientWork(storage){
  try{return {state:normalizeClientWork(JSON.parse(storage().getItem(clientWorkKey)??'null')),available:true};}
  catch{return {state:normalizeClientWork(),available:false};}
}
export function saveClientWork(storage,state){
  try{storage().setItem(clientWorkKey,JSON.stringify(state));return true;}
  catch{return false;}
}

export const selectedQuestions=work=>hearingFields.flatMap(([id,label,question])=>work.selected.includes(id)?
  [[label,id==='unknown'&&filled(work.hearing[id])?`次の点について確認させてください。 ${work.hearing[id].trim()}`:question]]:[]);
export function termStatus(term){
  return term.status==='known'&&filled(term.value)?term.value.trim():term.status==='na'?'該当なし':'未確認';
}
export const unknownTerms=work=>terms.filter(([key,,important])=>important&&termStatus(work.terms[key])==='未確認').map(([,label])=>label);
export const termsText=work=>terms.map(([key,label])=>label+'：'+termStatus(work.terms[key])).join('\n');
export const deliveryReady=(entry,index,mode)=>entry.status==='ok'||
  (entry.status==='na'&&filled(entry.reason)&&!(mode==='real'&&deliveryChecks[index][1]));
export const hasPlaceholder=text=>/［要入力：[^］]+］/u.test(text);
export function workChecks(work,mode){
  return [
    ['purpose','target','medium'].every(key=>filled(work.hearing[key]))&&work.selected.length===3,
    work.conditionsReviewed&&terms.filter(([key,,important])=>important&&termStatus(work.terms[key])!=='未確認').length>=2,
    work.revision.every(filled)&&templates.some(({id,category})=>category==='制作中'&&filled(work.messages[id].text)),
    work.delivery.every((entry,index)=>deliveryReady(entry,index,mode))&&filled(work.messages.delivery.text),
    work.retro.every(filled)&&work.followReviewed,
  ];
}
export const clientWorkCompleted=state=>Boolean(state&&clientModes.some(mode=>workChecks(state[mode],mode).every(Boolean)));

export function buildMessage(work,id,common={}){
  const {inputs}=work.messages[id];
  const value=(key,label)=>[inputs[key],common[key]].find(filled)?.trim()||'［要入力：'+label+'］';
  const salutation=(inputs.client||common.client)?.trim();
  const head=salutation?(salutation.endsWith('様')?salutation:salutation+' 様'):'';
  if(id==='hearing'){
    const questions=selectedQuestions(work).map(([,question])=>'・'+question);
    return [head,'この度はご相談いただき、ありがとうございます。',filled(work.hearing.purpose)?'現時点では、制作の目的を「'+work.hearing.purpose.trim()+'」と理解しています。':'','制作内容を正確に把握するため、いくつか確認させてください。',
      questions.join('\n')||'［要入力：確認したい質問］','お手数ですが、ご確認いただけますと幸いです。',signoff].filter(Boolean).join('\n\n');
  }
  if(id==='terms'){
    const present=terms.filter(([key])=>termStatus(work.terms[key])!=='未確認')
      .map(([key,label])=>'・'+label+'：'+termStatus(work.terms[key]));
    const missing=unknownTerms(work);
    return [head,'制作内容について、ありがとうございます。','制作前に、以下の認識で相違がないかご確認をお願いいたします。',
      ...(present.length?['【現時点の整理】\n'+present.join('\n')]:[]),...(missing.length?['【確認したい項目】\n'+missing.map(label=>'・'+label).join('\n')]:[]),
      '双方の認識がそろいましたら、進め方を確認できればと思います。',signoff].filter(Boolean).join('\n\n');
  }
  const template=templates.find(item=>item.id===id);
  return [head,id!=='delivery'&&filled(common.title)?'案件：'+common.title.trim():'',...template.build(value,{...common,...inputs,url:safeListingUrl(inputs.url??'')})].filter(Boolean).join('\n\n');
}
export function importSalesWork(record,sales,useListing=false){
  const listing=sales.listing;
  const selected=useListing?listing:record;
  const sameListing=useListing||Boolean(safeListingUrl(record?.url??'')&&safeListingUrl(record.url)===safeListingUrl(listing.url));
  return mapFields({
    title:selected.title,description:selected.description,deliverable:sameListing?listing.deliverable:'',
    url:selected.url,status:record?.status,questions:sameListing?[listing.unknown,sales.confirmation,sales.application.questions].filter(filled).join('\n'):'',
    hypothesis:sameListing?sales.hypothesis.slice(0,2).filter(filled).join('\n'):'',
  },caseFields);
}

export function messagesText(work){
  return templates.flatMap(({id,title})=>filled(work.messages[id].text)?['【'+title+'】\n'+work.messages[id].text.trim()]:[]).join('\n\n');
}
export function clientWorkText(work,mode){
  const lines=entries=>entries.flatMap(([label,value])=>filled(value)?[label+'：'+value.trim()]:[]).join('\n');
  const conditions=terms.filter(([key])=>termStatus(work.terms[key])!=='未確認').map(([key,label])=>[label,termStatus(work.terms[key])]);
  return [
    ['案件',lines([['モード',mode==='practice'?'架空案件の練習':'実案件'],['案件名',work.project.title]])],
    ['ヒアリング',lines(hearingFields.map(([key,label])=>[label,work.hearing[key]]))],
    ['確認したい質問',selectedQuestions(work).map(([,question])=>'・'+question).join('\n')],
    ['制作条件',lines(conditions)],['未確認事項',unknownTerms(work).join('、')],
    ['作成したメッセージ',messagesText(work)],
    ['振り返り',lines(retros.map((label,i)=>[label,work.retro[i]]))],
  ].flatMap(([label,value])=>filled(value)?['【'+label+'】\n'+value]:[]).join('\n\n');
}
export function clientReviewPrompt(work,id){
  const restricted=[work.project.client,work.messages[id].inputs.client].filter(Boolean);
  const format=value=>redactSalesText(value,restricted).trim()||'（入力してください）';
  return `【クライアント対応メッセージ添削プロンプト】

あなたは、フリーランスのクライアント対応をサポートする営業メンターです。
相手に失礼がなく、伝えたい内容が正確に伝わるよう添削してください。

【状況】
${format(work.ai.situation)}

【送信予定のメッセージ】
${format(work.messages[id].text)}

【確認したいこと】
1. 伝えたいことが明確か
2. 丁寧で自然な日本語か
3. 長すぎないか
4. 必要な確認事項が抜けていないか
5. 不要な謝罪や過剰なへりくだりがないか
6. 契約していない作業まで引き受ける文章になっていないか
7. 不確定な情報を断定していないか

【出力形式】
① 修正後のメッセージ
② 修正したポイント
③ 送信前に確認すべき点

相手との合意事項を勝手に変更したり、存在しない約束を追加したりしないでください。`;
}
