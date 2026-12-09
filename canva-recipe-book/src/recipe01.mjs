import {recipes} from './recipes.mjs';
import {jobs} from './jobs.mjs';
import {samples, sampleArt} from './samples.mjs';
import {toggleFavorite, recipe01Checks, recipe02Handoff} from './state.mjs';
import {completionChecklist,heading,icon,illustration,renderCompletion} from './components.mjs';

const questions = [
  ['roles','これまで経験したお仕事や役割は？','例　カフェで接客／一般事務で資料作成／家事や育児'],
  ['requests','周りからよく頼まれることは？','例　イベントの連絡／友達の相談／プレゼントやお店選び'],
  ['daily','家事・育児・日常生活で得意なことは？','例　家族の予定管理／料理の段取り／子どもの行事のお知らせ作り'],
  ['interests','興味がある制作物は？','例　Instagram投稿／イベントのチラシ／セミナースライド'],
];

const planFields = [
  ['reason','この仕事を選んだ理由','例　接客で商品を説明していた経験が活かせそう'],
  ['practice','最初に練習したい制作物','例　パン屋の商品紹介の表紙を1枚'],
  ['research','募集案件で調べたいこと','例　1投稿に必要な枚数と納期'],
];

export function formatRecipe01Result(state) {
  const blocks = [];
  const titles = state.favorites.map(id => jobs.find(job => job.id === id)?.title).filter(Boolean);
  const handoff = recipe02Handoff(state);
  if (titles.length) blocks.push(['気になるお仕事', ...titles.map(title => `・${title}`)].join('\n'));
  if (handoff) blocks.push(`最初に調べる仕事\n${handoff.jobTitle}`);
  for (const [id,label] of planFields) {
    if (state.plan[id].trim()) blocks.push(`${label}\n${state.plan[id].trim()}`);
  }
  const answers = questions.flatMap(([id,label],index) =>
    state.answers[id].trim() ? [`Q${index+1} ${label}\n${state.answers[id].trim()}`] : []);
  if (answers.length) blocks.push(['経験ワーク',...answers].join('\n\n'));
  return blocks.length ? ['私のRECIPE01の結果',...blocks].join('\n\n') : '';
}

function field(group,id,label,placeholder) {
  return `<label class="field" for="${id}"><span>${label}</span>
    <textarea id="${id}" data-group="${group}" rows="2" maxlength="2000" placeholder="${placeholder}"></textarea></label>`;
}

function jobCard(job,index) {
  const sample = samples[index];
  return `<article class="job-card" data-job-card="${job.id}">
    <div class="job-overview">
      <p class="eyebrow">WORK ${job.id}</p>
      <button class="sample-preview" type="button" data-sample="${index}" aria-label="${sample.alt}を拡大">${sampleArt(sample.pages[0])}</button>
      <p class="sample-caption">架空の制作サンプル${sample.pages.length>1 ? `・全${sample.pages.length}枚` : ""}</p>
      <h3>${job.title}</h3><p>${job.description}</p>
      <p class="job-rating">初心者の始めやすさ <span class="rating">${job.rating} / 5</span></p>
      <details><summary>詳しい仕事内容を見る<span class="chevron">${icon('chevron',19)}</span></summary>
        <div class="job-content"><dl>
          <dt>どんな仕事？</dt><dd>${job.description}</dd><dt>始めやすさの目安</dt><dd>${job.ease}</dd>
          <dt>実際に作るもの</dt><dd>${job.outputs}</dd>
          <dt>依頼する人</dt><dd>${job.clients}</dd>
          <dt>お客さまが依頼する目的</dt><dd>${job.purpose}</dd>
          <dt>必要なスキル</dt><dd>${job.skills}</dd>
          <dt>最初に覚えたい操作</dt><dd>${job.operation}</dd>
          <dt>最初の練習課題 <span class="muted">（架空の設定）</span></dt><dd>${job.practice}</dd>
          <dt>クラウドワークスでの検索キーワード</dt><dd>${job.search}</dd>
        </dl></div>
      </details>
      <button type="button" class="button outline small" data-favorite="${job.id}" aria-pressed="false">気になる仕事に追加</button>
    </div></article>`;
}

export function recipe01() {
  const checkLabels = ['10種類のお仕事の詳細をすべて確認した','気になる仕事を3つ選んだ','4つの経験ワークに回答した','最初に調べる仕事を1つ決めた'];
  return `<main id="main">
    <section class="hero lesson-hero"><div class="wrap hero-grid">
      <div class="hero-copy"><p class="eyebrow intro-label">RECIPE 01</p><h1>${recipes[0].title}</h1>
      <p class="hero-tagline">経験や興味を手がかりに、自分に合う仕事を見つける</p>
      <a class="button primary" href="#jobs">10種類のお仕事を見る</a></div>
      ${illustration('lesson-art')}
    </div></section>
    <div class="wrap lesson-shell">
      <nav class="lesson-nav" aria-label="レシピ内の目次"><a href="#jobs">お仕事10選</a><a href="#favorites">気になる仕事</a><a href="#experience">経験ワーク</a><a href="#first-job">最初の仕事</a><a href="#finish">完了チェック</a></nav>
      <div class="lesson-intro section">
        <section class="paper"><h2>このレシピでできること</h2><ul class="goal-list">${['Canvaでできる仕事を知る','気になる仕事を3つ選ぶ','最初に調べる仕事を1つ決める'].map(label=>`<li>${icon('check',17)} ${label}</li>`).join('')}</ul></section>
        <section class="paper"><h2>用意するもの</h2><ul><li>スマートフォンまたはパソコン</li><li>気になる仕事をメモする準備</li></ul><p>このレシピの閲覧にはCanvaアカウントは不要です。</p></section>
      </div>
      <section class="section" id="jobs">
        ${heading('LEARN','Canvaでできる10種類の仕事')}
        <p>画像を選ぶと架空の制作サンプルを拡大できます。始めやすさは教材上の目安です。必要なスキルや報酬は、募集ごとの制作量・納品物・作業範囲を確認しましょう。</p>
        <div class="job-grid">${jobs.map(jobCard).join('')}</div>
      </section>
      <section class="section" id="favorites"><div class="paper work-panel">
        ${heading('CHOOSE','気になる仕事を3つ選ぶ')}
        <p>今の経験を活かせそうなものや、作ってみたいものを最大3つ選びましょう。</p>
        <p class="selection-count" role="status" id="favorite-status"></p>
        <div class="chip-grid">${jobs.map(job=>`<button type="button" class="chip" data-favorite="${job.id}" aria-pressed="false">${job.title}</button>`).join('')}</div>
      </div></section>
      <section class="section" id="experience"><div class="paper work-panel">
        ${heading('REFLECT','これまでの経験を振り返る')}
        <p><strong>これまでの仕事や家事・育児の経験も、仕事選びの手がかりになります。</strong></p><p>思い出せることを、一つずつ書いてみましょう。</p>
        <p class="muted">入力はこのブラウザに自動保存されます。</p>
        <div class="fields">${questions.map(([id,label,example],i)=>field('answers',id,`Q${i+1}　${label}`,example)).join('')}</div>
      </div></section>
      <section class="section" id="first-job"><div class="paper work-panel">
        ${heading('PLAN','最初に調べる仕事を決める')}
        <fieldset><legend>気になる仕事から1つ選ぶ</legend><div id="first-options"></div></fieldset>
        <div id="first-result" class="first-result" role="status" hidden><p>最初に調べるお仕事</p><strong></strong><p>次のSTEPでは、このお仕事の募集を探します。</p></div>
        <div class="fields" id="plan-fields" hidden>
          ${planFields.map(([id,label,example])=>field('plan',id,label,example)).join('')}
        </div>
      </div></section>
      <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
        <p>今の生活の中で、練習できそうな仕事を一つ選びましょう。</p><p>気になる仕事があれば、練習課題を一つ見てみてください。</p><p>これまでの経験から、制作ややり取りに活かせそうなことを探してみましょう。</p>
        <p>依頼を受けるときは、制作物を使う場面を確認しておきましょう。</p><p><strong>「お客さまは誰に、何を伝えたいのか」を考えることも、制作に欠かせないスキルです。</strong></p></div></aside>
      <section class="section" id="finish"><div class="paper work-panel">
        ${heading('CHECKLIST','学習の振り返り')}
        <p id="recipe-progress" class="selection-count" role="status"></p>${completionChecklist(checkLabels,0,'work-completion')}
        <div id="celebration" class="celebration" role="status" hidden><strong>仕事選びのワークが完了しました。</strong><p>次は、選んだお仕事の募集を探し、制作内容や納期を確認しましょう。</p></div>
        <p class="muted">詳細をすべて開くと、最初の項目が完了します。</p>
        <div class="result-copy">
          <button id="copy-result" type="button" class="button outline" disabled>仕事選びの結果をコピーする</button>
          <p id="copy-status" role="status" class="muted"></p>
          <textarea id="copy-fallback" rows="5" readonly aria-label="手動でコピーする結果" hidden></textarea>
        </div>
      </div></section>
      <section class="section next"><p class="eyebrow">NEXT RECIPE</p><h2>RECIPE02｜${recipes[1].title}</h2>
      <p>選んだ仕事の募集を探し、制作内容や納期、報酬の条件を見比べます。</p>
      <div class="button-row"><a class="button primary" href="${recipes[1].href}">RECIPE02へ進む</a><a class="button outline" href="./">HOMEに戻る</a></div></section>
    </div>
    <dialog id="sample-dialog" aria-labelledby="sample-dialog-title"><div class="sample-dialog-content"><form method="dialog"><button class="button outline small" autofocus>閉じる</button></form><h2 id="sample-dialog-title"></h2><p class="sample-caption">架空の制作サンプル</p><div class="sample-stage"></div><div class="sample-navigation" hidden><button class="button outline small" type="button" data-sample-step="-1">前へ</button><p role="status" class="sample-counter"></p><button class="button outline small" type="button" data-sample-step="1">次へ</button></div></div></dialog>
  </main>`;
}

export function connectRecipe(state,save) {
  const status = document.querySelector('#favorite-status');
  const options = document.querySelector('#first-options');
  const firstResult = document.querySelector('#first-result');
  const plan = document.querySelector('#plan-fields');
  const celebration = document.querySelector('#celebration');
  const favoriteButtons = [...document.querySelectorAll('[data-favorite]')];
  const fields = [...document.querySelectorAll('textarea[data-group]')];
  const checklist = [...document.querySelectorAll('#finish [data-completion]')];
  const progress = document.querySelector('#recipe-progress');
  const copyButton = document.querySelector('#copy-result');
  const copyStatus = document.querySelector('#copy-status');
  const copyFallback = document.querySelector('#copy-fallback');
  const dialog = document.querySelector('#sample-dialog');
  const limit = '気になるお仕事は3つまで選べます。入れ替えるには、選択中のお仕事を1つ解除してください。';

  function renderFirst() {
    const title = jobs.find(job=>job.id === state.first)?.title;
    firstResult.hidden = !title;
    firstResult.querySelector('strong').textContent = title ?? '';
    plan.hidden = !title;
  }

  function renderChecks() {
    const checks = recipe01Checks(state);
    renderCompletion(checklist,checks);
    progress.textContent = `${checks.filter(Boolean).length} / 4 完了`;
    celebration.hidden = !checks.every(Boolean);
    copyButton.disabled = !formatRecipe01Result(state);
    copyStatus.textContent = '';
    copyFallback.hidden = true;
  }

  copyButton.addEventListener('click', async () => {
    const result = formatRecipe01Result(state);
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      copyFallback.hidden = true;
      copyStatus.textContent = 'コピーしました';
    } catch {
      copyFallback.value = result;
      copyFallback.hidden = false;
      copyStatus.textContent = '自動でコピーできなかったため、下のテキストを選択してコピーしてください。';
      copyFallback.focus();
      copyFallback.select();
    }
  });

  function renderFavorites(message) {
    favoriteButtons.forEach(button => {
      const selected = state.favorites.includes(button.dataset.favorite);
      button.setAttribute('aria-pressed',String(selected));
      if (button.classList.contains('small')) button.textContent = selected ? '選択中・解除する' : '気になる仕事に追加';
    });
    const count = state.favorites.length;
    status.textContent = message ?? `${count} / 3件を選択中${count===3 ? '　経験ワークへ進みましょう。' : ''}`;
    options.innerHTML = count
      ? state.favorites.map(id=>`<label class="radio-row"><input type="radio" name="first-job" value="${id}" ${state.first===id?'checked':''}><span>${jobs.find(job=>job.id===id).title}</span></label>`).join('')
      : '<p class="muted">上の「気になる仕事を3つ選ぶ」から候補を追加してください。</p>';
    renderFirst();
    renderChecks();
  }

  fields.forEach(input=>{
    input.value = state[input.dataset.group][input.id];
    input.addEventListener('input',()=>{
      state[input.dataset.group][input.id] = input.value;
      save(state);
      renderChecks();
    });
  });
  document.querySelectorAll('.job-card details').forEach(details=>details.addEventListener('toggle',()=>{
    const id = details.closest('[data-job-card]').dataset.jobCard;
    if (!details.open || state.openedJobs.includes(id)) return;
    state.openedJobs.push(id);
    save(state);
    renderChecks();
  }));
  favoriteButtons.forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('.inline-limit').forEach(notice=>notice.remove());
    const next = toggleFavorite(state,button.dataset.favorite);
    if (next===state) {
      status.textContent = `3 / 3件を選択中。 ${limit}`;
      if (button.closest('.job-card')) {
        const notice = document.createElement('p');
        notice.className = 'inline-limit';
        notice.setAttribute('role','status');
        notice.textContent = limit;
        button.after(notice);
      }
      return;
    }
    state = next;
    save(state);
    renderFavorites();
  }));
  options.addEventListener('change',event=>{
    if (event.target.name!=='first-job') return;
    state.first = event.target.value;
    save(state);
    renderFirst();
    renderChecks();
  });
  let activeSample;
  let activePage = 0;
  const sampleNavigation = dialog.querySelector('.sample-navigation');
  function renderSample() {
    const {pages} = activeSample;
    dialog.querySelector('.sample-stage').innerHTML = sampleArt(pages[activePage],true);
    sampleNavigation.hidden = pages.length < 2;
    dialog.querySelector('.sample-counter').textContent = `${activePage+1} / ${pages.length}`;
  }
  sampleNavigation.addEventListener('click',event=>{
    const button = event.target.closest('[data-sample-step]');
    if (!button || !activeSample) return;
    const {length} = activeSample.pages;
    activePage = (activePage + Number(button.dataset.sampleStep) + length) % length;
    renderSample();
  });
  document.querySelectorAll('[data-sample]').forEach(button=>button.addEventListener('click',()=>{
    const index = Number(button.dataset.sample);
    dialog.querySelector('#sample-dialog-title').textContent = jobs[index].title;
    activeSample = samples[index];
    activePage = 0;
    renderSample();
    dialog.showModal();
  }));
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});
  renderFavorites();
}
