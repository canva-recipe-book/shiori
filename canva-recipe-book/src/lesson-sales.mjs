import {completionChecklist,heading,icon,renderCompletion} from './components.mjs';
import {safeListingUrl} from './research.mjs';
import {chosenStrengths,importPractice} from './portfolio.mjs';
import {applicationDraft,applicationFields,factQuestions,hypothesisQuestions,listingFields,listingFromResearch,maxSalesRecords,normalizeRecord,recordFields,recordStatuses,reflectionQuestions,reviewGroups,reviewPrompt,salesChecklist,salesChecks,salesCsv,salesStats,salesStepIds,salesSteps,salesSummary,styles} from './sales.mjs';

import {connectCrowdProfile,crowdProfileLesson} from './lesson-crowd-profile.mjs';

const subtitles=['クラウドワークスのプロフィールを整えよう','応募を検討する案件を1つ選ぼう','企業が求めていることを考えよう','企業に伝わる応募文を作ろう','ChatGPTを使って、応募文を見直そう','応募する前に、確認しておきたいこと','応募した案件を記録し、次の行動につなげよう'];
const byId=id=>document.getElementById(id);
const button=(id,label)=>`<button type="button" class="button outline" id="${id}">${label}</button>`;
function fields(group,defs){
  return `<div class="fields">${defs.map(([key,label,type='text'])=>{
    const attrs=`data-sales-group="${group}" data-sales-field="${key}" maxlength="${key==='letter'?12000:2500}"`;
    const control=type==='textarea'?`<textarea ${attrs} rows="2"></textarea>`:type==='status'?
      `<select ${attrs}>${recordStatuses.map(status=>`<option>${status}</option>`).join('')}</select>`:`<input type="${type}" ${attrs}>`;
    return `<label class="field research-field"><span>${label}</span>${control}</label>`;
  }).join('')}</div>`;
}
const questions=(group,values,offset=0)=>fields(group,values.map((label,i)=>[i,'Q'+(i+1+offset)+'　'+label,'textarea']));
const step=(index,body)=>`<details class="paper course-step" id="${salesStepIds[index]}"><summary><span>STEP 0${index+1}｜${salesSteps[index]}</span><span class="course-step-status"></span></summary>
  <div class="course-step-body">${heading('WORK',subtitles[index])}${body}
  <a class="button outline" href="${index===salesStepIds.length-1?'#sales-finish':'#'+salesStepIds[index+1]}">${index===salesStepIds.length-1?'最終チェックへ':'次のSTEPへ'}</a></div></details>`;

export function salesLesson(){
  let reviewIndex=0;
  return `<div class="sales-page">
    <section class="section">
      <p>ここまでのレシピで、作品とプロフィールを準備してきました。次は募集を読み、企業にどのように役立てるかを言葉にします。</p>
      <p>応募先の目的を考え、応募文と次の行動を整理しましょう。応募を検討している段階でも、このレシピを完了できます。</p>
      <p id="sales-progress" class="selection-count" role="status"></p>
    </section>
    ${step(0,crowdProfileLesson())}
    ${step(1,`<p>RECIPE01で比べた案件から、今回は応募を検討する1件に絞ります。前の記録がなければ手入力できます。</p>
      <label class="field research-field">RECIPE01で調べた案件から選ぶ<select id="sales-import-select"></select></label>
      ${button('sales-import','選んだ案件を取り込む')}<p id="sales-import-status" role="status"></p>
      ${fields('listing',listingFields)}
      <p>条件が変わったり、募集が終了したりすることがあります。応募前に元の募集ページを開いて確認してください。</p>
      <a class="button outline" id="sales-open-listing" target="_blank" rel="noopener noreferrer" hidden>入力した募集ページを開く（別タブ）</a>`)}
    ${step(2,`<p>依頼内容と、その背景にありそうな目的を整理します。募集文から確認できないことは、確認事項として残しましょう。</p>
      <h3>募集文から確認できること</h3>${questions('facts',factQuestions)}
      <h3>自分が考えた仮説</h3>${questions('hypothesis',hypothesisQuestions,5)}
      ${fields('root',[['confirmation','企業への確認事項','textarea']])}
      <details class="sales-example"><summary>架空の募集から考える例</summary><p>「Instagram投稿画像を毎月10枚制作できる方を募集します」</p>
      <p><strong>事実</strong>　Instagramの投稿画像を月10枚制作すること。</p>
      <p><strong>仮説</strong>　継続的な投稿を維持したい、または制作の負担を減らしたい可能性がある。</p>
      <p><strong>自分が伝えられること</strong>　投稿の目的を確認しながら制作を進め、作業予定を共有する姿勢を伝える。</p></details>`)}
    ${step(3,`<p>あいさつ、応募理由、募集との接点、関連する経験・作品、対応範囲と稼働条件、締めの言葉の順に組み立てます。応募先から質問や書式の指定があれば優先しましょう。</p>
      <details class="sales-example"><summary>RECIPE03・04の作品とプロフィールを確認する</summary><dl class="research-summary" id="sales-profile-source"></dl>
      <p>文章全体を貼り付ける前に、今回の募集に関係する経験と作品に絞りましょう。</p>
      ${button('sales-use-profile','対応業務・強み・ポートフォリオURLを空欄に反映する')}</details>
      ${fields('application',applicationFields)}
      <details class="sales-example"><summary>架空の応募文の記入例を見る</summary><p>はじめまして。Instagram投稿画像の制作案件を拝見し、応募いたしました。</p>
      <p>Canvaを使ったSNS画像制作に取り組み、文字と写真のバランスを意識して練習しています。参考として、自主制作した投稿デザインをポートフォリオにまとめています。</p>
      <p>ご依頼内容や投稿の目的を確認しながら進めたいと思います。どうぞよろしくお願いいたします。</p></details>
      <label class="field research-field">応募文のスタイル<select id="sales-style">${styles.map((style,i)=>`<option value="${i}">${style}</option>`).join('')}</select></label>
      ${button('sales-generate','入力内容から応募文の下書きを作成')}
      <label class="field">応募文<textarea id="sales-letter" rows="10" maxlength="12000"></textarea></label>
      <p class="muted" id="sales-length"></p>${button('sales-copy-letter','応募文をコピーする')}
      <p class="muted">各スタイルの文章は個別に保存します。入力情報から下書きを作り直すときは、上書きする前に確認できます。</p>`)}
    ${step(4,`<p>まずここでプロンプトを見直しましょう。入力した宛名・表示名と、検出できた連絡先・URLは下書きから省きます。非公開の企業情報や本文中の個人情報は、ご自身で削除してからコピーしてください。</p>
      ${button('sales-prepare-prompt','入力内容から改善プロンプトの下書きを作成')}
      <label class="field">改善プロンプトのプレビュー<textarea id="sales-prompt" rows="12" maxlength="24000"></textarea></label>
      <label class="sales-checkbox"><input type="checkbox" id="sales-prompt-reviewed">外部に渡してよい内容だけになっていることを確認した</label>
      <div class="button-row">${button('sales-copy-prompt','応募文改善プロンプトをコピーする')}<a class="button outline" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く（別タブ）</a></div>
      <label class="field">添削後の応募文<textarea id="sales-advice" rows="8" maxlength="12000"></textarea></label>
      <label class="field research-field">採用先のスタイル<select id="sales-adopt-style">${styles.map((style,i)=>`<option value="${i}">${style}</option>`).join('')}</select></label>
      ${button('sales-adopt','最終応募文として採用する')}<p id="sales-adopt-status" role="status"></p>
      <p>見直した文章が募集条件と実際の経験に合っているか確認します。ChatGPTを使わず、自分で見直しても進められます。</p>`)}
    ${step(5,`<p>応募前に、募集元のルールと連絡方法を確認しましょう。不審な費用請求や外部への誘導など、不安な点があれば応募を急がず、募集元のルールを確認してください。</p>
      <p id="sales-review-count" class="selection-count" role="status"></p>
      ${reviewGroups.map(([label,items])=>`<h3>${label}</h3><div class="sales-review-group">${items.map(([name,optional])=>{
        const i=reviewIndex++;
        return `<div class="sales-review-row"><label class="sales-checkbox"><input type="checkbox" data-sales-review="${i}"><span>${name} <small data-sales-review-state="${i}"></small></span></label>
          ${optional?`<label class="sales-checkbox sales-na"><input type="checkbox" data-sales-na="${i}" aria-label="該当なし：${name}"><span>該当なし <small>${optional}</small></span></label>`:''}</div>`;
      }).join('')}</div>`).join('')}`)}
    ${step(6,`<p>実際に応募した案件のほか、まだ検討している案件も記録できます。応募日は送信した日を入力してください。</p>
      <div class="button-row">${button('sales-log-current','STEP02の案件を営業記録に追加する')}${button('sales-log-add','営業記録を新規追加する')}</div>
      <p id="sales-log-message" role="status"></p><p id="sales-stats" class="selection-count" role="status"></p>
      <p class="muted">応募済み件数は応募日のある案件、返信・面談は各日付または該当段階の記録がある案件、採用は現在「採用」の案件です。返信・面談に進んだ記録は、後から状況を変更しても集計に残ります。</p>
      <div class="fields">
        <label class="field research-field">案件名で検索<input id="sales-filter-name" type="search"></label>
        <label class="field research-field">応募状況で絞り込む<select id="sales-filter-status"><option value="">すべて</option>${recordStatuses.map(status=>`<option>${status}</option>`).join('')}</select></label>
        <label class="field research-field">並び順<select id="sales-sort"><option value="new">応募日の新しい順</option><option value="added">登録順</option></select></label>
      </div><div id="sales-records"></div><p id="sales-no-results" class="muted"></p>
      ${button('sales-csv','営業記録をCSVで保存する')}
      <h3>営業の振り返り</h3><p>応募先の選び方や提案内容を見返し、次に試すことを一つ決めましょう。返信の有無には企業側の状況など、さまざまな要因があります。</p>
      ${questions('reflection',reflectionQuestions)}
      <h3>次の行動計画</h3>${fields('next',[['task','次に取り組むこと','textarea'],['date','実行予定日','date']])}
      <label class="sales-checkbox"><input type="checkbox" id="sales-next-done">次の行動を完了した</label>`)}
    <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
      <p>案件に応募するとき、私が大切にしているのは、応募する前に企業の立場で考えることです。</p>
      <p>例えば、「Instagramの投稿画像を作ってほしい」という募集があった場合。投稿を継続したいのかもしれないし、商品の魅力をもっと伝えたいのかもしれません。</p>
      <p>募集内容から企業が求めていそうなことを考え、自分がどんなふうに役立てるのかを整理します。仮説が正しいとは限らないので、分からないことは確認します。</p>
      <p>応募した後も、どんな案件に応募したか、何を伝えたか、次はどう改善するかを振り返ります。行動しながら経験を積み、少しずつ改善していきましょう。</p>
    </div></aside>
    <section class="section" id="sales-finish"><div class="paper work-panel">
      ${heading('CHECKLIST','学習の振り返り')}${completionChecklist(salesChecklist,[4],i=>i===0?'sales-completion-profile':'sales-completion-'+(i-1))}
      <ul id="sales-incomplete"></ul><p id="sales-completed" class="celebration" hidden>RECIPE05の学習が完了しました。記録した次の行動から進めましょう。</p>
      <div class="button-row">${button('sales-copy-final','応募文をコピーする')}${button('sales-copy-preparation','応募準備の内容をコピーする')}</div>
      <p>入力は利用中のブラウザに保存し、端末間では自動同期しません。</p>
    </div></section>
    <section class="paper work-panel" id="sales-copy-feedback" hidden><p id="sales-copy-status" role="status"></p>
      <label class="field" id="sales-manual" hidden>手動でコピーするテキスト<textarea id="sales-copy-fallback" readonly rows="5"></textarea></label>
    </section>
  </div>`;
}
const textElement=(parent,tag,value)=>{
  const element=document.createElement(tag);element.textContent=value;parent.append(element);return element;
};

export function connectSales(state,previous,save){
  const root=document.querySelector('.sales-page');
  const all=selector=>[...root.querySelectorAll(selector)];
  const checklist=all('#sales-finish [data-completion]');
  const reviewInputs=all('[data-sales-review]');
  const naInputs=all('[data-sales-na]');
  const listingLink=byId('sales-open-listing');
  const style=byId('sales-style'),letter=byId('sales-letter'),adoptStyle=byId('sales-adopt-style');
  const prompt=byId('sales-prompt'),promptApproved=byId('sales-prompt-reviewed'),copyPrompt=byId('sales-copy-prompt');
  const recordContainer=byId('sales-records');
  const cards=new Map();
  const {research,practice,portfolio}=previous;
  const source=research.records.filter(record=>record.title.trim());
  const sourceSelect=byId('sales-import-select');
  sourceSelect.replaceChildren(new Option(source.length?'案件を選ぶ':'取り込める案件はありません',''),...source.map((record,i)=>new Option(record.title,String(i))));
  sourceSelect.disabled=!source.length;

  const priorWork=importPractice(practice);
  const profile=portfolio.profile;
  const strengths=[...new Set([profile.strength,...chosenStrengths(portfolio)].filter(value=>value.trim()))].join('、');
  const sourceRows=[
    ['RECIPE03の作品',priorWork?[priorWork.name,priorWork.content].filter(Boolean).join('／'):''],
    ['制作で工夫したこと',priorWork?.effort],['使用ツール',priorWork?.tools||portfolio.works.find(work=>work.source==='practice')?.tools],
    ['RECIPE03のCanva共有URL',priorWork?.url],
    ['短いプロフィール',portfolio.short],['詳しいプロフィール',portfolio.long],
    ['対応可能な業務',profile.services],['強み',strengths],
    ['作品紹介文',portfolio.works.flatMap(work=>work.story.trim()?[[work.name,work.type,work.story].filter(Boolean).join('｜')]:[]).join('\n')],
    ['ポートフォリオURL',portfolio.url],
  ];
  const priorList=byId('sales-profile-source');
  for(const [label,value] of sourceRows){
    textElement(priorList,'dt',label);textElement(priorList,'dd',value||'未入力');
  }

  function refresh(){
    const checks=salesChecks(state);
    renderCompletion(checklist,checks);
    byId('sales-progress').textContent=checks.filter(Boolean).length+' / '+checks.length+' 完了';
    byId('sales-completed').hidden=!checks.every(Boolean);
    const progressing=[
      Object.values(state.crowdProfile).some(value=>typeof value==='string'?value.trim():value.some(Boolean)),
      Object.values(state.listing).some(value=>value.trim()),[...state.facts,...state.hypothesis,state.confirmation].some(value=>value.trim()),
      Object.values(state.application).some(value=>value.trim()),!!state.preview||!!state.advice,
      state.review.some(Boolean),!!state.records.length||state.reflection.some(value=>value.trim())||!!state.next.task,
    ];
    const missing=byId('sales-incomplete');
    missing.replaceChildren();
    checks.forEach((done,i)=>{
      byId(salesStepIds[i]).querySelector('.course-step-status').textContent=done?'完了':progressing[i]?'進行中':'未着手';
      if(done)return;
      const row=textElement(missing,'li','');
      textElement(row,'a',salesSteps[i]).href='#'+salesStepIds[i];
    });
    byId('sales-import').disabled=sourceSelect.value==='';
    const url=safeListingUrl(state.listing.url);
    listingLink.hidden=!url;
    if(url)listingLink.href=url;else listingLink.removeAttribute('href');
    byId('sales-length').textContent=[...state.drafts[state.style]].length+'字';
    byId('sales-adopt').disabled=!state.advice.trim();
    copyPrompt.disabled=!promptApproved.checked||!state.preview.trim();
    reviewInputs.forEach((input,i)=>{
      input.checked=state.review[i]==='ok';
      root.querySelector('[data-sales-review-state="'+i+'"]').textContent=state.review[i]==='ok'?'確認済み':state.review[i]==='na'?'該当なし':'未確認';
    });
    naInputs.forEach(input=>{input.checked=state.review[Number(input.dataset.salesNa)]==='na';});
    byId('sales-review-count').textContent=state.review.filter(Boolean).length+' / '+state.review.length+' 確認済み（該当なしを含む）';
    const stats=salesStats(state.records);
    byId('sales-stats').textContent=`登録 ${stats.total}件 ｜ 応募済み ${stats.applied}件 ｜ 返信 ${stats.replied}件 ｜ 面談 ${stats.interviewed}件 ｜ 採用 ${stats.hired}件`;
    byId('sales-log-current').disabled=!state.listing.title.trim()||state.records.length>=maxSalesRecords;
    byId('sales-log-add').disabled=state.records.length>=maxSalesRecords;
    byId('sales-csv').disabled=!state.records.length;
  }
  const persist=()=>{const saved=save(state);refresh();return saved;};
  const baseInputs=all('[data-sales-group]');
  function data(group){return group==='root'?state:state[group];}
  function resetPromptReview(){promptApproved.checked=false;}
  for(const input of baseInputs){
    const {salesGroup,salesField}=input.dataset;
    input.value=data(salesGroup)[salesField];
    input.addEventListener('input',()=>{
      if(input.type==='date'&&!input.validity.valid)return;
      data(salesGroup)[salesField]=input.value;
      if(['listing','application','hypothesis'].includes(salesGroup))resetPromptReview();
      persist();
    });
  }
  function syncGroup(group){
    baseInputs.filter(input=>input.dataset.salesGroup===group).forEach(input=>{input.value=data(group)[input.dataset.salesField];});
  }
  sourceSelect.addEventListener('change',refresh);
  byId('sales-import').addEventListener('click',()=>{
    if(sourceSelect.value==='')return;
    const picked=source[Number(sourceSelect.value)];
    if(!picked)return;
    if(Object.values(state.listing).some(value=>value.trim())&&!window.confirm('現在の案件情報を選んだ案件で置き換えますか？ 分析メモと応募文はそのまま残ります。'))return;
    state.listing=listingFromResearch(picked);
    state.review.fill('');
    state.revised=false;
    resetPromptReview();
    syncGroup('listing');persist();
    byId('sales-import-status').textContent='案件を取り込みました。分析と応募文は、この募集に合わせて見直しましょう。';
  });
  byId('sales-use-profile').addEventListener('click',()=>{
    const values={services:profile.services,strength:strengths,portfolio:portfolio.url};
    for(const [key,value] of Object.entries(values))if(!state.application[key].trim())state.application[key]=value;
    syncGroup('application');resetPromptReview();persist();
  });

  function selectStyle(index){
    style.value=adoptStyle.value=String(index);
    state.style=index;
    letter.value=state.drafts[index];
    resetPromptReview();
  }
  selectStyle(state.style);
  style.addEventListener('change',()=>{selectStyle(Number(style.value));persist();});
  letter.addEventListener('input',()=>{
    state.drafts[state.style]=letter.value;state.revised=false;resetPromptReview();persist();
  });
  byId('sales-generate').addEventListener('click',()=>{
    const next=applicationDraft(state.listing,state.application,state.style);
    if(!next){
      byId('sales-length').textContent='案件名または応募に使う情報を入力してください。';
      return;
    }
    if(letter.value.trim()&&letter.value!==next&&!window.confirm('このスタイルの応募文を新しい下書きに置き換えますか？'))return;
    if(state.drafts[state.style]!==next)state.revised=false;
    letter.value=state.drafts[state.style]=next;resetPromptReview();persist();
  });

  prompt.value=state.preview;
  prompt.addEventListener('input',()=>{state.preview=prompt.value;resetPromptReview();persist();});
  promptApproved.addEventListener('change',refresh);
  byId('sales-prepare-prompt').addEventListener('click',()=>{
    const next=reviewPrompt(state,profile.name);
    if(state.preview.trim()&&state.preview!==next&&!window.confirm('編集済みのプレビューを新しい下書きに置き換えますか？'))return;
    prompt.value=state.preview=next;resetPromptReview();persist();
  });
  const advice=byId('sales-advice');
  advice.value=state.advice;
  advice.addEventListener('input',()=>{state.advice=advice.value;persist();});
  byId('sales-adopt').addEventListener('click',()=>{
    const index=Number(adoptStyle.value);
    if(!state.advice.trim())return;
    if(state.drafts[index].trim()&&!window.confirm('選んだスタイルの応募文を添削後の文章で置き換えますか？'))return;
    state.drafts[index]=state.advice;
    state.revised=false;
    selectStyle(index);persist();
    byId('sales-adopt-status').textContent='添削後の文章を応募文に保存しました。';
  });
  for(const input of [...reviewInputs,...naInputs]){
    input.addEventListener('change',()=>{
      const i=Number(input.dataset.salesReview??input.dataset.salesNa);
      state.review[i]=input.checked?(input.dataset.salesNa===undefined?'ok':'na'):'';
      persist();
    });
  }
  checklist[4].addEventListener('change',()=>{state.revised=checklist[4].checked;persist();});
  const nextDone=byId('sales-next-done');
  nextDone.checked=state.next.done;
  nextDone.addEventListener('change',()=>{state.next.done=nextDone.checked;persist();});

  function renderRecords(){
    const term=byId('sales-filter-name').value.trim().toLocaleLowerCase('ja');
    const filter=byId('sales-filter-status').value;
    const displayed=[...state.records];
    if(byId('sales-sort').value==='new')displayed.sort((a,b)=>b.applied.localeCompare(a.applied));
    let count=0;
    for(const [index,record] of displayed.entries()){
      const card=cards.get(record.id);
      card.hidden=!(record.title.toLocaleLowerCase('ja').includes(term)&&(!filter||filter===record.status));
      if(!card.hidden)count++;
      const position=recordContainer.children[index]??null;
      if(card!==position)recordContainer.insertBefore(card,position);
    }
    byId('sales-no-results').textContent=count?'':state.records.length?'条件に合う案件がありません。':'営業記録はまだありません。';
  }
  function recordCard(record,open=false){
    const card=document.createElement('details');
    card.className='paper sales-record';
    card.open=open;
    card.innerHTML=`<summary><strong></strong><span></span></summary><div class="sales-record-body">${fields('record',recordFields)}
      <button type="button" class="button outline" data-record-delete>この記録を削除する</button></div>`;
    const summary=card.querySelector('summary');
    function updateTitle(){
      summary.firstElementChild.textContent=record.title.trim()||'案件名未入力';
      summary.lastElementChild.textContent=[record.status,record.applied?'応募日 '+record.applied:'応募日 未入力',record.next?'次の対応 '+record.next:'次の対応 未入力',record.due?'対応期限 '+record.due:''].filter(Boolean).join(' ｜ ');
    }
    for(const input of card.querySelectorAll('[data-sales-field]')){
      const key=input.dataset.salesField;
      input.value=record[key];
      input.addEventListener('input',()=>{
        if(input.type==='date'&&!input.validity.valid)return;
        record[key]=input.value;
        if(key==='status')record.milestones=normalizeRecord(record).milestones;
        updateTitle();persist();
      });
      if(['title','status','applied'].includes(key))input.addEventListener('change',renderRecords);
    }
    card.querySelector('[data-record-delete]').addEventListener('click',()=>{
      if(!window.confirm('この営業記録を削除しますか？'))return;
      const i=state.records.indexOf(record);
      state.records.splice(i,1);
      if(persist()===false){state.records.splice(i,0,record);refresh();return;}
      cards.delete(record.id);
      card.remove();renderRecords();
      byId('sales-log-add').focus();
      byId('sales-log-message').textContent='営業記録を削除しました。';
    });
    cards.set(record.id,card);
    updateTitle();
    return card;
  }
  function addRecord(fromListing=false){
    if(state.records.length>=maxSalesRecords)return;
    const values=fromListing?{
      title:state.listing.title,url:state.listing.url,platform:state.listing.platform,description:state.listing.description,
      status:'応募準備中',
    }:{};
    const record=normalizeRecord({...values,id:crypto.randomUUID()});
    state.records.push(record);
    const card=recordCard(record,true);
    byId('sales-filter-name').value=byId('sales-filter-status').value='';
    renderRecords();persist();
    card.querySelector('[data-sales-field="title"]').focus();
    byId('sales-log-message').textContent='営業記録を追加しました。';
  }
  state.records.forEach(record=>recordCard(record));
  byId('sales-log-add').addEventListener('click',()=>addRecord());
  byId('sales-log-current').addEventListener('click',()=>addRecord(true));
  byId('sales-filter-name').addEventListener('input',renderRecords);
  byId('sales-filter-status').addEventListener('change',renderRecords);
  byId('sales-sort').addEventListener('change',renderRecords);
  byId('sales-csv').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([salesCsv(state.records)],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='営業記録.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });

  function connectCopy(id,getText){
    const button=byId(id);
    button.addEventListener('click',async()=>{
      const feedback=byId('sales-copy-feedback'),manual=byId('sales-manual'),area=byId('sales-copy-fallback');
      const status=byId('sales-copy-status');
      const text=getText();
      (button.closest('.button-row')??button).after(feedback);
      feedback.hidden=false;manual.hidden=true;
      if(!text.trim()){status.textContent='コピーする内容を入力してください。';return;}
      try{await navigator.clipboard.writeText(text);status.textContent='コピーしました';}
      catch{status.textContent='表示されたテキストを手動でコピーできます。';manual.hidden=false;area.value=text;area.focus();area.select();}
    });
  }
  connectCopy('sales-copy-letter',()=>state.drafts[state.style]);
  connectCopy('sales-copy-final',()=>state.drafts[state.style]);
  connectCopy('sales-copy-preparation',()=>salesSummary(state));
  connectCopy('sales-copy-prompt',()=>promptApproved.checked?state.preview:'');

  connectCrowdProfile(state.crowdProfile,portfolio,persist,connectCopy);
  renderRecords();refresh();
  if(!location.hash){
    const next=salesChecks(state).findIndex(done=>!done);
    if(next>=0)byId(salesStepIds[next]).open=true;
  }
}
