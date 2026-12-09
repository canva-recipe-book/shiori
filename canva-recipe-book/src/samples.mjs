// Replace the local WebP path or update this metadata when using Canva exports.
const page = (id, index, alt, width, height) => ({
  src: `./assets/samples/work${id}-${index}.webp`, alt, width, height,
});
const portfolio = [
  [page('01',1,'パンの写真を大きく使った、パンの保存方法のカルーセル表紙',1080,1350),
   page('01',2,'パンを手で包む写真と、冷凍の手順や日付を記入するコツ',1080,1350),
   page('01',3,'焼いたパンとトースターの写真、冷凍パンを温める手順',1080,1350)],
  [page('02',1,'くすみピンクのネイル写真と、金曜11時・土曜14時半の予約枠を載せた縦長告知',1080,1920)],
  [page('03',1,'右側におにぎりの写真、左側に忙しい朝の時短おにぎりと大きく書いた動画表紙',1280,720)],
  [page('04',1,'自宅でヨガをする女性の写真と、オンライン無料体験への案内を載せた広告',1080,1080)],
  [page('05',1,'サロンの写真の下に、予約・料金・アクセスの3つのメニューを並べた画像',2500,1686)],
  [page('06',1,'清潔なオフィスの写真と、オフィス清掃のご提案という見出しを載せた表紙',1600,900),
   page('06',2,'日常清掃・定期清掃・点検と報告のサービス内容を3列で紹介する営業資料',1600,900),
   page('06',3,'相談・現地確認・作業開始の流れを並べた営業資料',1600,900)],
  [page('07',1,'整った引き出しの写真と、片づけは引き出し一つからという見出しの講座表紙',1600,900),
   page('07',2,'出す・分ける・戻すの片づけ手順を3段階で示した講座資料',1600,900),
   page('07',3,'場所を選ぶ・時間を決める・振り返るの10分ワークを載せた講座資料',1600,900)],
  [page('08',1,'親子で紙の動物を作る写真と、日時・会場・参加方法を載せた工作教室のチラシ',1240,1754)],
  [page('09',1,'コーヒーの写真の下に、架空のドリンク名と価格を揃えて並べたメニュー',1240,1754)],
  [page('10',1,'月曜から水曜まで、主菜と副菜を書き込める献立計画シート',1240,1754)],
];

export const samples = portfolio.map(pages => ({alt:pages[0].alt,pages}));

export function sampleArt(image, expanded=false) {
  return `<img class="sample-image" src="${image.src}" width="${image.width}" height="${image.height}" alt="${image.alt}" loading="${expanded?'eager':'lazy'}" decoding="async">`;
}
