export const researchKey = 'shiori-canva-recipe-book:recipe02:v1';
export const researchFields = [
  ['title','案件タイトル','例　カフェのInstagram投稿画像制作','text'],
  ['url','募集ページURL','https://…','url'],
  ['description','仕事内容','例　支給された原稿と写真で画像を制作。投稿作業は含まない','textarea'],
  ['deliverable','制作物の種類','例　Instagramフィード投稿画像','text'],
  ['quantity','制作量','例　画像3枚／1投稿','text'],
  ['pay','募集報酬','例　1,500円（税込）、要見積もり、未記載','text'],
  ['unit','報酬の単位',['1枚','1ページ','1投稿','1本','1件','月額','時給','その他','未記載']],
  ['trial','テスト報酬の有無',['有償テストあり','無償テストあり','テストなし','未記載']],
  ['deadline','納期','例　素材を受け取ってから5日以内','text'],
  ['revisions','修正条件','例　軽微な修正1回まで','text'],
  ['canva','Canva使用の可否',['指定','使用可','使用不可','未記載']],
  ['requirements','応募条件','例　Canvaの基本操作。経験条件の記載なし','textarea'],
  ['portfolio','ポートフォリオ提出の有無',['必須','任意','不要','未記載']],
  ['client','発注者の評価・実績','例　過去の発注件数と、納期に関する受注者の口コミ','textarea'],
  ['interest','気になった理由','例　接客経験を活かせそう','textarea'],
  ['fit','自分にできそうか',['今の経験で対応できそう','練習すればできそう','まだ難しそう','判断できない']],
  ['unknown','不明点・確認したいこと','例　修正回数。来店案内が目的か確認したい','textarea'],
];

export const practiceFields = [
  ['item','練習したい制作物','例　架空のベーカリーのInstagram投稿3枚','text'],
  ['why','なぜそれを作りたいのか','例　写真と短い説明で商品の魅力を伝えたい','textarea'],
  ['skills','必要なスキル','例　文字の配置、写真の切り抜き、ページ複製','textarea'],
  ['investigate','まず調べること','例　表紙・本文・案内の役割','textarea'],
  ['first30','最初の30分でやること','例　参考投稿を3件見て、表紙の構成を考える','textarea'],
];
export const comparisonFields = [
  ['reason','Q2　その案件を選んだ理由は？','例　接客で商品を説明した経験を活かせそう','textarea'],
  ['gap','Q3　応募する前に足りないスキルや確認したいことは？','例　画像3枚の構成を練習する。修正回数を確認する','textarea'],
];

const required = ['title','url','description','pay','unit','deadline','canva'];
export const hasText = value => typeof value === 'string' && value.trim() !== '';
const fields = (source, definitions) => Object.fromEntries(definitions.map(([key,,options]) => {
  const value = typeof source?.[key] === 'string' ? source[key].slice(0,2000) : '';
  return [key,Array.isArray(options) && !options.includes(value) ? '' : value];
}));
export function normalizeResearch(raw) {
  return {
    read: [0,1].map(index => raw?.read?.[index] === true),
    records: [0,1,2].map(index => fields(raw?.records?.[index],researchFields)),
    selected: ['0','1','2'].includes(raw?.selected) ? raw.selected : '',
    comparison: fields(raw?.comparison,comparisonFields),
    practice: fields(raw?.practice,practiceFields),
    keywordJob: typeof raw?.keywordJob === 'string' ? raw.keywordJob : '',
  };
}

export function readResearch(getStorage) {
  try {
    return {state:normalizeResearch(JSON.parse(getStorage().getItem(researchKey) ?? '{}')),available:true};
  } catch {
    return {state:normalizeResearch(),available:false};
  }
}
export function writeResearch(getStorage,state) {
  try {getStorage().setItem(researchKey,JSON.stringify(state));return true;}
  catch {return false;}
}

export function safeListingUrl(value) {
  if (!/^https?:\/\//i.test(value.trim())) return '';
  try {
    const url = new URL(value.trim());
    return url.hostname && !url.username && !url.password ? url.href : '';
  } catch {return '';}
}

export function missingFields(record) {
  return required.filter(key => key === 'url' ? !safeListingUrl(record.url) : !hasText(record[key]));
}
function listingIdentity(value) {
  const safe = safeListingUrl(value);
  if (!safe) return '';
  const url = new URL(safe);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith('utm_')) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.origin + url.pathname.replace(/\/$/,'') + url.search;
}
export function researchChecks(state) {
  const urls = state.records.map(record => listingIdentity(record.url));
  const three = state.records.every(record => missingFields(record).length === 0) && new Set(urls).size === 3;
  const picked = state.selected !== '' && hasText(state.comparison.reason);
  return [...state.read,three,picked,hasText(state.practice.item) && hasText(state.practice.first30)];
}
export const researchCompleted = state => state ? researchChecks(state).every(Boolean) : false;
export const recordLabel = index => '案件0' + (Number(index)+1);

export function formatResearch(state,handoff) {
  const blocks = [];
  if (handoff) blocks.push('RECIPE01で選んだお仕事\n'+handoff.jobTitle);
  state.records.forEach((record,index)=>{
    const lines = researchFields.filter(([key])=>hasText(record[key])).map(([key,label])=>label+'：'+record[key].trim());
    if (lines.length) blocks.push([recordLabel(index),...lines].join('\n'));
  });
  if (state.selected !== '') {
    const title = state.records[Number(state.selected)].title.trim();
    blocks.push('比較して選んだ案件\n'+recordLabel(state.selected)+(title?'　'+title:''));
  }
  for (const [values,definitions] of [[state.comparison,comparisonFields],[state.practice,practiceFields]]) {
    for (const [key,label] of definitions) if (hasText(values[key])) blocks.push(label+'\n'+values[key].trim());
  }
  return blocks.length ? ['私の案件リサーチ結果',...blocks].join('\n\n') : '';
}
