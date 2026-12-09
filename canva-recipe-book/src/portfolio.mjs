export const portfolioKey='shiori-canva-recipe-book:portfolio:v1';
export const workTypes=['自主制作','架空案件の練習作品','実際の受注案件'];
export const workFields=[
  ['name','作品名'],['kind','制作物の種類'],['type','制作区分'],['purpose','制作目的'],['target','ターゲット'],
  ['content','制作内容'],['tools','使用ツール'],['duration','制作時間（任意）'],['effort','工夫したこと'],
  ['improve','改善したいこと（任意）'],['url','Canva共有URL（任意）'],['ai','AIを使用した部分（任意）'],['adjust','自分で修正・調整したこと（任意）'],
];
export const experienceFields=[
  ['roles','これまで経験した仕事や役割は？'],['requests','周りからよく頼まれることは？'],['skills','得意だと感じることは？'],
  ['effort','これまでの経験で工夫してきたことは？'],['canva','Canvaを使って対応できることは？'],['next','これから挑戦したい仕事は？'],
];
export const strengths=['相手の話を聞く','丁寧なコミュニケーション','情報を整理する','スケジュールを管理する','コツコツ継続する','細かい部分を確認する','アイデアを考える','自由入力'];
export const profileFields=[
  ['name','表示名'],['title','肩書き'],['services','対応できる業務'],['tools','使用できるツール'],['experience','これまでの経験'],
  ['strength','自分の強み'],['values','仕事で大切にしていること'],['availability','稼働可能な曜日・時間（任意）'],['next','今後取り組みたい業務'],
];
export const finishChecks=['PDFなどを書き出した','作品を掲載した','プロフィール文を掲載した','制作区分を明記した','誤字脱字を確認した','共有権限を確認した'];
export const statusLabels=['ポートフォリオの基本構成を確認した','制作作品を1件以上登録した','作品紹介文を作成した','自分の経験と強みを整理した','応募用プロフィールを作成した','Canvaでポートフォリオを完成させた'];
const clean=(value,max=2500)=>typeof value==='string'?value.slice(0,max):'';
const pluck=(record,fields)=>Object.fromEntries(fields.map(([id])=>[id,clean(record?.[id])]));
const present=value=>Boolean(value?.trim());
export const maxWorks=10;

export function normalizeWork(raw){
  return {...pluck(raw,workFields),id:clean(raw?.id,80),source:raw?.source==='practice'?'practice':'',
    type:raw?.source==='practice'?workTypes[1]:workTypes.includes(raw?.type)?raw.type:'',story:clean(raw?.story,12000)};
}
export function normalizePortfolio(raw){
  const works=Array.isArray(raw?.works)?raw.works.map(normalizeWork).filter(work=>work.id).slice(0,maxWorks):[];
  return {
    works,reviewed:raw?.reviewed===true,confirmed:raw?.confirmed===true,
    experience:pluck(raw?.experience,experienceFields),
    strengths:Array.isArray(raw?.strengths)?[...new Set(raw.strengths.filter(value=>strengths.includes(value)))].slice(0,3):[],
    customStrength:clean(raw?.customStrength),
    profile:pluck(raw?.profile,profileFields),short:clean(raw?.short,12000),long:clean(raw?.long,12000),
    finish:finishChecks.map((_,i)=>raw?.finish?.[i]===true),
    url:clean(raw?.url),contact:clean(raw?.contact),contactApproved:raw?.contactApproved===true,
  };
}
export function readPortfolio(storage){
  try{return {state:normalizePortfolio(JSON.parse(storage().getItem(portfolioKey)??'null')),available:true};}
  catch{return {state:normalizePortfolio(),available:false};}
}
export function savePortfolio(storage,state){
  try{storage().setItem(portfolioKey,JSON.stringify(state));return true;}
  catch{return false;}
}

export function importPractice(practice){
  const [name,url,content,duration,effort,,improve]=practice.result;
  const [benefit,,adjust,next]=practice.reflection;
  const [,revised,judgment]=practice.revision;
  const work=normalizeWork({
    name,url,content,duration:duration||practice.memo[0],effort:effort||practice.memo[2],improve:improve||next,
    ai:benefit,adjust:[...new Set([adjust,revised,judgment].filter(present))].join('\n'),
    type:'架空案件の練習作品',source:'practice',
  });
  return workFields.some(([key])=>key!=='type'&&present(work[key]))?work:null;
}
export function chosenStrengths(state){
  return state.strengths.map(value=>value==='自由入力'?state.customStrength.trim():value).filter(Boolean);
}
export function portfolioChecks(state){
  return [
    state.reviewed,
    state.works.some(work=>[work.name,work.type,work.content].every(present)),
    state.works.some(work=>present(work.name)&&present(work.story)),
    ['roles','skills','canva'].every(key=>present(state.experience[key]))&&chosenStrengths(state).length>0,
    [state.short,state.long].some(present),
    state.finish.every(Boolean)&&state.confirmed,
  ];
}
export const portfolioCompleted=state=>Boolean(state&&portfolioChecks(state).every(Boolean));

function rows(values){
  return values.flatMap(([label,value])=>present(value)?[label+'：'+value.trim()]:[]).join('\n');
}
export function workDraft(work){
  return [work.name.trim(),rows([['制作区分',work.type],['制作目的',work.purpose],['ターゲット',work.target],
    ['制作内容',work.content],['工夫したこと',work.effort],['使用ツール',work.tools]])].filter(Boolean).join('\n');
}
const sentence=(lead,value)=>present(value)?lead+value.trim().replace(/[。．.]+$/,'')+'。':'';
export function profileDraft(profile,short=false){
  if(!Object.values(profile).some(present))return '';
  const name=[profile.title,profile.name].filter(present).join(' ');
  const intro=name?'はじめまして。'+name+'です。':'はじめまして。';
  const experience=sentence('これまでの経験は、',profile.experience);
  const tools=sentence('使用ツールは、',profile.tools);
  const work=sentence('対応できる業務は、',profile.services);
  const strengths=sentence('強みは、',profile.strength);
  const attitude=sentence('仕事では、次のことを大切にしています。',profile.values);
  const future=sentence('今後取り組みたい業務は、',profile.next);
  const time=sentence('稼働可能な曜日・時間は、',profile.availability);
  const closing='どうぞよろしくお願いいたします。';
  if(!short)return [intro,work,tools,experience,strengths,attitude,time,future,closing].filter(Boolean).join('\n');
  const brief=[intro,work,strengths,attitude].filter(Boolean);
  for(const value of [experience,tools,future,time]){
    if(value&&[...brief.join(''),...closing].length<100)brief.push(value);
  }
  return brief.join('')+closing;
}
export function storyPrompt(text){
  return `【作品紹介文の改善プロンプト】
あなたはフリーランスデザイナーのポートフォリオ制作を支援する編集者です。
以下の作品情報をもとに、応募先の企業が理解しやすい作品紹介文を作成してください。

【作品情報】
${text.trim()||'（作品情報を挿入）'}

【条件】
・作品の目的を明確にする
・工夫したことを具体的にする
・初心者でも自然に使える文章にする
・過度な自己アピールをしない
・実際に行っていない業務を追加しない
・架空案件を実際の受注実績と誤認させない
・100〜180字程度の文章案を提案する`;
}
export function profilePrompt(text){
  return `【プロフィール改善プロンプト】
あなたは、未経験フリーランスの応募プロフィールを添削するキャリアアドバイザーです。
以下のプロフィール文を、企業に伝わりやすい自然な文章へ改善してください。

【プロフィール文】
${text.trim()||'（プロフィール文を挿入）'}

【改善条件】
・結論から分かりやすく伝える
・対応できる業務を明確にする
・強みを具体的にする
・丁寧で自然な言葉を使う
・実績や経験を誇張しない
・存在しない資格や受注実績を追加しない
・初心者であることを必要以上に卑下しない
・改善した理由も簡潔に説明する

出力：
1. 改善後のプロフィール
2. 改善したポイント
3. さらに具体化するために確認したいこと`;
}
export function portfolioSections(state,application=false){
  const works=state.works.flatMap(work=>{
    if(!work.name.trim())return [];
    const facts=workDraft(work);
    return [work.story.trim()&&work.story.trim()!==facts?facts+'\n紹介文：'+work.story.trim():facts];
  }).join('\n\n');
  const profile=state.profile;
  const ownStrengths=[...new Set([...chosenStrengths(state),profile.strength.trim()].filter(Boolean))].join('、');
  return (application?[
    ['制作作品・紹介文',works],['対応可能な業務',profile.services],['自分の強み',ownStrengths],
    ['短いプロフィール',state.short],['詳しいプロフィール',state.long],['ポートフォリオURL',state.url],
  ]:[
    ['表紙',[profile.name,profile.title].filter(present).join('\n')],['自己紹介',state.long.trim()||state.short],
    ['対応可能な業務',profile.services],['制作作品',works],
    ['連絡先',state.contactApproved?state.contact:''],
  ]).filter(([,value])=>present(value));
}
export const portfolioText=(state,application=false)=>portfolioSections(state,application)
  .map(([label,value])=>'【'+label+'】\n'+value.trim()).join('\n\n');
