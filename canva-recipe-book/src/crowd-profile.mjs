export const crowdProfileStep='クラウドワークスのプロフィールを整えよう';
export const appealLimit=35;
export const crowdProfileFields=[
  ['work','応募したい仕事・得意な制作物'],['services','対応可能な業務'],['skills','スキル・使用できるツール'],
  ['strength','自分の強み'],['experience','経歴・経験'],['portfolio','制作作品・ポートフォリオの内容'],
  ['availability','稼働時間・対応条件'],['values','仕事で大切にしていること'],
];
export const setupLabels=[
  'クラウドワークスのアカウントを用意した','プロフィール画像・表示名を確認した','職種・対応可能な業務を設定した','自己PRを入力した',
  'スキル・使用ツールを登録した','ポートフォリオ・経歴を確認した','稼働時間・対応条件を確認した','公開プロフィールの表示を確認した',
];
const text=value=>typeof value==='string'?value:'';
const hasContent=value=>Boolean(text(value).trim());
export function normalizeCrowdProfile(raw){
  return {
    ...Object.fromEntries(crowdProfileFields.map(([key])=>[key,text(raw?.[key]).slice(0,2500)])),
    appeal:[...text(raw?.appeal)].slice(0,appealLimit).join(''),
    pr:text(raw?.pr).slice(0,12000),prompt:text(raw?.prompt).slice(0,24000),
    setup:setupLabels.map((_,i)=>raw?.setup?.[i]==='ok'?'ok':i>0&&raw?.setup?.[i]==='na'?'na':''),
  };
}
export const profilePrepared=state=>['pr','services','skills'].every(key=>hasContent(state?.[key]));
export function appealDraft(profile){
  const work=profile.services.trim()||profile.work.trim(),strength=profile.strength.trim();
  const candidates=[work&&strength&&work+'｜'+strength,work&&work+'に対応します',work,strength];
  return candidates.find(value=>value&&[...value].length<=appealLimit)||'';
}
export function selfPrDraft(profile){
  return [
    ['対応可能な業務',profile.services],['使用ツール・スキル',profile.skills],
    ['経歴・経験',[profile.experience,profile.strength&&'強み：'+profile.strength].filter(hasContent).join('\n')],
    ['制作作品・ポートフォリオ',profile.portfolio],['稼働時間',profile.availability],['仕事で大切にしていること',profile.values],
  ].flatMap(([label,value])=>hasContent(value)?['【'+label+'】\n'+value.trim()]:[]).join('\n\n');
}
export function crowdProfilePrompt({work,pr,portfolio}){
  return `【クラウドワークスプロフィール添削プロンプト】

あなたは、クラウドソーシングでの案件獲得を支援する営業メンターです。
以下のクラウドワークス用プロフィールを、発注者の目線で添削してください。

【応募したい仕事】
${work.trim()||'（要確認）'}

【プロフィール文】
${pr.trim()||'（要確認）'}

【ポートフォリオの内容】
${portfolio.trim()||'（要確認）'}

【確認してほしいこと】
1. どんな業務を依頼できる人なのか分かるか
2. 対応できる仕事が具体的に書かれているか
3. 強みが伝わるか
4. 文章が読みやすいか
5. ポートフォリオとの関連性があるか
6. 実績やスキルを誇張していないか
7. 発注者が不安に感じそうな点はないか

【出力形式】
① 良い点
② 改善点
③ 修正後のプロフィール文
④ 修正した理由
⑤ 追加で確認したい情報

入力されていない経験や実績を創作しないでください。
実際に対応できない業務を追加しないでください。`;
}
