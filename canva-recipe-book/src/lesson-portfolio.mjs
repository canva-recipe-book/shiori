import {completionChecklist,heading,icon,renderCompletion} from './components.mjs';
import {chosenStrengths,experienceFields,finishChecks,importPractice,maxWorks,normalizeWork,portfolioChecks,portfolioSections,portfolioText,profileDraft,profileFields,profilePrompt,statusLabels,storyPrompt,strengths,workDraft,workFields,workTypes} from './portfolio.mjs';
import {portfolioImageLimit,portfolioImageTypes,readPortfolioImage,writePortfolioImage} from './portfolio-images.mjs';

export const portfolioSteps=['ポートフォリオの基本を知る','制作した作品を整理する','作品紹介ページを作る','自分の経験と強みを整理する','応募用プロフィールを作る','Canvaで仕上げて応募準備を整える'];
const stepTitles=['ポートフォリオには、何を載せればいい？','ポートフォリオに載せる作品を整理しよう','作品の魅力が伝わる紹介文を作ろう','これまでの経験から、自分の強みを見つけよう','企業に伝わるプロフィールを作ろう','ポートフォリオを完成させよう'];
const keywords=['ポートフォリオ','デザイナー ポートフォリオ','クリエイター ポートフォリオ','Portfolio Presentation'];
const byId=id=>document.getElementById(id);

function field(key,label,group,type='textarea'){
  const attrs=`data-portfolio-field="${key}" data-portfolio-group="${group}" maxlength="2500"`;
  const input=type==='textarea'?`<textarea ${attrs} rows="2"></textarea>`:`<input ${attrs} type="${type}">`;
  return `<label class="field research-field"><span>${label}</span>${input}</label>`;
}
const fields=(items,group)=>`<div class="fields">${items.map(([key,label])=>field(key,label,group,key==='url'?'url':key==='name'?'text':'textarea')).join('')}</div>`;
const button=(id,text)=>`<button id="${id}" type="button" class="button outline">${text}</button>`;
const step=(i,body)=>`<details class="paper course-step" id="portfolio-step-${i+1}"><summary><span>STEP 0${i+1}｜${portfolioSteps[i]}</span><span class="course-step-status"></span></summary><div class="course-step-body">
  ${heading('WORK',stepTitles[i])}${body}
  <a class="button outline" href="${i===5?'#portfolio-finish':'#portfolio-step-'+(i+2)}">${i===5?'最終チェックへ':'次のSTEPへ'}</a>
</div></details>`;

export function portfolioLesson(){
  return `<div class="portfolio-page">
    <section class="section">
      <p>「まだ実績がないから、ポートフォリオを作れない」。そう思ったら、まずは練習作品と、制作で工夫したことを整理してみましょう。</p>
      <p>仕事や家事、育児の経験も、強みを考えるヒントになります。どんな場面で何をしてきたかを振り返り、企業に伝わる言葉にしましょう。</p>
      <p id="portfolio-progress" class="selection-count" role="status"></p>
    </section>
    ${step(0,`<p>ポートフォリオは、自分がどんな制作をできるかを相手に伝える資料です。作品に、制作した目的と工夫を添えましょう。</p>
      <ol><li><strong>表紙</strong>　表示名、肩書き、制作分野。</li><li><strong>自己紹介</strong>　経験、得意なこと、対応できる業務。</li>
      <li><strong>制作作品</strong>　作品の画像と制作内容。</li><li><strong>工夫したこと</strong>　目的、ターゲット、デザイン上の工夫。</li>
      <li><strong>対応可能な業務</strong>　現時点で対応できる内容。</li><li><strong>連絡先</strong>　必要に応じて公開してよい連絡手段。</li></ol>
      <p>まずは1作品から始められます。作品が増えたら、応募先に合う2〜3作品に絞ると、何ができるかが伝わりやすくなります。</p>
      <p>自分でテーマを決めた作品は「自主制作」、架空の依頼を想定した作品は「架空案件の練習作品」と明記します。実際の受注案件は掲載の許可を得て、秘密保持義務と写真・ロゴの利用条件を確認してください。</p>`)}
    ${step(1,`<section class="paper work-panel"><h3>前のレシピで制作した作品</h3><dl class="research-summary" id="portfolio-handoff"></dl>
      ${button('portfolio-import','この作品をポートフォリオに追加する')}<p class="muted">取り込みはコピーです。すでに取り込んだ作品があるときは、その作品の空欄にだけ追加します。</p></section>
      <p>作品名・制作区分・制作内容から書いてみましょう。写真は任意で、PNG・JPEG・WebPを1作品につき1枚、8MBまで登録できます。</p>
      <p class="muted">画像はこのブラウザ内に保存します。公開権限を確認できる作品を選び、実在クライアントの機密情報を含む画像の扱いに注意しましょう。</p>
      ${button('portfolio-add','作品を追加する')}<p id="portfolio-work-status" role="status"></p><div id="portfolio-works"></div>`)}
    ${step(2,`<p>RECIPE03で記録した制作内容をもとに、誰に何を伝えようとしたか、どんな工夫をしたかを応募先に伝わる言葉に整えます。</p>
      <details class="portfolio-example"><summary>架空の記入例を見る</summary><p><strong>Instagramフィード投稿デザイン｜BAKERY NOTE</strong></p>
      <p>制作区分：架空案件の練習作品。制作目的：新商品の認知を広げ、来店への関心を高める。制作内容：新商品告知用のInstagram投稿3枚。工夫：商品名が読みやすいよう、写真の周囲に余白を設けた。使用ツール：Canva、ChatGPT。</p></details>
      <label class="field research-field">作品を選ぶ<select id="portfolio-story-select"></select></label>
      <div id="portfolio-story-editor" hidden>
        ${button('portfolio-story-generate','入力内容から文章案を作成')}
        <label class="field">作品紹介文<textarea id="portfolio-story" rows="7" maxlength="12000"></textarea></label>
        <div class="button-row">${button('portfolio-story-copy','作品紹介文をコピー')}${button('portfolio-story-prompt','作品紹介文の改善プロンプトをコピー')}</div>
      </div><p class="muted">プロンプトには入力した作品情報が含まれます。ChatGPTに貼り付ける前に、機密情報や個人情報が含まれていないか確認してください。</p>`)}
    ${step(3,`<p>接客で要望を聞いた経験や、生活の中で複数の予定を調整した経験は、強みを考える手がかりになります。実際に行ったことを、具体的な場面と一緒に書きましょう。</p>
      <details class="portfolio-example"><summary>RECIPE01で書いた経験を確認する</summary><dl class="research-summary" id="portfolio-past"></dl></details>
      ${fields(experienceFields.map(([key,label],i)=>[key,'Q'+(i+1)+'　'+label]),'experience')}
      <fieldset class="portfolio-strengths"><legend>自分の強みを最大3つ選ぶ</legend>
        <div class="practice-checks">${strengths.map((value,i)=>`<label><input type="checkbox" data-portfolio-strength="${i}"><span>${value}</span></label>`).join('')}</div>
        ${field('customStrength','強みの自由入力','root','text')}<p id="portfolio-strength-status" role="status"></p>
      </fieldset>`)}
    ${step(4,`<p>あいさつと自己紹介、対応できる業務、経験や強み、仕事への姿勢、締めの言葉の順に整理します。</p>
      <details class="portfolio-example"><summary>週間予定を参考にする</summary><ul id="portfolio-schedule"></ul><p>学習用の予定です。受託に使える曜日と時間を確認し、下の欄へ記入してください。</p></details>
      ${fields(profileFields,'profile')}
      <p class="muted">必要に応じて、STEP04で整理した経験と強みを使えます。</p>${button('portfolio-profile-fill','経験と強みを空欄に反映する')}
      <details class="portfolio-example"><summary>プロフィールの記入例を見る</summary><p>はじめまして。Canvaを使ったSNS画像制作を学び、Instagram投稿の制作に取り組んでいます。読みやすい構成を意識し、依頼内容を確認しながら進めたいと考えています。どうぞよろしくお願いいたします。</p></details>
      ${['短いプロフィール（100〜150字程度）','詳しいプロフィール（300〜500字程度）'].map((label,i)=>`<section class="portfolio-profile-draft"><h3>${label}</h3>
        ${button('portfolio-profile-generate-'+i,'入力内容から文章案を作成')}
        <label class="field"><span>${label}</span><textarea data-portfolio-draft="${i}" rows="6" maxlength="12000"></textarea></label>
        <p class="muted" id="portfolio-profile-count-${i}"></p>
        <div class="button-row">${button('portfolio-profile-copy-'+i,'プロフィールをコピー')}${button('portfolio-profile-prompt-'+i,'プロフィール改善プロンプトをコピー')}</div>
      </section>`).join('')}
      <p class="muted">文字数は目安です。作ったことのあるものや、実際にできることを使い、内容が少ないときは短くまとめましょう。</p>`)}
    ${step(5,`<a class="button primary" href="https://www.canva.com/" target="_blank" rel="noopener noreferrer">Canvaを開く（別タブ）</a>
      <ol><li>Canvaでポートフォリオ用のテンプレートを探します。</li><li>表紙を作り、自己紹介を載せます。</li><li>画像と一緒に作品の目的・工夫・制作区分を載せます。</li><li>対応可能な業務を載せ、全体を見直します。</li><li>PDFなどで書き出し、実際に開いて確認します。</li></ol>
      <div class="button-row">${keywords.map((word,i)=>button('portfolio-keyword-'+i,word+' をコピー')).join('')}</div>
      <h3>ポートフォリオ用テキスト</h3><p>Canvaでご自身で仕上げるための下書きです。下のプレビューはこのブラウザで確認できます。</p>
      ${field('contact','掲載したい連絡先（任意）','root','text')}
      <label class="portfolio-option"><input id="portfolio-contact-approved" type="checkbox">入力した連絡先を掲載・コピーに含める</label>
      <p class="muted">公開して差し支えない仕事用の連絡手段を選びましょう。保存しただけでは共有されません。</p>
      ${button('portfolio-canva-copy','ポートフォリオ用テキストをコピーする')}
      <details class="portfolio-example"><summary>ポートフォリオの簡易プレビューを見る</summary><div id="portfolio-preview"></div></details>
      <h3>完成作品の記録</h3>${field('url','Canva共有URL（任意）','root','url')}
      <p>共有する場合は、相手が閲覧できる範囲を確認し、意図しない編集権限が付いていないか見直しましょう。</p>
      <div class="practice-checks">${finishChecks.map((label,i)=>`<label><input type="checkbox" data-portfolio-finish="${i}"><span>${label}</span></label>`).join('')}</div>`)}
    <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
      <p>ポートフォリオやプロフィールを作るとき、最初から立派な実績を並べなければいけないと思っていませんか？</p>
      <p>でも、私は最初から完璧なものを用意する必要はないと思っています。大切なのは、今の自分にできることを正しく伝えること。</p>
      <p>例えば、練習作品でも、制作目的やターゲット、デザインで工夫したことを説明できれば、自分の考え方を伝える材料になります。</p>
      <p>また、これまでの仕事や生活で経験してきたことも、自分の強みを整理するヒントになります。</p>
      <p>「丁寧に対応します」と書くだけでなく、どんな場面で丁寧さを発揮してきたのかまで言葉にできると、相手にも伝わりやすくなります。</p>
      <p>まずは、今ある経験と作品を整理することから始めていきましょう。</p>
    </div></aside>
    <section class="section" id="portfolio-finish"><div class="paper work-panel">
      ${heading('CHECKLIST','学習の振り返り')}${completionChecklist(statusLabels,[0,5],'portfolio-check')}
      <p>基本構成を読んだら1項目目をチェックします。最後の項目はSTEP06の制作チェックがそろうと操作できます。</p>
      <ul id="portfolio-incomplete"></ul><p id="portfolio-completed" class="celebration" hidden>RECIPE04の学習が完了しました。作成した作品紹介とプロフィールは次のレシピで使えます。</p>
      ${button('portfolio-final-copy','応募準備の内容をまとめてコピーする')}
    </div></section>
    <section class="section paper work-panel" id="portfolio-copy-feedback" hidden><p id="portfolio-copy-status" role="status"></p>
      <label class="field" id="portfolio-copy-manual" hidden>手動でコピーするテキスト<textarea id="portfolio-copy-fallback" rows="5" readonly></textarea></label>
    </section>
  </div>`;
}

function appendText(parent,tag,value){
  const node=document.createElement(tag);
  node.textContent=value;
  parent.append(node);
  return node;
}

export function connectPortfolio(state,previous,save){
  const root=document.querySelector('.portfolio-page');
  const find=selector=>[...root.querySelectorAll(selector)];
  const works=byId('portfolio-works');
  const select=byId('portfolio-story-select');
  const draft=byId('portfolio-story');
  const status=byId('portfolio-work-status');
  const checkboxes=find('#portfolio-finish [data-completion]');
  const imported=importPractice(previous.practice);
  const imageUrls=new Map();
  const draftKeys=['short','long'];
  const profileEditors=find('[data-portfolio-draft]');

  function definitionList(node,entries){
    for(const [label,value] of entries){
      appendText(node,'dt',label);
      appendText(node,'dd',value);
    }
  }
  definitionList(byId('portfolio-handoff'),imported?workFields.flatMap(([key,label])=>imported[key]&&!['type','kind'].includes(key)?[[label,imported[key]]]:[]):
    [['作品情報','保存された作品情報はまだありません。下のボタンから手入力できます。']]);
  if(imported)definitionList(byId('portfolio-handoff'),[['制作区分',imported.type]]);
  definitionList(byId('portfolio-past'),[
    ['仕事や役割',previous.main.answers.roles],['よく頼まれること',previous.main.answers.requests],
    ['日常で得意なこと',previous.main.answers.daily],['興味がある制作物',previous.main.answers.interests],
  ].map(([label,value])=>[label,value||'未入力']));
  const schedule=byId('portfolio-schedule');
  for(const value of previous.notes.times.length?previous.notes.times:['登録済みの週間予定はありません。'])appendText(schedule,'li',value);

  const currentWork=()=>state.works.find(work=>work.id===select.value);
  function refresh(){
    const checks=portfolioChecks(state);
    renderCompletion(checkboxes,checks);
    checkboxes[5].disabled=!state.finish.every(Boolean);
    byId('portfolio-progress').textContent=checks.filter(Boolean).length+' / 6 完了';
    byId('portfolio-completed').hidden=!checks.every(Boolean);
    const started=[false,state.works.length>0,state.works.some(work=>work.story.trim()),Object.values(state.experience).some(value=>value.trim())||state.strengths.length>0,
      Object.values(state.profile).some(value=>value.trim()),state.finish.some(Boolean)||!!state.url];
    const incomplete=byId('portfolio-incomplete');
    incomplete.replaceChildren();
    for(const [i,ok] of checks.entries()){
      byId('portfolio-step-'+(i+1)).querySelector('.course-step-status').textContent=ok?'完了':started[i]?'進行中':'未着手';
      if(ok)continue;
      const item=document.createElement('li'),link=appendText(item,'a',portfolioSteps[i]);
      link.href='#portfolio-step-'+(i+1);
      incomplete.append(item);
    }
    profileEditors.forEach((_,i)=>{byId('portfolio-profile-count-'+i).textContent=[...state[draftKeys[i]].trim()].length+'字';});
    byId('portfolio-contact-approved').checked=state.contactApproved;
    const preview=byId('portfolio-preview');
    preview.replaceChildren();
    for(const [label,value] of portfolioSections(state)){
      const block=document.createElement('section');
      appendText(block,'h4',label);
      appendText(block,'p',value);
      preview.append(block);
    }
    if(!preview.childElementCount)appendText(preview,'p','作品とプロフィールを書くと、ここに下書きが表示されます。');
  }
  const persist=()=>{const saved=save(state);refresh();return saved;};

  function updateStory(){
    const work=currentWork();
    byId('portfolio-story-editor').hidden=!work;
    draft.value=work?.story??'';
  }
  function updateSelect(preferred=select.value){
    select.replaceChildren(...state.works.map((work,i)=>new Option(work.name.trim()||'作品 '+(i+1),work.id)));
    if(state.works.some(work=>work.id===preferred))select.value=preferred;
    select.disabled=!state.works.length;
    updateStory();
  }
  function clearImageUrl(id){
    const url=imageUrls.get(id);
    if(url)URL.revokeObjectURL(url);
    imageUrls.delete(id);
  }

  function mountImage(card,work){
    const imagePanel=card.querySelector('[data-work-image-panel]');
    const info=card.querySelector('[data-work-image-status]');
    const input=card.querySelector('[data-work-image]');
    const remove=card.querySelector('[data-work-image-remove]');
    const deleteWork=card.querySelector('[data-work-delete]');
    const busy=active=>{input.disabled=remove.disabled=deleteWork.disabled=active;};
    function show(file){
      clearImageUrl(work.id);
      imagePanel.replaceChildren();
      remove.hidden=!file;
      if(!file)return;
      const url=URL.createObjectURL(file),image=new Image();
      image.alt='作品画像';
      image.src=url;
      image.onerror=()=>{
        if(imageUrls.get(work.id)!==url)return;
        clearImageUrl(work.id);
        image.remove();
        info.textContent='画像を読み込めません。別の画像に差し替えるか、画像を削除できます。';
      };
      imageUrls.set(work.id,url);
      imagePanel.append(image);
    }
    busy(true);
    readPortfolioImage(work.id).then(file=>{if(card.isConnected)show(file);}).catch(()=>{
      info.textContent='画像の保存領域を読み込めません。作品の文章は入力できます。';
    }).finally(()=>busy(false));
    input.addEventListener('change',async()=>{
      const file=input.files[0];input.value='';
      if(!file)return;
      if(!portfolioImageTypes.includes(file.type)||file.size>portfolioImageLimit){
        info.textContent='PNG・JPEG・WebPの8MB以下の画像を選んでください。';return;
      }
      busy(true);
      const probe=new Image(),temp=URL.createObjectURL(file);
      try{
        probe.src=temp;
        await probe.decode();
        try{
          await writePortfolioImage(work.id,file);
          info.textContent='画像をこのブラウザに保存しました。';
        }catch{
          info.textContent='画像を保存できませんでした。このページを開いている間だけ表示します。';
        }
        show(file);
      }catch{
        info.textContent='画像を読み込めませんでした。別の画像を選んでください。';
      }finally{
        URL.revokeObjectURL(temp);
        busy(false);
      }
    });
    remove.addEventListener('click',async()=>{
      busy(true);
      try{await writePortfolioImage(work.id,null);show(null);info.textContent='画像を削除しました。';}
      catch{show(null);info.textContent='ページから画像を外しました。保存領域を更新できなかったため、再読み込みで以前の画像が表示される場合があります。';}
      finally{busy(false);}
    });
    deleteWork.addEventListener('click',async()=>{
      if(!window.confirm('この作品と紹介文を削除しますか？'))return;
      const index=state.works.indexOf(work);
      state.works.splice(index,1);
      if(persist()===false){
        state.works.splice(index,0,work);
        refresh();
        return;
      }
      card.remove();
      clearImageUrl(work.id);
      updateSelect();
      updateWorkButtons();
      byId('portfolio-add').focus();
      try{await writePortfolioImage(work.id,null);status.textContent='作品を削除しました。';}
      catch{status.textContent='作品は削除しましたが、ブラウザの画像保存領域を更新できませんでした。';}
    });
  }

  function workCard(work,opened=false){
    const card=document.createElement('details');
    card.className='paper portfolio-work';
    card.open=opened;
    const controls=workFields.map(([key,label])=>key==='type'?
      `<label class="field research-field">制作区分<select data-work-field="type"${work.source==='practice'?' disabled':''}><option value="">選択してください</option>${workTypes.map(value=>`<option>${value}</option>`).join('')}</select></label>`:
      field(key,label,'work',key==='url'?'url':['name','kind','tools','duration'].includes(key)?'text':'textarea')).join('');
    card.innerHTML=`<summary></summary><div class="portfolio-work-body">
      <div class="fields">${controls}</div>
      <label class="field research-field">作品画像（任意）<input type="file" accept="${portfolioImageTypes.join(',')}" data-work-image></label>
      <div data-work-image-panel></div><p data-work-image-status role="status"></p>
      <div class="button-row"><button type="button" class="button outline" data-work-image-remove hidden>画像を削除</button>
      <button type="button" class="button outline" data-work-delete>作品を削除</button></div>
    </div>`;
    const summary=card.querySelector('summary');
    const rename=()=>{summary.textContent=[work.name.trim()||'名前未入力の作品',work.type].filter(Boolean).join(' ｜ ');};
    rename();
    for(const input of card.querySelectorAll('[data-work-field], [data-portfolio-group="work"]')){
      const key=input.dataset.workField??input.dataset.portfolioField;
      input.value=work[key];
      input.addEventListener('input',()=>{
        work[key]=input.value;
        rename();
        if(key==='name'){
          const option=[...select.options].find(option=>option.value===work.id);
          if(option)option.text=work.name.trim()||'作品 '+(state.works.indexOf(work)+1);
        }
        persist();
      });
    }
    works.append(card);
    mountImage(card,work);
    return card;
  }
  function updateWorkButtons(){
    const existing=state.works.some(work=>work.source==='practice');
    byId('portfolio-import').disabled=!imported||(!existing&&state.works.length>=maxWorks);
    byId('portfolio-import').textContent=existing?'前の作品情報を空欄に再取り込み':'この作品をポートフォリオに追加する';
    byId('portfolio-add').disabled=state.works.length>=maxWorks;
  }
  function addWork(fields={}){
    if(state.works.length>=maxWorks)return;
    const work=normalizeWork({...fields,id:crypto.randomUUID()});
    state.works.push(work);
    const card=workCard(work,true);
    updateSelect(work.id);
    updateWorkButtons();
    persist();
    card.querySelector('[data-portfolio-field="name"]').focus();
    return work;
  }
  byId('portfolio-add').addEventListener('click',()=>{if(addWork())status.textContent='作品を追加しました。';});
  byId('portfolio-import').addEventListener('click',()=>{
    const existing=state.works.find(work=>work.source==='practice');
    if(!existing){
      if(addWork(imported))status.textContent='前のレシピの作品を追加しました。';
      return;
    }
    const missing=workFields.filter(([key])=>!existing[key].trim()&&imported[key].trim());
    if(!missing.length){status.textContent='追加できる空欄はありません。';return;}
    for(const [key] of missing)existing[key]=imported[key];
    for(const input of works.children[state.works.indexOf(existing)].querySelectorAll('[data-portfolio-group="work"]')){
      if(missing.some(([key])=>key===input.dataset.portfolioField))input.value=existing[input.dataset.portfolioField];
    }
    works.children[state.works.indexOf(existing)].querySelector('summary').textContent=(existing.name||'名前未入力の作品')+' ｜ '+existing.type;
    updateSelect(existing.id);
    persist();
    status.textContent='空欄に前のレシピの情報を追加しました。';
  });
  select.addEventListener('change',updateStory);
  draft.addEventListener('input',()=>{const work=currentWork();if(work){work.story=draft.value;persist();}});
  byId('portfolio-story-generate').addEventListener('click',()=>{
    const work=currentWork();
    if(!work)return;
    const next=workDraft(work);
    if(work.story.trim()&&work.story!==next&&!window.confirm('現在の作品紹介文を、入力内容から作った文章案に置き換えますか？'))return;
    work.story=next;
    updateStory();
    persist();
  });

  const baseFields=find('[data-portfolio-field]:not([data-portfolio-group="work"])');
  baseFields.forEach(input=>{
    const {portfolioGroup,portfolioField}=input.dataset;
    const record=portfolioGroup==='root'?state:state[portfolioGroup];
    input.value=record[portfolioField];
    input.addEventListener('input',()=>{
      record[portfolioField]=input.value;
      if(portfolioField==='contact')state.contactApproved=false;
      persist();
    });
  });
  const strengthControls=find('[data-portfolio-strength]');
  strengthControls.forEach((input,i)=>{
    const value=strengths[i];
    input.checked=state.strengths.includes(value);
    input.addEventListener('change',()=>{
      const status=byId('portfolio-strength-status');
      if(input.checked&&state.strengths.length===3){
        input.checked=false;status.textContent='強みは3つまで選べます。';return;
      }
      status.textContent='';
      state.strengths=input.checked?[...state.strengths,value]:state.strengths.filter(item=>item!==value);
      persist();
    });
  });
  byId('portfolio-profile-fill').addEventListener('click',()=>{
    const values={
      experience:[state.experience.roles,state.experience.effort].filter(value=>value.trim()).join('。'),
      strength:chosenStrengths(state).join('、'),services:state.experience.canva,next:state.experience.next,
    };
    for(const input of baseFields.filter(input=>input.dataset.portfolioGroup==='profile')){
      const key=input.dataset.portfolioField;
      if(!state.profile[key].trim()&&values[key])input.value=state.profile[key]=values[key];
    }
    persist();
  });
  function connectCopy(id,getText){
    const trigger=byId(id);
    trigger.addEventListener('click',async()=>{
      const feedback=byId('portfolio-copy-feedback'),manual=byId('portfolio-copy-manual'),area=byId('portfolio-copy-fallback');
      const message=byId('portfolio-copy-status');
      const text=getText();
      trigger.closest('.button-row, .portfolio-profile-draft')?.after(feedback);
      if(!trigger.closest('.button-row, .portfolio-profile-draft'))trigger.after(feedback);
      feedback.hidden=false;
      manual.hidden=true;
      if(!text.trim()){message.textContent='コピーする内容を入力してください。';return;}
      try{await navigator.clipboard.writeText(text);message.textContent='コピーしました';}
      catch{message.textContent='表示されたテキストを手動でコピーできます。';manual.hidden=false;area.value=text;area.focus();area.select();}
    });
  }
  profileEditors.forEach((editor,i)=>{
    const key=draftKeys[i];
    editor.value=state[key];
    editor.addEventListener('input',()=>{state[key]=editor.value;persist();});
    byId('portfolio-profile-generate-'+i).addEventListener('click',()=>{
      const next=profileDraft(state.profile,i===0);
      if(state[key].trim()&&state[key]!==next&&!window.confirm('現在のプロフィールを、入力内容から作った文章案に置き換えますか？'))return;
      editor.value=state[key]=next;
      persist();
    });
    connectCopy('portfolio-profile-copy-'+i,()=>state[key]);
    connectCopy('portfolio-profile-prompt-'+i,()=>profilePrompt(state[key]||profileDraft(state.profile,i===0)));
  });
  connectCopy('portfolio-story-copy',()=>currentWork()?.story??'');
  connectCopy('portfolio-story-prompt',()=>storyPrompt(currentWork()?workDraft(currentWork()):''));
  keywords.forEach((word,i)=>connectCopy('portfolio-keyword-'+i,()=>word));
  connectCopy('portfolio-canva-copy',()=>portfolioText(state));
  connectCopy('portfolio-final-copy',()=>portfolioText(state,true));
  byId('portfolio-contact-approved').addEventListener('change',event=>{state.contactApproved=event.target.checked&&!!state.contact.trim();persist();});
  find('[data-portfolio-finish]').forEach((input,i)=>{
    input.checked=state.finish[i];
    input.addEventListener('change',()=>{
      state.finish[i]=input.checked;
      if(!input.checked)state.confirmed=false;
      persist();
    });
  });
  checkboxes[0].addEventListener('change',()=>{state.reviewed=checkboxes[0].checked;persist();});
  checkboxes[5].addEventListener('change',()=>{state.confirmed=checkboxes[5].checked;persist();});
  state.works.forEach(work=>workCard(work));
  updateSelect();
  updateWorkButtons();
  refresh();
  if(!location.hash){
    const next=portfolioChecks(state).findIndex(done=>!done);
    if(next>=0)byId('portfolio-step-'+(next+1)).open=true;
  }
  window.addEventListener('pagehide',()=>imageUrls.forEach((_,id)=>clearImageUrl(id)),{once:true});
}
