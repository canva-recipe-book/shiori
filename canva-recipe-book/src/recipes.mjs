export const site = {
  title: 'しおりのCanva副業レシピBOOK',
  english: "SHIORI'S CANVA RECIPE BOOK",
  illustration: './assets/shiori.webp',
  consultationUrl: 'https://s.lmes.jp/landing-qr/2004212923-5Wro9M62?uLand=4lTUDK',
};

export const stages = [
  '仕事を知る・案件を調べる','時間を確保・計画を立てる','Canva×AIで制作する',
  '応募の準備を整える','案件応募・営業に挑戦する','クライアント対応を学ぶ',
].map((title,index)=>({id:'0'+(index+1),title}));

export const recipes = [
  ['Canva副業の仕事と案件の探し方','Canvaでできる仕事を知り、募集案件を調べて比べます。','book','ready'],
  ['副業時間と行動計画の立て方','生活に合う作業時間を見つけ、30日間の計画を立てます。','calendar','ready'],
  ['Canva×AI 制作実践レッスン','参考画像からAIでデザイン案を作り、Canvaで仕上げます。','image','ready'],
  ['ポートフォリオとプロフィール作成','作品と経験をまとめ、応募の準備をします。','slides','ready'],
  ['案件応募と営業実践','案件に合う応募文を作り、応募後の行動を記録します。','mail','ready'],
  ['ヒアリングから納品・継続依頼まで','依頼の確認、納品、継続のための対応を学びます。','message','ready'],
].map(([title,description,icon,status],index)=>{
  const id='0'+(index+1);
  return {id,stage:id,title,description,icon,status,href:'./lesson'+id+'.html'};
});
