import {recipes} from './recipes.mjs';
import {heading,icon,illustration,completionChecklist,renderCompletion} from './components.mjs';
import {jobs} from './jobs.mjs';
import {recipe02Handoff} from './state.mjs';
import {comparisonFields,formatResearch,hasText,missingFields,practiceFields,recordLabel,researchChecks,researchFields,safeListingUrl} from './research.mjs';

const searchUrl = 'https://crowdworks.jp/public/jobs';
const guideUrl = 'https://crowdworks.jp/pages/guidelines/job_offer';
const external = (url,label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const checks = [
  ['仕事内容','画像制作だけか、文章作成や投稿作業も含むかを確認します。','依頼内容・作業範囲'],
  ['制作量','1回で作る枚数・ページ数や、毎月の本数を確認します。','制作点数・投稿頻度'],
  ['報酬','金額と、1枚・1件・月額などの単位を一緒に見ます。','契約金額・テスト報酬'],
  ['納期','初稿と最終納品を分け、いつから何日かも確認します。','納品日・素材の受け取り日'],
  ['修正条件','修正回数と、範囲を超えるときの扱いを確認します。','修正の回数・追加対応'],
  ['Canva使用の可否','制作ツールと、画像・PDF・編集リンクなどの納品形式を見ます。','使用ツール・納品形式'],
  ['応募条件','経験、スキル、ポートフォリオ（作品集）の提出が必要かを見ます。','応募資格・応募時に送るもの'],
  ['発注者情報','過去の依頼・契約実績と、実際に受注した人の口コミを見ます。','発注者プロフィール・評価'],
];

const finishLabels = [
  '募集案件の探し方を確認した','募集文の8つのチェックポイントを確認した',
  '実際の募集案件を3件記録した','3件を比較し、気になる案件を1つ選んだ','次に練習する制作物を1つ決めた',
];

function input([key,label,placeholder,type],prefix,scope,index='') {
  const id = prefix+'-'+key;
  const attrs = `id="${id}" data-scope="${scope}" data-field="${key}" data-index="${index}"`;
  const body = Array.isArray(placeholder)
    ? `<select ${attrs}><option value="">選択してください</option>${placeholder.map(value=>`<option>${value}</option>`).join('')}</select>`
    : type==='textarea'
      ? `<textarea ${attrs} rows="2" maxlength="2000" placeholder="${placeholder}"></textarea>`
      : `<input ${attrs} type="${type}" maxlength="2000" placeholder="${placeholder}" ${key==='url'?`aria-describedby="${prefix}-url-message" spellcheck="false"`:''}>`;
  return `<div class="research-field"><label class="field" for="${id}"><span>${label}</span>${body}</label>${key==='url'?`<p class="muted" id="${prefix}-url-message"></p><a class="research-listing-link" target="_blank" rel="noopener noreferrer" hidden>入力した募集ページを開く（別タブ）</a>`:''}</div>`;
}

function copyControls(id,label) {
  return `<div class="result-copy"><button id="${id}-button" type="button" class="button outline">${label}</button><p id="${id}-status" class="muted" role="status"></p><textarea id="${id}-fallback" rows="4" readonly aria-label="手動でコピーするテキスト" hidden></textarea></div>`;
}

export function recipe02() {
  return `<main id="main" class="research-page">
    <section class="hero lesson-hero"><div class="wrap hero-grid"><div class="hero-copy">
      <p class="eyebrow intro-label">RECIPE 02</p><h1>${recipes[1].title}</h1>
      <p class="hero-tagline">応募の前に、募集条件を読み解く</p>
      <p>仕事内容や納期を比べ、自分に合いそうな仕事を見つけましょう。</p>
    </div>${illustration('lesson-art')}</div></section>
    <div class="wrap lesson-shell">
      <section class="section"><div class="paper work-panel">
        ${heading('WORK SELECTION','STEP01で選んだお仕事')}
        <div id="research-handoff"></div>
      </div></section>
      <nav class="lesson-nav" aria-label="レシピ内の目次"><a href="#search-jobs">探す</a><a href="#read-jobs">読み解く</a><a href="#record-jobs">記録する</a><a href="#compare-jobs">比較する</a><a href="#practice-job">練習を決める</a><a href="#research-finish">完了チェック</a></nav>
      <div class="section research-intro">
        <p>気になるお仕事が見つかったら、実際の募集を見てみましょう。</p>
        <p>同じCanvaの仕事でも、制作内容、報酬、納期、必要なスキルは案件によって異なります。</p>
        <p>募集文のどこを読めば条件を確認できるか、一緒に見ていきましょう。</p>
        <div class="lesson-intro">
          <section class="paper"><h2>このレシピでできること</h2><ul class="goal-list"><li>${icon('check',16)}実際の募集案件を3件見つける</li><li>${icon('check',16)}募集文の要点を読み、仕事内容や報酬を比較する</li><li>${icon('check',16)}次に練習する制作物を1つ決める</li></ul></section>
          <section class="paper"><h2>用意するもの</h2><ul><li>スマートフォンまたはパソコン</li><li>インターネット環境</li><li>クラウドワークスなどの案件募集サイト</li></ul><p>募集を見るだけなら応募や契約は不要です。詳細の閲覧にログインが必要な場合があります。</p></section>
        </div>
      </div>
      <section class="section" id="search-jobs"><div class="paper work-panel">
        ${heading('STEP 01','気になるお仕事の募集を探す')}
        <ol><li>クラウドワークスなどの募集サイトを開く</li><li>検索窓に仕事の名前を入力する</li><li>気になる募集ページを開く</li><li>内容を確認して、URLを保存する</li></ol>
        <p>${external(searchUrl,'クラウドワークスの仕事検索を開く（別タブ）')}</p>
        <div class="research-field research-keyword"><label class="field" for="keyword-job"><span>検索キーワードを表示する仕事</span><select id="keyword-job">${jobs.map(job=>`<option value="${job.id}">${job.title}</option>`).join('')}</select></label></div>
        <div id="keyword-buttons" class="research-keywords"></div>
        <p id="keyword-status" class="muted" role="status"></p><textarea id="keyword-fallback" rows="2" readonly aria-label="手動でコピーする検索語" hidden></textarea>
      </div></section>
      <section class="section" id="read-jobs">
        ${heading('STEP 02','募集文のチェックポイントを知ろう')}
        <div class="research-points">${checks.map(([name,description,point],i)=>`<details class="paper"><summary>${i+1}　${name}</summary><div><p>${description}</p><p><strong>確認する箇所</strong>　${point}</p></div></details>`).join('')}</div>
        <div class="paper work-panel research-purpose"><h3>発注者が実現したいことを考える</h3><p>企業は、ただきれいなデザインを作れる人を探しているとは限りません。Instagram投稿でも、商品を知ってほしい、予約を増やしたい、投稿を続けたい、担当者の負担を減らしたいなど、目的はさまざまです。</p>
        <p>「予約への案内を毎週投稿」とあれば、「予約を増やしたいのかも」と<strong>仮説</strong>を立てられます。募集文だけでは分からないことは、確認したいこととしてメモしましょう。</p></div>
      </section>
      <section class="section" id="record-jobs">
        ${heading('STEP 03','案件リサーチワーク')}
        <p><strong>1件ずつ、実際の募集を3件</strong>記録しましょう。入力はこのブラウザに自動保存されます。主要項目が募集文にない場合は「未記載」と書けます。</p>
        <p>報酬の単位には「1枚」「1投稿」などがあります。同じ金額でも作業量が変わるため、単位と制作量を見比べましょう。募集時の金額と受取額は、手数料などによって異なる場合があります。</p>
        <div class="research-records">${[0,1,2].map(index=>`<details class="paper research-record" ${index===0?'open':''}><summary><strong>${recordLabel(index)}</strong><span id="record-status-${index}" class="research-badge"></span></summary><div class="research-record-body fields">${researchFields.map(def=>input(def,`job${index}`,'record',index)).join('')}</div></details>`).join('')}</div>
      </section>
      <section class="section" id="compare-jobs">
        ${heading('STEP 04','3件の案件を比較しよう')}
        <p>金額に加えて、作る量、納期、使える時間、今の自分の経験を見比べてみましょう。</p>
        <div id="research-comparison" class="research-compare"></div>
        <div class="paper work-panel research-review"><label class="field" for="research-selected"><span>Q1　3件の中で、一番興味を持った案件はどれ？</span><select id="research-selected"><option value="">選択してください</option>${[0,1,2].map(i=>`<option value="${i}">${recordLabel(i)}</option>`).join('')}</select></label>
        <p id="chosen-record" class="first-result" role="status" hidden></p>
        <div class="fields">${comparisonFields.map(def=>input(def,'comparison','comparison')).join('')}</div></div>
      </section>
      <section class="section" id="practice-job"><div class="paper work-panel">
        ${heading('STEP 05','次に練習する制作物を1つ決める')}
        <p><strong>架空の記入例</strong>　ベーカリーのInstagram投稿3枚。文字の配置・写真の切り抜き・ページ複製を練習します。最初の30分は参考投稿を3件見て、表紙の構成を考えます。</p>
        <div class="fields">${practiceFields.map(def=>input(def,'practice','practice')).join('')}</div>
      </div></section>
      <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
        <p>「初心者歓迎」と書いてあるからといって、必ずしも自分に合う案件とは限りません。</p>
        <p>まず、何を何枚作るのかを確認しましょう。納期と必要なスキルも一緒に見ておくと、候補を比べやすくなります。</p>
        <p>募集文を読みながら、依頼主が制作物を何に使うのかを考えてみましょう。分からない点はメモしておくと、RECIPE05で応募文を作るときに活かせます。</p>
      </div></aside>
      <section class="section" id="research-safety"><div class="paper work-panel">
        ${heading('BEFORE YOU APPLY','安全に案件を探すために')}
        <ul><li>高額な教材の購入や、仕事に関係のない外部サービスへの登録を求められたら慎重に確認しましょう。</li><li>契約前に大量の無償制作を頼まれたら、作業を始める前に立ち止まりましょう。</li><li>報酬・作業範囲、契約・仮払いの状況、発注者の評価や実績を確認しましょう。</li><li>募集や選考に不要な個人情報は入力・共有しないようにしましょう。</li></ul>
        <p>${external(guideUrl,'クラウドワークスの仕事依頼ガイドライン（別タブ）')}</p>
      </div></section>
      <section class="section" id="research-finish"><div class="paper work-panel">
        ${heading('CHECKLIST','学習の振り返り')}
        <p id="research-progress" class="selection-count" role="status"></p>
        ${completionChecklist(finishLabels,2,'research-completion')}
        <p class="muted">応募は完了条件に含まれません。募集3件の主要項目を記録し、気になる案件を選んだ理由を書きましょう。「練習したい制作物」と「最初の30分」の入力も自動で反映されます。</p>
        <div id="research-celebration" class="celebration" role="status" hidden><strong>案件リサーチのワークが完了しました。</strong><p>次は、決めた練習に取り組める時間を、毎日の予定の中から探しましょう。</p></div>
        ${copyControls('copy-research','私の案件リサーチ結果をコピーする')}
      </div></section>
      <section class="section next"><p class="eyebrow">NEXT RECIPE</p><h2>RECIPE03｜${recipes[2].title}</h2><p>やりたいお仕事が見えてきたら、次は時間づくり。<br>家事や育児の合間に、無理なく取り組める時間を見つけましょう。</p>
      <div class="button-row"><a class="button primary" href="./recipe03.html">RECIPE03へ進む</a><a class="button outline" href="./">HOMEに戻る</a></div></section>
    </div>
  </main>`;
}

const compareRows = [
  ['description','仕事内容'],['quantity','制作量'],['payment','報酬と単位'],['deadline','納期'],
  ['requirements','応募条件'],['canva','Canva使用の可否'],['fit','自分の経験との相性'],['unknown','不明点'],
];
const byId = id => document.getElementById(id);

async function copyText(text,status,fallback) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent='コピーしました';
    fallback.hidden=true;
  } catch {
    fallback.value=text;
    fallback.hidden=false;
    status.textContent='自動でコピーできませんでした。下のテキストを選択してコピーしてください。';
    fallback.focus();
    fallback.select();
  }
}

function showHandoff(sourceState) {
  const handoff = recipe02Handoff(sourceState);
  const panel = byId('research-handoff');
  if (handoff) {
    panel.innerHTML='<p>STEP01で選んだお仕事：<strong id="handoff-job"></strong></p><p>このお仕事の募集を探し、条件を確認しましょう。</p><dl class="research-summary"></dl>';
    byId('handoff-job').textContent=handoff.jobTitle;
    const list=panel.querySelector('dl');
    for (const [key,label] of [['reason','選んだ理由'],['practice','練習したい制作物'],['research','募集案件で調べたいこと']]) {
      if (!hasText(handoff[key])) continue;
      const title=document.createElement('dt');
      title.textContent=label;
      const detail=document.createElement('dd');
      detail.textContent=handoff[key];
      list.append(title,detail);
    }
    if (!list.childElementCount) list.remove();
  } else {
    panel.innerHTML='<p>STEP01で気になるお仕事を選べます。</p><div class="button-row"><a class="button outline" href="#favorites">仕事選びへ戻る</a></div>';
  }
  return handoff;
}

export function connectRecipe02(state,sourceState,save) {
  let handoff=showHandoff(sourceState);
  const keywordJob=byId('keyword-job');
  const keywords=byId('keyword-buttons');
  const keywordStatus=byId('keyword-status');
  const keywordFallback=byId('keyword-fallback');
  const selector=byId('research-selected');
  const feedback=byId('chosen-record');
  const resultButton=byId('copy-research-button');
  const resultStatus=byId('copy-research-status');
  const resultFallback=byId('copy-research-fallback');
  const checklist=[...document.querySelectorAll('#research-finish [data-completion]')];
  const compare=byId('research-comparison');
  compare.innerHTML=[0,1,2].map(i=>`<article class="paper research-compare-card"><p class="eyebrow">${recordLabel(i)}</p><h3 id="compare-title-${i}"></h3><dl>${compareRows.map(([key,label])=>`<dt>${label}</dt><dd id="compare-${i}-${key}"></dd>`).join('')}</dl></article>`).join('');

  function renderKeywords() {
    const job=jobs.find(item=>item.id===keywordJob.value);
    keywords.replaceChildren();
    keywordStatus.textContent='';
    keywordFallback.hidden=true;
    for (const word of job.search.split('／').map(item=>item.trim()).filter(Boolean)) {
      const button=document.createElement('button');
      button.className='button outline small';
      button.type='button';
      button.textContent=word+' をコピー';
      button.addEventListener('click',()=>copyText(word,keywordStatus,keywordFallback));
      keywords.append(button);
    }
  }
  const priorJob=jobs.find(job=>job.id===state.keywordJob);
  keywordJob.value=priorJob?.id ?? handoff?.jobId ?? jobs[0].id;
  keywordJob.addEventListener('change',()=>{
    state.keywordJob=keywordJob.value;
    save(state);
    renderKeywords();
  });
  renderKeywords();

  function renderRecord(index) {
    const record=state.records[index];
    const status=byId('record-status-'+index);
    const misses=missingFields(record);
    status.textContent=!Object.values(record).some(hasText) ? '未入力' : misses.length ? `確認項目 残り${misses.length}` : '主要項目の記録済み';
    status.classList.toggle('is-ready',!misses.length);
    byId('compare-title-'+index).textContent=record.title.trim() || 'タイトル未入力';
    for (const [key] of compareRows) {
      const value=key==='payment' ? [record.pay.trim(),record.unit].filter(Boolean).join(' ／ ') : record[key];
      byId(`compare-${index}-${key}`).textContent=value.trim() || '未入力';
    }
    selector.options[index+1].text=recordLabel(index)+(hasText(record.title)?'　'+record.title.trim():'');
    const url=safeListingUrl(record.url);
    const warning=byId(`job${index}-url-message`);
    const link=warning.nextElementSibling;
    warning.textContent=hasText(record.url) && !url ? 'URLを確認してください。https:// または http:// で始まる募集ページのURLを入力できます。下書きは保存されます。' : '';
    link.hidden=!url;
    if (url) link.href=url;
    else link.removeAttribute('href');
  }

  function renderProgress() {
    const steps=researchChecks(state);
    renderCompletion(checklist,steps);
    const ready=state.records.every(record=>missingFields(record).length===0);
    const note=ready && !steps[2] ? '　同じ募集URLが含まれています。異なる募集を3件記録しましょう。' : '';
    const message=`${steps.filter(Boolean).length} / 5 完了${note}`;
    const status=byId('research-progress');
    if (status.textContent!==message) status.textContent=message;
    byId('research-celebration').hidden=!steps.every(Boolean);
    const selected=state.selected==='' ? null : state.records[Number(state.selected)];
    feedback.hidden=!selected;
    const result=selected ? recordLabel(state.selected)+(hasText(selected.title)?'　'+selected.title.trim():'')+
      (hasText(selected.description)?'｜'+selected.description.trim():'') : '';
    if (feedback.textContent!==result) feedback.textContent=result;
    resultButton.disabled=!formatResearch(state,handoff);
    resultStatus.textContent='';
    resultFallback.hidden=true;
  }

  document.querySelectorAll('[data-scope]').forEach(control=>{
    const {scope,field,index}=control.dataset;
    const data=scope==='record' ? state.records[Number(index)] : state[scope];
    control.value=data[field];
    control.addEventListener(control.tagName==='SELECT'?'change':'input',()=>{
      data[field]=control.value;
      save(state);
      if (scope==='record') renderRecord(Number(index));
      renderProgress();
    });
  });
  document.querySelectorAll('#research-finish [data-read]').forEach(control=>{
    const index=Number(control.dataset.read);
    control.checked=state.read[index];
    control.addEventListener('change',()=>{state.read[index]=control.checked;save(state);renderProgress();});
  });
  selector.value=state.selected;
  selector.addEventListener('change',()=>{state.selected=selector.value;save(state);renderProgress();});
  resultButton.addEventListener('click',()=>{
    const text=formatResearch(state,handoff);
    if (text) copyText(text,resultStatus,resultFallback);
  });
  state.records.forEach((_,index)=>renderRecord(index));
  renderProgress();
  return (updated=sourceState)=>{
    sourceState=updated;
    const previousId=handoff?.jobId;
    handoff=showHandoff(sourceState);
    if(!state.keywordJob&&handoff?.jobId!==previousId){
      keywordJob.value=handoff?.jobId??jobs[0].id;
      renderKeywords();
    }
    renderProgress();
  };
}
