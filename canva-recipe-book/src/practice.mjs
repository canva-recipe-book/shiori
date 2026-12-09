import {aiReview,canvaReview,designFields,finalReview,reflectionFields,revisionFields} from './ai-design.mjs';
import {safeListingUrl} from './research.mjs';

export const practiceKey='shiori-canva-recipe-book:recipe05:v1';
export const briefQuestions=['今回の制作物は何ですか？','誰に届けたい投稿ですか？','この投稿で達成したい目的は何ですか？','必ず伝えるべき情報は何ですか？','制作前に確認したいことは何ですか？'];
export const referenceFields=['参考URL','参考になった部分','自分の制作に取り入れたい工夫'];
export const slideFields=['役割','メインメッセージ','掲載する情報','使用する写真・素材','デザインの工夫'];
export const production=['1080×1350pxで制作した','3枚の投稿を制作した','文字の読みやすさを確認した','全体のデザインを統一した','画像を書き出した'];
export const memoFields=['制作にかかった時間','難しかったこと','工夫したこと'];
export const resultFields=['作品名','Canvaの共有URL（任意）','制作した内容','制作にかかった時間','工夫したこと','難しかったこと','次回改善したいこと'];
export const reviewGroups=[
  ['内容',[
    ['誤字脱字がない','書き出した画像で見出しと本文を読み直します。'],
    ['依頼内容に沿っている','誰に何を知らせる投稿か、依頼文と照らし合わせます。'],
    ['未確認情報が残っていないか確認した','練習では「確認中」と表示できます。実案件では公開前に確定します。'],
    ['商品情報に不明点がある場合は確認事項として整理した','不明点を依頼主への質問にまとめます。確認事項がなければ該当なしにできます。',true],
    ['3枚の情報が矛盾していない','商品表記や発売案内がページごとに変わっていないか確認します。'],
  ]],
  ['デザイン',[
    ['文字が読みやすい','スマートフォンで見出しと小さな文字を読みます。'],
    ['余白が整っている','文字と写真、カードの端との間隔を見比べます。'],
    ['色とフォントに統一感がある','同じ役割の文字に同じ色や書体を使います。'],
    ['画像がぼやけていない','書き出した画像を開いて写真の輪郭を確認します。'],
    ['素材の利用条件を確認した','写真やロゴを公開・再利用できる条件を確認します。'],
  ]],
  ['納品準備',[
    ['指定サイズで書き出している','画像の情報を開き、1080×1350pxか確認します。'],
    ['必要な画像ファイルがそろっている','3枚が別々に開けることを確認します。'],
    ['ファイル名が分かりやすい','例として bakery-note-01.png のように順番が分かる名前にします。'],
    ['クライアント指定の納品形式を確認した','実案件では形式や送り方を確認します。この課題では該当なしにできます。',true],
  ]],
];
export const reviews=reviewGroups.flatMap(([,rows])=>rows);
const strings=(values,count)=>Array.from({length:count},(_,i)=>typeof values?.[i]==='string'?values[i].slice(0,2000):'');
const filled=text=>Boolean(text.trim());

export function normalizePractice(raw){
  return {
    brief:strings(raw?.brief,briefQuestions.length),
    references:Array.from({length:3},(_,i)=>strings(raw?.references?.[i],referenceFields.length)),
    slides:Array.from({length:3},(_,i)=>strings(raw?.slides?.[i],slideFields.length)),
    production:production.map((_,i)=>raw?.production?.[i]===true),
    memo:strings(raw?.memo,memoFields.length),
    review:reviews.map((row,i)=>raw?.review?.[i]==='ok'?'ok':row[2]&&raw?.review?.[i]==='na'?'na':''),
    result:strings(raw?.result,resultFields.length),
    confirmed:raw?.confirmed===true,
    design:strings(raw?.design,designFields.length),
    revisionMemo:strings(raw?.revisionMemo,1),
    revision:strings(raw?.revision,revisionFields.length),
    reflection:strings(raw?.reflection,reflectionFields.length),
    aiReview:aiReview.map((_,i)=>raw?.aiReview?.[i]===true),
    canvaReview:canvaReview.map((_,i)=>raw?.canvaReview?.[i]===true),
    finalReview:finalReview.map((_,i)=>raw?.finalReview?.[i]===true),
    generated:raw?.generated===true,

  };
}
export function readPractice(storage){
  try{return {state:normalizePractice(JSON.parse(storage().getItem(practiceKey)??'null')),available:true};}
  catch{return {state:normalizePractice(),available:false};}
}
export function savePractice(storage,state){
  try{storage().setItem(practiceKey,JSON.stringify(state));return true;}
  catch{return false;}
}
export function practiceChecks(state,images=[]){
  return [
    state.brief.every(filled),
    state.references.some(([url,feature],i)=>filled(feature)&&Boolean(images[i]||safeListingUrl(url))),
    state.generated,
    state.revision.every(filled),
    state.canvaReview.every(Boolean),
    state.finalReview.every(Boolean)&&state.reflection.every(filled),
  ];
}
export const practiceCompleted=(state,images)=>Boolean(state&&practiceChecks(state,images).every(Boolean));

export function formatPractice(state){
  const lines=['制作レッスンの記録','BAKERY NOTE（架空クライアント）','自主制作課題：Instagramフィード投稿3枚（1080×1350px）'];
  const section=(title,labels,values)=>{
    const entries=labels.flatMap((label,i)=>filled(values[i])?[label+'：'+values[i].trim()]:[]);
    if(entries.length)lines.push('',title,...entries);
  };
  section('依頼内容',briefQuestions,state.brief);
  state.references.forEach((row,i)=>section('参考デザイン '+(i+1),referenceFields,row));
  state.slides.forEach((row,i)=>section('投稿の構成 '+(i+1)+'枚目',slideFields,row));
  section('作業メモ',memoFields,state.memo);
  section('AI案の確認・修正',revisionFields,state.revision);
  section('制作フローの振り返り',reflectionFields,state.reflection);
  section('作品の記録と振り返り',resultFields,state.result);
  return lines.join('\n');
}
