import {completionChecklist,heading,icon,renderCompletion} from './components.mjs';
import {safeListingUrl} from './research.mjs';
import {buildMessage,caseFields,clientChecks,clientModes,clientReviewPrompt,clientSteps,clientWorkText,deliveryChecks,deliveryGroups,deliveryReady,hasPlaceholder,hearingFields,importSalesWork,messagesText,retros,revisions,selectedQuestions,templates,terms,termsText,unknownTerms,workChecks} from './client-work.mjs';

const titles=['制作前に、クライアントの目的を理解しよう','制作前に、納期・報酬・対応範囲を明確にしよう','制作中の連絡を、状況に合わせて考えよう','納品前に確認し、最後まで丁寧に対応しよう','仕事の経験を、次の依頼につなげよう'];
const seed='来月発売する新しい食パンについて、Instagramで告知したいと考えています。投稿画像を3枚作っていただくことはできますか？ ナチュラルで温かみのある雰囲気にしたいです。納期や費用についても相談したいと思っています。';
const byId=id=>document.getElementById(id);
const button=(id,label)=>`<button type="button" class="button outline" id="${id}">${label}</button>`;
function editor(group,key,label,rows=2,max=2500){
  return `<label class="field research-field"><span>${label}</span><textarea data-client-group="${group}" data-client-field="${key}" rows="${rows}" maxlength="${max}"></textarea></label>`;
}
const fields=(group,defs)=>`<div class="fields">${defs.map(([id,label])=>editor(group,id,label)).join('')}</div>`;
const questions=(group,values)=>fields(group,values.map((label,i)=>[i,'Q'+(i+1)+'　'+label]));
const step=(i,body)=>`<details class="paper course-step" id="client-step-${i+1}">
  <summary><span>STEP 0${i+1}｜${clientSteps[i]}</span><span class="course-step-status"></span></summary>
  <div class="course-step-body">${heading('WORK',titles[i])}${body}
  <a class="button outline" href="${i===4?'#client-finish':'#client-step-'+(i+2)}">${i===4?'最終チェックへ':'次のSTEPへ'}</a></div></details>`;
function messageBox(id,label){
  const template=templates.find(item=>item.id===id);
  return `<div class="client-message" data-client-message="${id}">
    ${template.fields.length?`<div class="fields">${template.fields.map(([key,name])=>key==='url'?
      `<label class="field research-field">${name}<input type="url" data-client-group="inputs-${id}" data-client-field="url" maxlength="2500"></label>`:
      editor('inputs-'+id,key,name)).join('')}</div>`:''}
    ${button('client-generate-'+id,label||template.title+'メッセージを作成する')}
    ${editor('message',id,template.title+'の文章',7,15000)}
    <p data-client-message-status role="status"></p>
    ${button('client-copy-'+id,template.title+'をコピーする')}
  </div>`;
}

export function clientWorkLesson(){
  return `<div class="client-page">
    <section class="section">
      <p>初めての仕事では、何を聞けばよいか、修正をどう確認するか迷うこともあります。まず依頼の背景と、進行に必要な条件を整理しましょう。</p>
      <p>ヒアリングから制作中の連絡、納品、振り返りまでを練習します。まだ受注していない方も、架空の依頼を使って取り組めます。</p>
      <p id="client-progress" class="selection-count" role="status"></p>
      <fieldset class="paper client-mode"><legend>どちらの方法で取り組みますか？</legend>
        <label><input type="radio" name="client-mode" value="practice">A｜架空案件で練習する</label>
        <label><input type="radio" name="client-mode" value="real">B｜実際の案件で使う</label>
      </fieldset>
      <div id="client-practice-case" class="paper work-panel">
        <h3>BAKERY NOTE｜練習用の架空依頼</h3>
        <p>地域密着型のベーカリーです。RECIPE03と同じ架空店舗を使い、今回はクライアントとのやり取りを練習します。</p>
        <blockquote>「${seed}」</blockquote>
        <p><strong>分かっていること</strong>　新商品告知、Instagramフィード投稿3枚、ナチュラルで温かみのあるデザイン。</p>
        <p><strong>確認すること</strong>　ターゲット、掲載文、正式な商品名、発売日、商品写真、希望納期、予算、修正回数、納品形式、投稿作業の有無。</p>
      </div>
      <div id="client-real-case" class="paper work-panel" hidden>
        <h3>実際の案件情報</h3><p>契約内容と利用サービスのルールを優先してください。機密情報は入力せず、必要なら呼称や伏せ字を使いましょう。</p>
        <label class="field research-field">RECIPE05から案件を選ぶ<select id="client-import-select"></select></label>
        ${button('client-import','選んだ案件を取り込む')}<p id="client-import-status" role="status"></p>
        <p>取り込んだ応募状況と確認事項は、ヒアリングの参考に使えます。着手前に、契約内容と必要な手続きを確認してください。</p>
        ${fields('project',caseFields)}
        <a id="client-listing-link" class="button outline" rel="noopener noreferrer" target="_blank" hidden>募集ページを開く（別タブ）</a>
      </div>
    </section>
    ${step(0,`<p>同じInstagram投稿でも、目的が認知の拡大か、予約や問い合わせかによって必要な情報は変わります。想定と確認済みの事実を分けて書きましょう。</p>
      ${fields('hearing',hearingFields)}
      <fieldset class="paper client-mode"><legend>今回の依頼で、最初に確認したいことを3つ選んでください</legend>
        ${hearingFields.map(([key,label])=>`<label><input type="checkbox" data-client-question="${key}">${label}</label>`).join('')}
        <p id="client-question-count" class="selection-count" role="status"></p>
      </fieldset>
      ${messageBox('hearing','ヒアリングメッセージを作成する')}`)}
    ${step(1,`<p>制作物と作業範囲、納期、費用を早めにすり合わせましょう。「未確認」と「該当なし」を使い分け、確認済みの内容には具体的な条件を書きます。</p>
      <div class="client-term-grid">${terms.map(([key,label,important])=>`<section class="paper client-term">
       <label class="field research-field">${label}${important?'（重要）':''}<select data-client-term="${key}"><option value="">未確認</option><option value="known">内容を記録</option><option value="na">該当なし</option></select></label>
       <label class="field research-field"><span>${label}の具体的な条件・メモ</span><textarea data-client-term-value="${key}" rows="2" maxlength="2500"></textarea></label>
      </section>`).join('')}</div>
      <div class="paper work-panel"><h3>制作条件まとめ</h3><p><strong>未確認の重要項目</strong></p><ul id="client-unknown"></ul><dl class="research-summary" id="client-terms-summary"></dl>
      ${button('client-copy-terms-summary','制作条件をまとめてコピーする')}</div>
      <p>このワークは条件をすり合わせるためのメモです。契約書の代わりにはなりません。実案件では、合意した範囲・納期・追加費用・利用権を見直し、仮払いなどが必要なサービスでは公式の手続きを確認してください。</p>
      <p>重要項目を2件以上整理し、未確認の項目を確認したら、ページ下部の最終チェックを入れます。</p>
      ${messageBox('terms','制作条件の確認メッセージを作成する')}`)}
    ${step(2,`<p>目的や相手に確認してもらいたい箇所を添えると、やり取りが進めやすくなります。合意の範囲を超える依頼や納期変更は、条件をすり合わせてから進めましょう。</p>
      <label class="field research-field">連絡テンプレートの種類<select id="client-production-select">${templates.filter(item=>item.category==='制作中').map(({id,title})=>`<option value="${id}">${title}</option>`).join('')}</select></label>
      <div class="fields">${editor('common','client','クライアントの呼称（任意）')}${editor('common','title','連絡で使う案件名（任意）')}</div>
      <div id="client-production">${templates.filter(item=>item.category==='制作中').map(({id})=>messageBox(id)).join('')}</div>
      <h3>修正依頼への対応ワーク</h3>
      <p>練習用の修正依頼「全体的にいい感じなのですが、もう少し明るい印象にできますか？ あと、文字を少し大きくしてほしいです。」</p>
      ${questions('revision',revisions)}
      <details class="client-example"><summary>考え方と返信例を見る</summary>
      <p>配色と写真のどちらを明るくするか、どの文字のサイズを変えるかを聞きます。修正範囲や提出時期の確認も必要に応じて一緒に伝えます。</p>
      <p>ご確認ありがとうございます。「明るい印象」は配色を明るくする方向でしょうか。それとも、写真の明るさを調整するイメージでしょうか。文字は特に大きくしたい箇所があれば教えていただけますか。</p>
      <p>認識をそろえたうえで修正を進めます。どうぞよろしくお願いいたします。</p></details>`)}
    ${step(3,`<p>納品形式、ファイル名、確認してほしいことを整理し、受け取る側が迷わない状態にします。練習モードでは、何を確認するかを想定してチェックできます。</p>
      <p>「該当なし」には理由を書きます。実案件では重要項目を確認してください。</p>
      <p id="client-delivery-count" class="selection-count" role="status"></p>
      ${deliveryGroups.map(([title,items])=>`<h3>${title}</h3>${items.map(([label,important])=>{
        const i=deliveryChecks.findIndex(([name])=>name===label);
        return `<div class="client-delivery-row">
          <label class="field research-field">${label}${important?'（重要）':''}<select data-client-delivery="${i}"><option value="">未確認</option><option value="ok">確認済み</option><option value="na">該当なし</option></select></label>
          <label class="field research-field" data-client-reason="${i}" hidden>該当なしの理由<textarea data-client-delivery-reason="${i}" rows="2" maxlength="2500"></textarea></label>
        </div>`;
      }).join('')}`).join('')}
      ${messageBox('delivery','納品メッセージを作成する')}
      <p>送信前に、宛先・添付ファイル・閲覧権限・共有URLを確認してください。入力した文章は、この教材から送信されません。</p>`)}
    ${step(4,`<p>納期と対応範囲、連絡のタイミング、確認事項のまとめ方を見返しましょう。曖昧な修正の確認や、相手に合った改善提案は次の仕事にも活かせます。</p>
      ${questions('retro',retros)}
      <p>継続依頼の有無は、相手の状況や予算にもよります。継続制作は、対応できる範囲で相手が必要としている場合にだけ提案します。対応できる日程や業務を確認し、利用サービスの連絡ルールに沿って進めましょう。</p>
      <h3>納品後のお礼</h3>${messageBox('thanks','納品後のお礼メッセージを作成する')}
      <h3>継続依頼についての案内</h3>${messageBox('follow','継続依頼の提案メッセージを作成する')}`)}
    <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
      <p>クライアントとのやり取りで、私が特に大切だと思っているのが、最初のヒアリングです。</p>
      <p>例えば「おしゃれなInstagram投稿を作ってほしい」と言われたとき。「誰に見てもらいたいのか」「その投稿で何を実現したいのか」を確認すると、デザインの方向性を考えやすくなります。</p>
      <p>制作前にお互いの認識をそろえると、安心して進めやすくなります。相手の立場を考えながら、分からないことは具体的に確認していきましょう。</p>
    </div></aside>
    <section class="section" id="client-library"><div class="paper work-panel">
      ${heading('MESSAGES','実務で使えるメッセージ集')}
      <p>このモードで作成した文章を見返せます。送信する場合は、現在の合意内容と相手との関係に合わせて調整してください。</p>
      <label class="field research-field">用途で絞り込む<select id="client-category"><option value="">すべて</option>${[...new Set(templates.map(item=>item.category))].map(label=>`<option>${label}</option>`).join('')}</select></label>
      <div id="client-library-list">${templates.map(({id,title})=>`<details class="client-example" data-client-library="${id}"><summary>${title}</summary><p data-client-library-text class="client-text"></p><p data-client-library-warning class="muted" role="status"></p>${button('client-library-copy-'+id,'このメッセージをコピーする')}</details>`).join('')}</div>
      ${button('client-copy-all','メッセージをまとめてコピーする')}
    </div></section>
    <section class="section"><div class="paper work-panel">
      ${heading('REVIEW','ChatGPTで文章を見直す')}
      <p>外部AIに渡せる情報だけを使います。氏名・連絡先・機密情報が残っていないか、コピー前にプレビューで確認・編集しましょう。</p>
      <label class="field research-field">添削するメッセージ<select id="client-ai-message">${templates.map(({id,title})=>`<option value="${id}">${title}</option>`).join('')}</select></label>
      ${editor('ai','situation','メッセージを送る状況')}
      ${button('client-prepare-ai','添削プロンプトの下書きを作る')}
      ${editor('ai','preview','添削プロンプトのプレビュー',10,22000)}
      <label class="client-option"><input type="checkbox" id="client-ai-approved">外部に共有してよい内容か確認した</label>
      <div class="button-row">${button('client-copy-ai','添削プロンプトをコピーする')}<a class="button outline" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPTを開く（別タブ）</a></div>
    </div></section>
    <section class="section" id="client-finish"><div class="paper work-panel">
      ${heading('CHECKLIST','学習の振り返り')}${completionChecklist(clientChecks,[1,4],'client-completion')}
      <p>制作条件と振り返りの項目は、必要な欄を埋めたうえでご自身で確認します。練習だけでも学習完了にできます。</p>
      <ul id="client-incomplete"></ul><p class="celebration" id="client-completed" hidden>RECIPE06の学習が完了しました。作成した記録は、次のやり取りで見返せます。</p>
      ${button('client-copy-record','クライアント対応の記録をコピーする')}
      <p>入力は現在のブラウザに保存し、端末間では自動同期しません。重要な記録はコピーして別途保存できます。</p>
    </div></section>
    <section class="paper work-panel" id="client-copy-feedback" hidden><p id="client-copy-status" role="status"></p>
      <label class="field" id="client-copy-manual" hidden>手動でコピーするテキスト<textarea id="client-copy-fallback" readonly rows="5"></textarea></label>
    </section>
  </div>`;
}

const append=(parent,tag,text)=>{
  const node=document.createElement(tag);
  node.textContent=text;
  parent.append(node);
  return node;
};

export function connectClientWork(state,sales,save){
  const root=document.querySelector('.client-page');
  const all=selector=>[...root.querySelectorAll(selector)];
  const modeControls=all('[name="client-mode"]');
  const fields=all('[data-client-group]');
  const questions=all('[data-client-question]');
  const termControls=all('[data-client-term]');
  const termValues=all('[data-client-term-value]');
  const deliveryControls=all('[data-client-delivery]');
  const deliveryReasons=all('[data-client-delivery-reason]');
  const checklist=all('#client-finish [data-completion]');
  const library=all('[data-client-library]');
  const approved=byId('client-ai-approved');
  const copyAi=byId('client-copy-ai');
  const importer=byId('client-import-select');
  const projectSources=sales.records.filter(record=>record.title.trim());
  const projectLink=byId('client-listing-link');
  const work=()=>state[state.mode];
  const input=(group,key)=>fields.find(field=>field.dataset.clientGroup===group&&field.dataset.clientField===key);

  if(sales.listing.title.trim())importer.append(new Option('応募準備中の案件｜'+sales.listing.title,'listing'));
  for(const record of projectSources)importer.append(new Option(record.title+' ｜ '+record.status,record.id));
  importer.prepend(new Option(importer.options.length?'案件を選ぶ':'取り込める案件はありません',''));
  importer.value='';

  function getValue(group,key){
    const current=work();
    if(group==='message')return current.messages[key].text;
    if(group.startsWith('inputs-'))return current.messages[group.slice(7)].inputs[key];
    return current[group][key];
  }
  function setValue(group,key,value){
    const current=work();
    if(group==='message')current.messages[key].text=value;
    else if(group.startsWith('inputs-'))current.messages[group.slice(7)].inputs[key]=value;
    else current[group][key]=value;
  }
  function refreshField(input){
    input.value=getValue(input.dataset.clientGroup,input.dataset.clientField);
    if(input.type==='url'){
      const value=input.value.trim();
      input.setCustomValidity(value&&!safeListingUrl(value)?'https:// または http:// で始まる共有URLを入力してください。':'');
    }
  }
  function refresh(){
    const current=work();
    const checks=workChecks(current,state.mode);
    renderCompletion(checklist,checks);
    const precheck=workChecks({...current,conditionsReviewed:true,followReviewed:true},state.mode);
    for(const i of [1,4])checklist[i].disabled=!precheck[i];
    byId('client-progress').textContent=checks.filter(Boolean).length+' / 5 完了';
    byId('client-completed').hidden=!checks.every(Boolean);
    const missing=byId('client-incomplete');
    missing.replaceChildren();
    const started=[
      current.selected.length>0||Object.values(current.hearing).some(value=>value.trim()),
      Object.values(current.terms).some(({status,value})=>status||value.trim()),
      current.revision.some(value=>value.trim())||templates.some(({id,category})=>category==='制作中'&&current.messages[id].text.trim()),
      current.delivery.some(({status,reason})=>status||reason.trim())||!!current.messages.delivery.text.trim(),
      current.retro.some(value=>value.trim())||!!current.messages.thanks.text.trim()||!!current.messages.follow.text.trim(),
    ];
    for(const [i,ok] of checks.entries()){
      byId('client-step-'+(i+1)).querySelector('.course-step-status').textContent=ok?'完了':started[i]?'進行中':'未着手';
      if(!ok)append(append(missing,'li',''),'a',clientSteps[i]).href='#client-step-'+(i+1);
    }
    byId('client-question-count').textContent=current.selected.length+' / 3 選択中';
    questions.forEach(input=>{
      input.checked=current.selected.includes(input.dataset.clientQuestion);
      input.disabled=!input.checked&&current.selected.length===3;
    });
    const unknown=unknownTerms(current);
    const unknownList=byId('client-unknown'),summary=byId('client-terms-summary');
    unknownList.replaceChildren();summary.replaceChildren();
    for(const label of unknown.length?unknown:['すべて記録済みです。'])append(unknownList,'li',label);
    for(const line of termsText(current).split('\n')){
      const split=line.indexOf('：');
      append(summary,'dt',line.slice(0,split));
      append(summary,'dd',line.slice(split+1));
    }
    byId('client-delivery-count').textContent=current.delivery.filter((item,i)=>deliveryReady(item,i,state.mode)).length+
      ' / '+deliveryChecks.length+' 確認済み（理由のある該当なしを含む）';
    for(const [i,control] of deliveryControls.entries()){
      control.value=current.delivery[i].status;
      control.options[2].disabled=state.mode==='real'&&deliveryChecks[i][1]===true;
      root.querySelector('[data-client-reason="'+i+'"]').hidden=current.delivery[i].status!=='na';
    }
    const url=safeListingUrl(current.project.url);
    projectLink.hidden=!url;
    if(url)projectLink.href=url;else projectLink.removeAttribute('href');
    byId('client-import').disabled=!importer.value;
    const category=byId('client-category').value;
    library.forEach(card=>{
      const template=templates.find(item=>item.id===card.dataset.clientLibrary);
      const text=current.messages[template.id].text;
      card.hidden=Boolean(category)&&category!==template.category;
      card.querySelector('[data-client-library-text]').textContent=text||'まだ文章がありません。各STEPで作成できます。';
      card.querySelector('[data-client-library-warning]').textContent=hasPlaceholder(text)?'未入力の箇所があります。実際に送る前に差し替えてください。':'';
      byId('client-library-copy-'+template.id).disabled=!text.trim();
    });
    for(const template of templates){
      const status=root.querySelector('[data-client-message="'+template.id+'"] [data-client-message-status]');
      if(template.id==='delivery'&&current.messages.delivery.inputs.url&&!safeListingUrl(current.messages.delivery.inputs.url)){
        status.textContent='共有URLは https:// または http:// で始まるリンクを入力してください。';
      }else{
        status.textContent=hasPlaceholder(current.messages[template.id].text)?'未入力の箇所があります。送信前に差し替えてください。':'';
      }
    }
    copyAi.disabled=!approved.checked||!current.ai.preview.trim();
  }
  const persist=()=>{save(state);refresh();};

  function showMode(){
    byId('client-practice-case').hidden=state.mode!=='practice';
    byId('client-real-case').hidden=state.mode!=='real';
    byId('client-copy-feedback').hidden=true;
    byId('client-import-status').textContent='';
    approved.checked=false;
    modeControls.forEach(control=>{control.checked=control.value===state.mode;});
    fields.forEach(refreshField);
    termControls.forEach(control=>{control.value=work().terms[control.dataset.clientTerm].status;});
    termValues.forEach(control=>{control.value=work().terms[control.dataset.clientTermValue].value;});
    deliveryReasons.forEach((control,i)=>{control.value=work().delivery[i].reason;});
    refresh();
  }

  for(const control of modeControls){
    control.addEventListener('change',()=>{
      if(!control.checked||!clientModes.includes(control.value))return;
      state.mode=control.value;
      save(state);showMode();
    });
  }
  importer.addEventListener('change',refresh);
  byId('client-import').addEventListener('click',()=>{
    if(state.mode!=='real'||!importer.value)return;
    const useListing=importer.value==='listing';
    const source=projectSources.find(record=>record.id===importer.value);
    if(!useListing&&!source)return;
    if(Object.values(work().project).some(value=>value.trim())&&!window.confirm('実案件の基本情報を選んだ案件で置き換えますか？ ヒアリングやメッセージの記録はそのまま残ります。'))return;
    work().project=importSalesWork(source,sales,useListing);
    fields.filter(field=>field.dataset.clientGroup==='project').forEach(refreshField);
    byId('client-import-status').textContent='RECIPE05の情報を実案件モードにコピーしました。依頼内容を確認し、必要に応じて編集してください。';
    persist();
  });
  for(const field of fields){
    field.addEventListener('input',()=>{
      const {clientGroup,clientField}=field.dataset;
      setValue(clientGroup,clientField,field.value);
      if(clientGroup==='message'||clientGroup==='ai')approved.checked=false;
      if(field.type==='url')refreshField(field);
      persist();
    });
  }
  for(const control of questions){
    control.addEventListener('change',()=>{
      const current=work(),key=control.dataset.clientQuestion;
      if(control.checked&&current.selected.length<3)current.selected.push(key);
      else if(!control.checked)current.selected=current.selected.filter(value=>value!==key);
      persist();
    });
  }
  for(const control of termControls){
    control.addEventListener('change',()=>{work().terms[control.dataset.clientTerm].status=control.value;work().conditionsReviewed=false;persist();});
  }
  for(const control of termValues){
    control.addEventListener('input',()=>{
      const term=work().terms[control.dataset.clientTermValue];
      term.value=control.value;
      work().conditionsReviewed=false;persist();
    });
  }
  deliveryControls.forEach((control,i)=>control.addEventListener('change',()=>{work().delivery[i].status=control.value;persist();}));
  deliveryReasons.forEach((control,i)=>control.addEventListener('input',()=>{work().delivery[i].reason=control.value;persist();}));
  checklist[1].addEventListener('change',()=>{work().conditionsReviewed=checklist[1].checked;persist();});
  checklist[4].addEventListener('change',()=>{work().followReviewed=checklist[4].checked;persist();});
  const production=byId('client-production-select');
  const showProduction=()=>all('#client-production [data-client-message]').forEach(node=>{node.hidden=node.dataset.clientMessage!==production.value;});
  production.addEventListener('change',showProduction);
  byId('client-category').addEventListener('change',refresh);

  function copy(id,getText){
    const button=byId(id);
    button.addEventListener('click',async()=>{
      const feedback=byId('client-copy-feedback'),manual=byId('client-copy-manual'),area=byId('client-copy-fallback');
      const status=byId('client-copy-status'),value=getText();
      (button.closest('.button-row')??button).after(feedback);
      feedback.hidden=false;manual.hidden=true;
      if(!value.trim()){status.textContent='コピーする文章を作成してください。';return;}
      const reminder=hasPlaceholder(value)?' 未入力の箇所は実送信前に差し替えてください。':'';
      try{await navigator.clipboard.writeText(value);status.textContent='コピーしました'+reminder;}
      catch{status.textContent='表示されたテキストを手動でコピーできます。'+reminder;manual.hidden=false;area.value=value;area.focus();area.select();}
    });
  }
  for(const {id} of templates){
    byId('client-generate-'+id).addEventListener('click',()=>{
      const current=work(),draft=current.messages[id];
      if(id==='delivery'){
        const url=input('inputs-delivery','url');
        if(!url.reportValidity())return;
      }
      const known=key=>current.terms[key].status==='known'?current.terms[key].value:'';
      const defaults={
        client:current.common.client||current.project.client,title:current.common.title||current.project.title,
        purpose:current.hearing.purpose,date:id==='start'?known('first'):'',oldDate:known('deadline'),items:known('deliverable'),format:known('format'),
      };
      if(id==='delivery')defaults.method=known('method');
      const next=buildMessage(current,id,defaults);
      if(draft.text.trim()&&next!==draft.text&&!window.confirm('編集済みのメッセージを、入力から作った下書きに置き換えますか？'))return;
      draft.text=next;
      input('message',id).value=next;
      approved.checked=false;persist();
    });
    copy('client-copy-'+id,()=>work().messages[id].text);
    copy('client-library-copy-'+id,()=>work().messages[id].text);
  }
  copy('client-copy-all',()=>messagesText(work()));
  copy('client-copy-terms-summary',()=>termsText(work()));
  copy('client-copy-record',()=>clientWorkText(work(),state.mode));
  copy('client-copy-ai',()=>approved.checked?work().ai.preview:'');
  approved.addEventListener('change',refresh);
  byId('client-ai-message').addEventListener('change',()=>{approved.checked=false;refresh();});
  byId('client-prepare-ai').addEventListener('click',()=>{
    const current=work(),id=byId('client-ai-message').value;
    const next=clientReviewPrompt(current,id);
    if(current.ai.preview.trim()&&current.ai.preview!==next&&!window.confirm('添削プロンプトを新しい下書きに置き換えますか？'))return;
    input('ai','preview').value=current.ai.preview=next;
    approved.checked=false;persist();
  });
  showProduction();
  showMode();
  if(!location.hash){
    const next=workChecks(work(),state.mode).findIndex(done=>!done);
    if(next>=0)byId('client-step-'+(next+1)).open=true;
  }
}
