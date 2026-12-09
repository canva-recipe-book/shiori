import {completionChecklist,heading,icon,illustration,renderCompletion} from './components.mjs';
import {recipes} from './recipes.mjs';
import {jobs} from './jobs.mjs';
import {calendarTasks} from './action-plan.mjs';
import {briefQuestions,formatPractice,memoFields,practiceChecks,production,referenceFields,resultFields,reviewGroups,slideFields} from './practice.mjs';

import {aiReview,canvaReview,designFields,designPrompt,finalReview,reflectionFields,revisionFields,revisionPrompt} from './ai-design.mjs';
import {imageTypes,maxImageBytes,referenceSlots,writeReferenceImage} from './reference-images.mjs';

const labels=['制作依頼の内容を整理した','参考デザインをリサーチした','参考画像を使ってAIでデザイン案を作成した','AIのデザインを確認・修正した','Canvaで完成作品を制作した','セルフチェックと振り返りを行った'];
const slideGuides=['国産小麦を使用した新商品3選','クロワッサン・食パン・ロールパンを紹介する','3商品をまとめ、発売情報を添える'];
const keywords=['ベーカリー Instagram デザイン','パン屋 新商品 告知','ナチュラル ベーカリー SNS','カフェ Instagram 投稿デザイン','エディトリアル Instagram デザイン'];
const el=id=>document.getElementById(id);

function fields(group,labels,row,firstGuide=''){
  return '<div class="fields">'+labels.map((label,index)=>{
    const attrs=`data-practice-field="${group}" data-index="${index}" ${row===undefined?'':`data-row="${row}"`} maxlength="2000"`;
    const input=label.includes('URL')?`<input type="url" ${attrs} placeholder="https://…">`:`<textarea rows="2" ${attrs} ${index===0&&firstGuide?`placeholder="例　${firstGuide}"`:''}></textarea>`;
    return `<label class="field research-field"><span>${label}</span>${input}</label>`;
  }).join('')+'</div>';
}

function checks(group,labels){
  return `<div class="practice-checks">${labels.map((label,i)=>`<label><input type="checkbox" data-practice-check="${group}" data-index="${i}"><span>${label}</span></label>`).join('')}</div>`;
}

function promptControls(kind,label){
  return `<label class="field">コピーする内容<textarea id="practice-${kind}-prompt" class="practice-prompt" rows="9" readonly></textarea></label>
    <button type="button" class="button primary" id="practice-${kind}-copy">${label}</button>
    <p id="practice-${kind}-status" role="status"></p>`;
}

function referenceCard(index){
  return `<section class="paper practice-reference" data-reference-slot="${index}">
    <h3>参考画像 ${index+1}</h3>
    <label class="field research-field">画像を選択・差し替え<input type="file" accept="${imageTypes.join(',')}" data-reference-file></label>
    <div data-reference-preview></div><p data-reference-status role="status"></p>
    <div class="button-row practice-buttons">
      <a class="button outline small" data-reference-download hidden>画像を端末に保存</a>
      <button type="button" class="button outline small" data-reference-remove hidden>画像を削除</button>
    </div>
    ${fields('references',['出典URL','参考にしたい特徴','今回の制作に取り入れたい工夫'],index)}
  </section>`;
}

export function recipe05(){
  let reviewIndex=0;
  return `<main id="main" class="research-page practice-page">
    <section class="hero lesson-hero"><div class="wrap hero-grid"><div class="hero-copy">
      <p class="eyebrow intro-label">RECIPE 03</p><h1>${recipes[2].title}</h1>
      <p class="hero-tagline">はじめての制作を、実務に近い流れで体験する。</p></div>${illustration('lesson-art')}</div></section>
    <div class="wrap lesson-shell">
      <section class="section research-intro">
        <p>行動計画に沿って、架空の依頼をもとに投稿画像を制作します。誰に何を伝えるかを決めてから、参考画像を探しましょう。</p>
        <p>今回は、架空のクライアントからの依頼をもとに、Instagramのフィード投稿を作ります。誰に、何を伝えるために作るのかを考えてみましょう。</p>
        <h2>今日のゴール</h2><p>依頼を整理し、投稿3枚を作って、納品前の確認と作品の振り返りまで進めます。最初から完璧を目指さず、一つの作品を完成させましょう。</p>
        <div class="paper work-panel"><h3>これまでに決めたこと</h3><dl id="practice-handoff" class="research-summary"></dl>
        <p>行動計画は今取り組む作業を選ぶ目安にできます。空欄の方や別の仕事を選んだ方も、この課題から取り組めます。</p></div>
      </section>
      
      <section class="section"><div class="paper work-panel">
        <h2>今回の制作依頼</h2><h3>BAKERY NOTE（ベーカリーノート）</h3>
        <p>自然素材や手作りを大切にする、地域密着型のベーカリーです。店舗と依頼内容は練習用の架空設定です。</p>
        <blockquote><p>新商品の発売をInstagramで告知したいと考えています。当店では、国産小麦を使ったクロワッサン・食パン・ロールパンの3商品を販売予定です。</p>
        <p>お店を知ってもらうきっかけを増やし、来店につなげたいと考えています。Instagramで使用するフィード投稿を3枚作っていただきたいです。</p></blockquote>
        <dl class="research-summary"><dt>制作物</dt><dd>Instagramフィード投稿、1080×1350px、3枚</dd>
        <dt>届けたい人</dt><dd>パンやカフェが好きな20〜40代の方、近隣に住む方</dd>
        <dt>目的</dt><dd>新商品の認知を広げ、来店への関心を高める</dd>
        <dt>伝える情報</dt><dd>国産小麦を使用した新商品、素材へのこだわり、発売開始のお知らせ</dd>
        <dt>デザイン</dt><dd>写真を活かした、温かみのあるナチュラルな構成。上品で読みやすく。</dd></dl>
        <h3>制作前に確認する情報</h3><p>正式な商品名、発売日、販売価格、販売店舗・所在地、使用可能な商品写真、ブランドロゴ、素材に関する具体的な表示内容。</p>
        <p>練習中は「発売日：確認中」などの仮表示を使えます。実案件では依頼主に確認し、確認済みの内容に差し替えてから納品しましょう。</p>
      </div></section>
      <section class="section" id="practice-brief"><div class="paper work-panel">${heading('STEP 01','制作依頼を理解する')}
        <p>依頼を読み直し、制作物と目的を自分の言葉で書き出します。</p>
        ${fields('brief',briefQuestions.map((q,i)=>'Q'+(i+1)+'　'+q))}
        <details class="practice-details"><summary>考え方の例を見る</summary><ul>
          <li>制作物　Instagramフィード投稿3枚</li><li>届けたい人　パンが好きな近隣の女性</li>
          <li>目的　新商品を知ってもらい、来店への関心を高める</li><li>伝える情報　国産小麦を使用した新商品、特徴、発売案内</li>
          <li>確認事項　発売日、価格、商品名、写真の利用許可など</li></ul></details>
      </div></section>
      <section class="section" id="practice-research"><div class="paper work-panel">${heading('STEP 02','参考になるデザインを3枚集めよう')}
        <p>PinterestやInstagramで、ベーカリーの新商品告知に近い画像を探しましょう。今回の目的や、パン・カフェが好きな近隣の方に合っているかを意識して選びます。</p>
        <div class="button-row practice-buttons">
          <a class="button outline small" href="https://www.pinterest.com/" target="_blank" rel="noopener noreferrer">Pinterest</a>
          <a class="button outline small" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
          <a class="button outline small" href="https://www.canva.com/templates/" target="_blank" rel="noopener noreferrer">Canvaのテンプレート検索</a>
        </div>
        <p>構成、配色、文字の並べ方、写真の見せ方、余白を見比べ、共通する工夫を記録しましょう。参考画像をそのまま複製せず、保存・添付・公開に使える素材か、利用条件を確認してください。</p>
        <div class="button-row practice-buttons">${keywords.map((keyword,i)=>`<button class="button outline small" type="button" data-practice-keyword="${i}">${keyword} をコピー</button>`).join('')}</div>
        <p id="practice-keyword-status" role="status"></p><textarea id="practice-keyword-fallback" aria-label="手動コピー用の検索キーワード" readonly hidden></textarea>
        <p class="muted">PNG・JPEG・WebPを1枚8MBまで、最大3枚登録できます。画像はこのブラウザ内に保存します。保存できない環境では、そのページを開いている間だけ表示します。</p>
        <p id="practice-reference-storage" role="status"></p>
        <div class="practice-references">${Array.from({length:referenceSlots},(_,i)=>referenceCard(i)).join('')}</div>
        <p>画像を保存できない素材は、出典URLと参考にした特徴を記録する形でも進められます。</p>
      </div></section>
      <section class="section" id="practice-generate"><div class="paper work-panel">${heading('STEP 03','参考画像とプロンプトを使って、AIでデザイン案を作ろう')}
        <ol><li>STEP02で集めた画像を見返し、添付できるものを用意します。</li><li>必要に応じて下の希望を入力し、制作プロンプトをコピーします。</li><li>ChatGPTを開き、ご自身で参考画像を選んで添付します。</li><li>プロンプトを貼り付け、投稿3枚のデザイン案を画像として生成するよう依頼します。1枚ずつ作る場合は、各ページの役割を指定します。</li></ol>
        <p>自分の画像を端末に取り出すときは、<a href="#practice-research">STEP02の登録画像</a>にある「画像を端末に保存」を使えます。第三者の画像は利用条件に従って扱ってください。</p>
        ${fields('design',designFields)}
        ${promptControls('design','AIデザイン制作プロンプトをコピーする')}
        <a class="button outline" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く（別タブ）</a>
        <details id="practice-slides" class="practice-details"><summary>投稿3枚の構成メモを確認する</summary>
          <p>画像生成の前後で、ページの役割やメッセージをメモできます。</p>
          ${slideGuides.map((guide,i)=>`<details class="practice-details"><summary>${i+1}枚目　${guide}</summary>${fields('slides',slideFields,i,guide)}</details>`).join('')}
          <details class="practice-details"><summary>3枚の構成をまとめて確認する</summary><div id="practice-outline"></div></details>
        </details>
      </div></section>
      <section class="section" id="practice-revise"><div class="paper work-panel">${heading('STEP 04','AIが作成したデザインを、自分の目で確認しよう')}
        <p>画像ができたら、依頼に合っているかを確認します。文字が崩れていたり未確認の情報が入っていたりするときは、直す箇所と残す箇所を具体的に伝えましょう。</p>
        ${checks('aiReview',aiReview)}
        <h3>修正指示</h3>
        ${fields('revisionMemo',['修正したい点'],undefined,'2枚目の見出しを短くして、写真の周囲に余白を広げる')}
        ${promptControls('revision','AIデザイン修正プロンプトをコピーする')}
        <h3>確認・修正の記録</h3><p>修正が不要だった場合も、その理由を記録できます。</p>
        ${fields('revision',revisionFields)}
      </div></section>
      <section class="section" id="practice-create"><div class="paper work-panel">${heading('STEP 05','AIのデザインを、Canvaで仕上げよう')}
        <p>生成画像は仕上がりの参考として使います。画像をCanvaにアップロードするだけでは、文字や写真を個別に編集できない場合があります。</p>
        <a class="button primary" href="https://www.canva.com/" target="_blank" rel="noopener noreferrer">Canvaを開く（別タブ）</a>
        <ol><li>Canvaで1080×1350pxのデザインを作ります。</li><li>AIのデザイン案を見て、使いたい構成を確認します。</li><li>写真・背景・文字を別々に配置し、必要な情報を正しいテキストで入力します。未確定情報は「要確認」と記します。</li><li>写真や生成画像を背景に使う場合も、利用条件を確認します。</li><li>3枚を仕上げ、PNG形式で書き出します。</li></ol>
        <h3>Canva制作チェック</h3>${checks('canvaReview',canvaReview)}
        <details class="practice-details"><summary>既存の制作チェック・作業メモ</summary>
          ${checks('production',production)}
          ${fields('memo',memoFields)}
        </details>
      </div></section>
      <section class="section" id="practice-review"><div class="paper work-panel">${heading('STEP 06','完成作品を確認し、制作経験を振り返ろう')}
        <p>書き出した画像を開いて、スマートフォンで読めるか確認しましょう。練習作品を公開する場合は「架空の依頼をもとにした自主制作」と明記します。</p>
        ${checks('finalReview',finalReview)}
        <h3>振り返りワーク</h3>${fields('reflection',reflectionFields.map((label,i)=>'Q'+(i+1)+'　'+label))}
        <div id="practice-result"><h3>完成作品の記録</h3>${fields('result',resultFields)}
          <label class="field research-field">完成画像をプレビュー（任意、最大3枚）<input id="practice-images" type="file" accept="${imageTypes.join(',')}" multiple></label>
          <p class="muted">完成画像のプレビューはページを開いている間だけ表示します。作品名や共有URLなどの記録はブラウザに保存します。</p>
          <p id="practice-image-status" role="status"></p><div id="practice-image-preview" class="practice-image-preview"></div>
        </div>
        <details class="practice-details"><summary>既存の納品前セルフチェック</summary>
          ${reviewGroups.map(([title,rows])=>`<h3>${title}</h3><div class="practice-checks">${rows.map(([name,hint,optional])=>{
            const index=reviewIndex++;
            return `<div class="practice-review-row"><label><input type="checkbox" data-practice-review="${index}"><span>${name}<small>${hint}</small></span></label>
            ${optional?`<label class="practice-na"><input type="checkbox" data-practice-na="${index}"><span>該当なし <small>${name}</small></span></label>`:''}</div>`;
          }).join('')}</div>`).join('')}
          <label class="practice-legacy-confirm"><input type="checkbox" data-practice-legacy-confirm>旧制作課題の完成確認</label>
        </details>
      </div></section>
      <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
        <p>デザイン制作で大切なのは、きれいに仕上げることだけではありません。依頼主が「何を実現したいのか」を理解することが、とても重要です。</p>
        <p>例えば、新商品の告知画像を作る場合。デザインがおしゃれでも、商品名や発売情報が分かりにくければ、見る人に必要な情報が伝わりません。</p>
        <p>だからこそ、私は制作前に「誰に、何を伝えたいのか」を整理することを大切にしています。</p>
        <p>Canvaの操作に慣れることと同じくらい、相手の目的を考える習慣を身につけていきましょう。</p>
      </div></aside>
      <section class="section" id="practice-finish"><div class="paper work-panel">${heading('CHECKLIST','学習の振り返り')}
        <p class="selection-count" id="practice-progress" role="status"></p>${completionChecklist(labels,[2],'practice-completion')}
        <p id="practice-missing" class="muted" aria-live="polite"></p><p id="practice-completed" class="celebration" hidden>RECIPE03 完了。制作した作品を次の練習に活かしましょう。</p>
      </div></section>
      <section class="section"><div class="paper work-panel"><h2>制作レッスンの記録を残す</h2>
        <button id="practice-copy" class="button outline" type="button">制作レッスンの記録をコピーする</button>
        <p id="practice-copy-status" role="status"></p><textarea id="practice-copy-fallback" aria-label="手動コピー用の制作記録" readonly hidden></textarea>
      </div></section>
      <section class="section next"><p class="eyebrow">NEXT RECIPE</p><h2>RECIPE06｜${recipes[5].title}</h2>
        <p>制作の流れが分かったら、次はデザインの作業を効率化する方法を学びましょう。用途に合わせたテンプレートを活用し、制作の引き出しを増やしていきます。</p>
        <div class="button-row"><button type="button" class="button" disabled>準備中</button><a class="button outline" href="./">HOMEに戻る</a></div>
      </section>
    </div>
  </main>`;
}

export function connectPractice(state,previous,save,imageStore){
  const {main,research,notes,action}=previous;
  const names=main.favorites.map(id=>jobs.find(job=>job.id===id)?.title).filter(Boolean);
  const plan=action.plan;
  const creativeTasks=calendarTasks(plan).filter(({task})=>/制作|作る|構成|Canva|デザイン|余白|作品|練習|サイズ|仕上げ|画像/.test(task.title));
  function handoff(label,value){
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value||'未設定';
    el('practice-handoff').append(dt,dd);
  }
  handoff('興味を持った仕事',names.join('、'));
  handoff('最初に調べる仕事',notes.job);
  handoff('リサーチした案件',notes.listings.join('、'));
  handoff('必要だと感じたスキル',notes.skills);
  handoff('練習したい制作物',research.practice.item||notes.item);
  handoff('作業可能な曜日と時間',notes.times.join('／'));
  handoff('30日後の目標',[...action.goals.filter(goal=>goal!=='自由入力'),action.objective.outcome,action.objective.custom].filter(value=>value.trim()).join('／'));
  handoff('30日間の行動計画',plan?`${plan.start}〜${plan.days.at(-1).date}（${calendarTasks(plan).length}件の予定）`:'');
  handoff('制作関連のタスク',creativeTasks.map(({task,index})=>plan.days[index].date+' '+task.title).join('／'));
  const all=selector=>[...document.querySelectorAll('.practice-page '+selector)];
  const completion=all('[data-completion]');
  const review=all('[data-practice-review]');
  const skipped=all('[data-practice-na]');
  completion[2].setAttribute('aria-describedby','practice-missing');

  function showOutline(){
    el('practice-outline').replaceChildren(...state.slides.map((slide,i)=>{
      const block=document.createElement('section'),title=document.createElement('h4'),list=document.createElement('ul');
      title.textContent=(i+1)+'枚目';
      const entered=slide.flatMap((value,j)=>value.trim()?[slideFields[j]+'：'+value]:[]);
      for(const value of entered.length?entered:['未入力']){
        const item=document.createElement('li');
        item.textContent=value;list.append(item);
      }
      block.append(title,list);
      return block;
    }));
  }

  function refresh(){
    const result=practiceChecks(state,imageStore.files);
    renderCompletion(completion,result);
    const done=result.filter(Boolean).length;
    el('practice-progress').textContent=done+' / 6 完了';
    el('practice-completed').hidden=done!==6;
    el('practice-missing').setAttribute('aria-live','polite');
    const hints=['STEP01の5問','STEP02の参考画像または出典URLと特徴メモ','AIでデザイン案を作成したらチェック',
      'STEP04の確認・修正の記録3欄','STEP05のCanva制作チェック','STEP06のセルフチェックと振り返り4問'];
    el('practice-missing').textContent=done===6?'':'残りの確認：'+hints.filter((_,i)=>!result[i]).join('／');
  }
  function persist(){save(state);refresh();}
  all('[data-practice-field]').forEach(input=>{
    const {practiceField,index,row}=input.dataset;
    const values=row===undefined?state[practiceField]:state[practiceField][Number(row)];
    input.value=values[index];
    input.addEventListener('input',()=>{
      values[index]=input.value;
      if(practiceField==='slides')showOutline();
      if(practiceField==='design'||practiceField==='revisionMemo')refreshPrompts();
      persist();
    });
  });
  all('[data-practice-check]').forEach(input=>{
    const values=state[input.dataset.practiceCheck];
    const index=Number(input.dataset.index);
    input.checked=values[index];
    input.addEventListener('change',()=>{values[index]=input.checked;persist();});
  });
  const legacyConfirm=all('[data-practice-legacy-confirm]')[0];
  legacyConfirm.checked=state.confirmed;
  legacyConfirm.addEventListener('change',()=>{state.confirmed=legacyConfirm.checked;persist();});
  completion[2].addEventListener('change',()=>{state.generated=completion[2].checked;persist();});
  function syncReview(){
    review.forEach((input,i)=>{input.checked=state.review[i]==='ok';});
    skipped.forEach(input=>{input.checked=state.review[Number(input.dataset.practiceNa)]==='na';});
  }
  for(const input of [...review,...skipped]){
    const i=Number(input.dataset.practiceReview??input.dataset.practiceNa);
    input.addEventListener('change',()=>{
      state.review[i]=input.checked?(input.dataset.practiceNa===undefined?'ok':'na'):'';
      syncReview();persist();
    });
  }

  async function copy(text,status,fallback,keepVisible=false){
    try{await navigator.clipboard.writeText(text);fallback.hidden=!keepVisible;status.textContent='コピーしました';}
    catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();status.textContent='表示されたテキストを手動でコピーできます。';}
  }
  all('[data-practice-keyword]').forEach(button=>button.addEventListener('click',()=>copy(keywords[Number(button.dataset.practiceKeyword)],el('practice-keyword-status'),el('practice-keyword-fallback'))));
  el('practice-copy').addEventListener('click',()=>copy(formatPractice(state),el('practice-copy-status'),el('practice-copy-fallback')));
  function refreshPrompts(){
    el('practice-design-prompt').value=designPrompt(state.design);
    el('practice-revision-prompt').value=revisionPrompt(state.revisionMemo[0]);
  }
  for(const kind of ['design','revision']){
    const prompt=el('practice-'+kind+'-prompt');
    el('practice-'+kind+'-copy').addEventListener('click',()=>copy(prompt.value,el('practice-'+kind+'-status'),prompt,true));
  }
  refreshPrompts();
  connectReferences(all('[data-reference-slot]'),imageStore,refresh);
  let objectUrls=[];
  const clearImages=()=>{
    objectUrls.forEach(url=>URL.revokeObjectURL(url));
    objectUrls=[];
    el('practice-image-preview')?.replaceChildren();
  };
  const images=el('practice-images');
  images.addEventListener('change',()=>{
    clearImages();
    const files=[...images.files];
    const valid=files.filter(file=>['image/png','image/jpeg','image/webp'].includes(file.type)).slice(0,3);
    for(const [i,file] of valid.entries()){
      const url=URL.createObjectURL(file);
      objectUrls.push(url);
      const image=new Image();
      image.src=url;
      image.alt='完成画像 '+(i+1);
      image.addEventListener('error',()=>{
        image.remove();
        URL.revokeObjectURL(url);
        el('practice-image-status').textContent='読み込めない画像がありました。ファイルを開けるか確認してください。';
      });
      el('practice-image-preview').append(image);
    }
    el('practice-image-status').textContent=valid.length===files.length?'':(valid.length+'枚をプレビューします。PNG・JPEG・WebPの先頭3枚まで表示できます。');
  });
  window.addEventListener('pagehide',clearImages,{once:true});
  syncReview();
  showOutline();
  refresh();
}


function connectReferences(cards,store,refresh){
  const pageStatus=el('practice-reference-storage');
  const urls=Array(referenceSlots).fill(null);
  if(!store.available)pageStatus.textContent='画像の保存領域を利用できません。プレビューはこのページを開いている間だけ表示します。';
  cards.forEach((card,i)=>{
    const input=card.querySelector('[data-reference-file]');
    const preview=card.querySelector('[data-reference-preview]');
    const download=card.querySelector('[data-reference-download]');
    const remove=card.querySelector('[data-reference-remove]');
    const status=card.querySelector('[data-reference-status]');
    function show(file,url){
      if(urls[i])URL.revokeObjectURL(urls[i]);
      urls[i]=url;
      preview.replaceChildren();
      download.hidden=remove.hidden=!file;
      if(!file){download.removeAttribute('href');return;}
      const image=new Image();
      image.alt='参考画像 '+(i+1);
      image.src=url;
      preview.append(image);
      download.href=url;
      download.download=file.name||'reference-'+(i+1);
      status.textContent=file.name;
    }
    if(store.files[i])show(store.files[i],URL.createObjectURL(store.files[i]));
    async function update(file){
      input.disabled=remove.disabled=true;
      let url;
      try{
        if(file){
          url=URL.createObjectURL(file);
          const probe=new Image();
          probe.src=url;
          await probe.decode();
        }
      }catch{
        if(url)URL.revokeObjectURL(url);
        status.textContent='画像を読み込めませんでした。ファイルを確認してください。';
        input.disabled=remove.disabled=false;
        return;
      }
      let persisted=false;
      if(store.available){
        try{await writeReferenceImage(i,file);persisted=true;}catch{ /* keep the local preview */ }
      }
      // Only persisted images contribute to checks shared with HOME.
      if(persisted)store.files[i]=file;
      show(file,url??null);
      status.textContent=persisted?(file?'画像をこのブラウザに保存しました。':'画像を削除しました。'):
        (file?'画像を保存できませんでした。現在のページでのみ表示します。進捗に反映するには出典URLと特徴メモも記録してください。':'このページから画像を外しました。保存領域を更新できなかったため、再読み込みすると以前の画像が表示される場合があります。');
      input.disabled=remove.disabled=false;
      refresh();
    }
    input.addEventListener('change',()=>{
      const file=input.files[0];
      input.value='';
      if(!file)return;
      if(!imageTypes.includes(file.type)||file.size>maxImageBytes){
        status.textContent='PNG・JPEG・WebPの8MB以下の画像を選んでください。';
        return;
      }
      update(file);
    });
    remove.addEventListener('click',()=>update(null));
  });
  window.addEventListener('pagehide',()=>urls.forEach(url=>{if(url)URL.revokeObjectURL(url);}),{once:true});
}
