import {appealDraft,appealLimit,crowdProfileFields,crowdProfilePrompt,selfPrDraft,setupLabels} from './crowd-profile.mjs';
import {chosenStrengths} from './portfolio.mjs';
import {redactSalesText} from './sales.mjs';

const byId=id=>document.getElementById(id);
const button=(id,label)=>`<button type="button" class="button outline" id="${id}">${label}</button>`;
const editor=(key,label,rows=2,max=2500)=>`<label class="field research-field"><span>${label}</span><textarea id="crowd-${key}" rows="${rows}" maxlength="${max}"></textarea></label>`;
const field=key=>{
  const row=crowdProfileFields.find(([id])=>id===key);
  return editor(...row);
};
const settingNotes=[
  ['プロフィール画像','公開してよい写真や、利用許諾のある画像を選びます。'],
  ['表示名','仕事用として公開してよい名前を確認します。'],
  ['職種・受注可能な仕事','受けたい仕事と、実際に対応できる内容を揃えます。'],
  ['自己PR・自己紹介文','対応できる業務と制作の工夫を具体的に書きます。'],
  ['スキル・使用できるツール','使ったことがあり、対応できるツールや作業を記載します。'],
  ['ポートフォリオ・経歴','作品を紹介し、自主制作や架空の依頼である場合は区分を明記します。'],
  ['稼働可能な時間・対応条件','受託に使える時間や連絡できる時間帯を確認します。'],
  ['公開情報とプロフィールの見え方','公開用の連絡先や共有設定を見直し、発注者から見える表示を確認します。'],
];

export function crowdProfileLesson(){
  return `<div class="crowd-profile">
    <p>案件に応募する前に、クラウドワークスのプロフィールを整えておきましょう。クラウドワークスでは、発注者が対応可能な仕事や経歴をプロフィールで確認できます。</p>
    <p>RECIPE04の下書きと作品を使い、募集サイトの項目に合わせて情報を整えます。</p>
    <div class="button-row"><a class="button outline" href="https://crowdworks.jp/" target="_blank" rel="noopener noreferrer">クラウドワークスを開く</a>
    <a class="button outline" href="https://crowdworks.jp/profile/edit" target="_blank" rel="noopener noreferrer">プロフィール編集ページを開く</a></div>
    <p>ログイン後、編集ページを開けない場合は、クラウドワークス内のプロフィール編集メニューから操作してください。項目名や入力形式は、実際の画面に合わせましょう。</p>
    <p>アカウント登録・ログイン・設定はクラウドワークスでご自身で行います。パスワードなどは、この教材の入力欄に記入しないでください。</p>
    <details class="sales-example"><summary>プロフィール設定で見る8項目</summary><dl class="research-summary">
    ${settingNotes.map(([label,note])=>`<dt>${label}</dt><dd>${note}</dd>`).join('')}</dl></details>

    <h3>RECIPE04で準備した情報</h3>
    <p id="crowd-source-empty" class="muted" hidden>保存済みの情報がない場合も、下のフォームに手入力できます。</p>
    <dl class="research-summary" id="crowd-source"></dl>
    ${button('crowd-import-fields','対応業務・スキル・経験などを空欄に取り込む')}
    <p id="crowd-import-status" role="status"></p>

    <h3>ひとことアピールを作る</h3>
    <div class="fields">${['work','services','strength'].map(field).join('')}</div>
    <p class="muted">例「Canvaを使用したInstagram投稿画像の制作に対応します」</p>
    ${button('crowd-generate-appeal','入力内容からひとことアピールを作る')}
    ${editor('appeal','ひとことアピール',2,appealLimit)}<p id="crowd-appeal-count" class="muted"></p>
    ${button('crowd-copy-appeal','ひとことアピールをコピーする')}

    <h3>自己PRを整える</h3>
    <div class="fields">${['skills','experience','portfolio','availability','values'].map(field).join('')}</div>
    <p>受注したい仕事とプロフィールの内容を揃え、対応できる作業・ツール・時間を具体的に書きましょう。「未経験」を繰り返すより、作品や工夫を示すと発注者が判断しやすくなります。実務経験がない場合は、作品の制作区分を正しく記載します。</p>
    <div class="button-row">${button('crowd-import-pr','RECIPE04のプロフィールを自己PRに取り込む')}${button('crowd-generate-pr','入力内容から自己PRの下書きを作る')}</div>
    ${editor('pr','クラウドワークス用の自己PR',10,12000)}<p id="crowd-pr-count" class="muted"></p>
    ${button('crowd-copy-pr','自己PRをコピーする')}

    <h3>ChatGPTで自己PRを見直す</h3>
    <p>プレビューに個人情報や非公開の案件情報がある場合は、コピー前に取り除きましょう。利用したい場合は、確認したテキストをご自身でChatGPTへ貼り付けます。</p>
    ${button('crowd-generate-prompt','添削プロンプトの下書きを作成する')}
    ${editor('prompt','プロフィール添削プロンプトのプレビュー',10,24000)}
    <label class="sales-checkbox"><input type="checkbox" id="crowd-prompt-approved">外部に共有してよい内容か確認した</label>
    ${button('crowd-copy-prompt','クラウドワークスプロフィール添削プロンプトをコピーする')}

    <h3>クラウドワークスで設定した内容を記録する</h3>
    <p>クラウドワークスで操作を終えた項目をチェックできます。画面に該当する項目がないときは「該当なし」を選べます。</p>
    <p>教材では、自己PR・対応可能な業務・スキルを入力するとSTEP01が完了します。以下の設定記録は任意です。</p>
    <p id="crowd-setup-count" class="selection-count" role="status"></p>
    <div id="crowd-setup">${setupLabels.map((label,i)=>`<div class="sales-review-row">
      <label class="sales-checkbox"><input type="checkbox" data-crowd-setup="${i}"><span>${label} <small data-crowd-status="${i}"></small></span></label>
      ${i===0?'':`<label class="sales-checkbox sales-na"><input type="checkbox" data-crowd-na="${i}" aria-label="該当なし：${label}">該当なし</label>`}
    </div>`).join('')}</div>
  </div>`;
}

export function connectCrowdProfile(state,portfolio,persist,connectCopy){
  const root=document.querySelector('.crowd-profile');
  const {profile,short,long,works}=portfolio;
  const strengths=[...new Set([profile.strength,...chosenStrengths(portfolio)].filter(value=>value.trim()))].join('、');
  const workText=works.filter(work=>work.name.trim()).map(work=>[work.name,work.type].filter(Boolean).join(' ｜ ')).join('\n');
  const sourceEntries=[
    ['表示名',profile.name],['肩書き',profile.title],['対応可能な業務',profile.services],['使用できるツール',profile.tools],
    ['経歴・経験',profile.experience],['強み',strengths],['短いプロフィール',short],['詳しいプロフィール',long],
    ['ポートフォリオURL',portfolio.url],
  ].filter(([,value])=>value.trim());
  byId('crowd-source-empty').hidden=Boolean(sourceEntries.length);
  const source=byId('crowd-source');
  for(const [i,[label,value]] of sourceEntries.entries()){
    const dt=document.createElement('dt'),dd=document.createElement('dd'),text=document.createElement('p'),copy=document.createElement('button');
    dt.textContent=label;text.textContent=value;
    copy.id='crowd-source-copy-'+i;copy.type='button';copy.className='button outline small';copy.textContent=label+'をコピー';
    dd.append(text,copy);source.append(dt,dd);
    connectCopy(copy.id,()=>value);
  }
  const controls=Object.fromEntries([...crowdProfileFields.map(([key])=>key),'appeal','pr','prompt'].map(key=>[key,byId('crowd-'+key)]));
  const approved=byId('crowd-prompt-approved');
  const copyPrompt=byId('crowd-copy-prompt');
  const setup=[...root.querySelectorAll('[data-crowd-setup]')];
  const notApplicable=[...root.querySelectorAll('[data-crowd-na]')];
  function refresh(){
    byId('crowd-appeal-count').textContent=[...state.appeal].length+' / '+appealLimit+' 文字';
    byId('crowd-pr-count').textContent=[...state.pr].length+'字';
    byId('crowd-setup-count').textContent=state.setup.filter(Boolean).length+' / '+setupLabels.length+' 確認済み（該当なしを含む）';
    copyPrompt.disabled=!state.prompt.trim()||!approved.checked;
    setup.forEach((input,index)=>{
      input.checked=state.setup[index]==='ok';
      root.querySelector('[data-crowd-status="'+index+'"]').textContent=state.setup[index]==='ok'?'確認済み':state.setup[index]==='na'?'該当なし':'未確認';
    });
    notApplicable.forEach(input=>{input.checked=state.setup[Number(input.dataset.crowdNa)]==='na';});
  }
  function update(){refresh();persist();}
  function replace(key,value){
    if(!value||state[key]===value)return;
    if(state[key].trim()&&!window.confirm('編集済みの文章を置き換えますか？'))return;
    controls[key].value=state[key]=value;
    if(['prompt','pr'].includes(key))approved.checked=false;
    update();
  }
  for(const [key,input] of Object.entries(controls)){
    input.value=state[key];
    input.addEventListener('input',()=>{
      state[key]=input.value;
      if(['prompt','pr','work','services','portfolio'].includes(key))approved.checked=false;
      update();
    });
  }
  const values={work:profile.next,services:profile.services,skills:profile.tools,strength:strengths,
    experience:profile.experience,portfolio:[workText,portfolio.url].filter(Boolean).join('\n'),availability:profile.availability,values:profile.values};
  byId('crowd-import-fields').disabled=!Object.values(values).some(value=>value.trim());
  byId('crowd-import-fields').addEventListener('click',()=>{
    let count=0;
    for(const [key,value] of Object.entries(values)){
      if(!state[key].trim()&&value.trim()){controls[key].value=state[key]=value;count++;}
    }
    approved.checked=false;
    byId('crowd-import-status').textContent=count?'空欄に'+count+'項目を取り込みました。':'取り込める空欄はありません。';
    update();
  });
  byId('crowd-import-pr').disabled=!(long.trim()||short.trim());
  byId('crowd-import-pr').addEventListener('click',()=>replace('pr',long.trim()||short.trim()));
  byId('crowd-generate-appeal').addEventListener('click',()=>{
    const draft=appealDraft(state);
    if(!draft){byId('crowd-appeal-count').textContent='対応できる業務や強みを35文字以内にまとめて入力してください。';return;}
    replace('appeal',draft);
  });
  byId('crowd-generate-pr').addEventListener('click',()=>{
    const draft=selfPrDraft(state);
    if(!draft){byId('crowd-pr-count').textContent='自己PRに使う情報を入力してください。';return;}
    replace('pr',draft);
  });
  byId('crowd-generate-prompt').addEventListener('click',()=>{
    const redact=value=>redactSalesText(value,[profile.name].filter(Boolean));
    replace('prompt',crowdProfilePrompt({work:redact(state.work||state.services),pr:redact(state.pr),portfolio:redact(state.portfolio)}));
  });
  approved.addEventListener('change',refresh);
  for(const input of [...setup,...notApplicable]){
    const index=Number(input.dataset.crowdSetup??input.dataset.crowdNa);
    input.addEventListener('change',()=>{
      state.setup[index]=input.checked?(input.dataset.crowdNa===undefined?'ok':'na'):'';
      update();
    });
  }
  connectCopy('crowd-copy-appeal',()=>state.appeal);
  connectCopy('crowd-copy-pr',()=>state.pr);
  connectCopy('crowd-copy-prompt',()=>approved.checked?state.prompt:'');
  refresh();
}
