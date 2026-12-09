import {calendarAssistIntro,calendarAssistOutput,calendarAssistReview,connectCalendarAssist} from './calendar-assist.mjs';
import {completionChecklist,heading,renderCompletion} from './components.mjs';
import {days,validDate} from './schedule.mjs';
import {localToday,weekday} from './action-plan.mjs';
import {buildCalendar,calendarAvailability,calendarFiles,calendarIcs,calendarModes,splitMinute,validZone} from './calendar-export.mjs';

const labels=['週間スケジュールを登録する','30日アクションプランを登録する','両方を登録する'];
const checks=['.icsファイルをダウンロードした','Googleカレンダーにインポートした','日付と時間が正しく反映されていることを確認した'];
const byId=id=>document.getElementById(id);
const button=(id,label)=>`<button id="${id}" type="button" class="button outline">${label}</button>`;
const dateField=(id,label,type='date')=>`<label class="field research-field">${label}<input id="${id}" type="${type}"></label>`;
const zoneOptions=['Asia/Tokyo','Asia/Makassar','Australia/Perth','UTC',...(Intl.supportedValuesOf?.('timeZone')??[])];
const dayLabel=date=>validDate(date)?date+'（'+days[weekday(date)][0]+'）':'日付未設定';

export function calendarLesson(){
  return `<section class="section calendar-export" id="calendar-export"><div class="paper work-panel">
    ${heading('CALENDAR','ChatGPTでGoogleカレンダーに予定を登録しよう')}
    <div id="calendar-assist-intro">${calendarAssistIntro()}</div>
    <div class="calendar-details">
      <h3>方法A｜ChatGPTを使って登録</h3>
      <p><strong>おすすめ</strong>　予定と指示文をコピーして、ChatGPTに貼り付けます。スマートフォンからも利用できます。</p>
      <button id="calendar-method-assist" class="button primary" type="button" aria-pressed="true" aria-controls="calendar-workflow">ChatGPTで登録する</button>
    </div>
    <details class="calendar-details" id="calendar-ics-method">
      <summary>方法B｜カレンダーファイルで登録</summary>
      <p>.icsファイルをダウンロードし、主にPC版のGoogleカレンダーで読み込む方法です。</p>
      <button id="calendar-method-ics" class="button outline" type="button" aria-pressed="false" aria-controls="calendar-workflow">.icsファイルで登録する</button>
    </details>
    <div id="calendar-workflow">
    <h3 id="calendar-current-method" tabindex="-1">ChatGPTに渡す予定を選ぶ</h3>
    <fieldset class="paper calendar-options"><legend>書き出す予定</legend>${calendarModes.map((mode,i)=>`<label><input name="calendar-mode" type="radio" value="${mode}">${labels[i]}</label>`).join('')}</fieldset>
    <p id="calendar-availability" class="muted" role="status"></p>
    <div id="calendar-weekly-settings" hidden>
      <h3>週間スケジュールの設定</h3>
      <div class="fields">${dateField('calendar-start','登録開始日')}
        <label class="field research-field">登録期間<select id="calendar-period"><option value="28">今後4週間</option><option value="30">今後30日間</option><option value="custom">日付を指定</option></select></label>
        <div id="calendar-end-wrap" hidden>${dateField('calendar-end','登録終了日（最長366日、終了日を含む）')}</div>
      </div>
    </div>
    <div id="calendar-plan-settings" hidden>
      <h3>30日プランの開始時刻</h3>
      <label class="field research-field">時刻の決め方<select id="calendar-timing"><option value="weekly">週間スケジュールの時間帯を使う</option><option value="manual">開始時刻を自分で設定する</option></select></label>
      <p>週間予定を使うと、同じ日の作業枠にタスクを順に配置します。枠に収まらないタスクはプレビューで確認できます。</p>
      <label id="calendar-assist-weekly-choice" class="calendar-check" hidden><input id="calendar-assist-use-weekly" type="checkbox">週間予定の開始時刻と作業枠を使って、同じ日のタスクを順に配置する</label>
      <p id="calendar-assist-timing-note">開始時刻を指定するか、週間の作業枠を使うことを選んでください。指定のない予定は編集欄で日時を入力できます。</p>
      <div id="calendar-manual" hidden>
        <p>指定した開始時刻から、その日のタスクを一覧の順に、各タスクの所要時間で配置します。</p>
        ${dateField('calendar-common','全日共通の開始時刻','time')}
        <details class="calendar-details"><summary>曜日ごとに開始時刻を指定する</summary><div class="fields">${days.map((label,i)=>dateField('calendar-weekday-'+i,label,'time')).join('')}</div></details>
      </div>
      <details class="calendar-details"><summary>日付ごとに開始時刻を指定する</summary>
        <p>日付の指定は、週間予定・曜日別・全日共通の設定より優先されます。</p><div class="fields" id="calendar-dates"></div>
      </details>
    </div>
    <div class="fields">
      <label class="field research-field">タイムゾーン（日本は Asia/Tokyo）<input id="calendar-zone" type="text" list="calendar-zones" autocomplete="off" spellcheck="false" required>
        <datalist id="calendar-zones">${[...new Set(zoneOptions)].map(zone=>`<option value="${zone}"></option>`).join('')}</datalist></label>
      <label class="field research-field">予定タイトルの接頭辞（任意）<input id="calendar-prefix" type="text" maxlength="120" placeholder="例　Canva副業"></label>
    </div>
    <label class="calendar-check"><input id="calendar-memo" type="checkbox">予定の説明にメモを含める</label>
    ${button('calendar-preview','登録する予定を確認')}
    <p id="calendar-status" role="status" class="muted"></p>
    <div id="calendar-results" hidden>
      <h3>書き出しプレビュー</h3>
      <p>両方を選んだ場合、重なる部分は30日プランを優先し、週間予定は空いている部分だけ残します。警告のある予定は出力されません。</p>
      <p id="calendar-count" class="selection-count" role="status"></p><ul id="calendar-notices"></ul>
      <label class="field research-field">表示する日付<select id="calendar-filter"></select></label>
      <div id="calendar-events"></div>
      <label class="calendar-check"><input id="calendar-confirm" type="checkbox">書き出す予定と、対象外になる予定を確認した</label>
      ${calendarAssistOutput()}
      <div id="calendar-file-controls" hidden>
      <div class="button-row">
        <form id="calendar-attachment" method="post" action="./__calendar-download" accept-charset="UTF-8" hidden>
          <input type="hidden" name="filename"><input type="hidden" name="calendar">
          <button class="button primary" type="submit">.icsファイルをダウンロード</button>
        </form>
        <a id="calendar-download" class="button primary" role="link" aria-disabled="true">.icsファイルをダウンロード</a>
        <button id="calendar-share" class="button outline" type="button" hidden>ファイルを共有・保存</button>
        <a id="calendar-open-file" class="button outline" target="_blank" rel="noopener noreferrer" hidden>.icsファイルを別タブで開く</a>
      </div>
      <p id="calendar-file-status" role="status" class="muted"></p>
      <p id="calendar-share-note" class="muted" hidden></p>
      </div>
    </div>
    <div id="calendar-editor" hidden>
      <h4 id="calendar-editor-title">予定の編集</h4>
      <div class="fields">${dateField('calendar-edit-date','開始日')}${dateField('calendar-edit-start','開始時刻','time')}
        ${dateField('calendar-edit-endDate','終了日')}${dateField('calendar-edit-end','終了時刻','time')}
        <label class="field research-field">予定タイトル<input type="text" id="calendar-edit-title" maxlength="2500"></label>
        <label class="field research-field">メモ<textarea id="calendar-edit-memo" rows="3" maxlength="2500"></textarea></label></div>
      <div class="button-row">${button('calendar-apply-edit','編集を反映する')}${button('calendar-cancel-edit','編集を閉じる')}</div>
    </div>
    </div>
    ${calendarAssistReview()}
    <div id="calendar-ics-guide" hidden>
    <h3>Googleカレンダーへの読み込み方</h3>
    <p>iPhoneでは、Safariのダウンロード一覧や「ファイル」アプリで確認できます。アプリ内ブラウザで保存できないときは、同じURLをSafariで開いてください。共有シートを開いた場合は「ファイルに保存」が表示されていれば選べます。</p>
    <p>Androidでは、Chromeのダウンロード一覧や「ファイル」アプリで確認できます。</p>
    <p>スマートフォンで保存した場合は、ファイルをパソコンに移し、PC版のGoogleカレンダーで読み込みます。</p>
    <ol><li>設定を開き、「インポート / エクスポート」を選びます。</li><li>ダウンロードした .ics ファイルと追加先のカレンダーを選びます。</li><li>「インポート」を押し、日付と時刻を確認します。</li></ol>
    <p>初回は「Canva副業スケジュール」などの専用カレンダーがあると管理しやすくなります。ファイルで読み込んだ予定は自動更新されません。同じファイルを再読み込みすると予定が重複することがあります。</p>
    <div class="button-row"><a class="button outline" href="https://calendar.google.com/" target="_blank" rel="noopener noreferrer">Googleカレンダーを開く</a>
    <a href="https://support.google.com/calendar/answer/37118?hl=ja" target="_blank" rel="noopener noreferrer">Google公式ヘルプ</a></div>
    <h3>取り込み後の確認（任意）</h3>
    ${completionChecklist(checks,3,'calendar-check')}
    <p class="muted">チェックは自分で記録できます。RECIPE02の学習完了条件には含まれません。</p>
    </div>
  </div></section>`;
}

function append(parent,tag,text){
  const element=document.createElement(tag);
  element.textContent=text;
  parent.append(element);
  return element;
}

export function connectCalendar(state,schedule,action,save){
  const root=byId('calendar-export');
  const radios=[...root.querySelectorAll('[name="calendar-mode"]')];
  const checkboxes=[...root.querySelectorAll('#calendar-ics-guide [data-completion]')];
  const status=byId('calendar-status'),results=byId('calendar-results'),filter=byId('calendar-filter');
  const preview=byId('calendar-preview'),confirm=byId('calendar-confirm'),download=byId('calendar-download');
  const editor=byId('calendar-editor');
  const editFields=['date','start','endDate','end','title','memo'];
  const settings=['start','period','end','zone','prefix','memo','timing','common'];
  const share=byId('calendar-share'),openFile=byId('calendar-open-file');
  const fileStatus=byId('calendar-file-status'),shareNote=byId('calendar-share-note');
  const attachment=byId('calendar-attachment');
  const updateAssist=connectCalendarAssist();
  const weeklyChoice=byId('calendar-assist-use-weekly');
  let method='assist',prepared=null,editing=null,fileAccess=null,attachmentAvailable=false;

  for(const option of ['assist','ics']){
    byId('calendar-method-'+option).addEventListener('click',()=>{
      if(method!==option){
        method=option;
        for(const value of ['assist','ics']){
          const button=byId('calendar-method-'+value);
          button.setAttribute('aria-pressed',String(value===method));
          button.classList.toggle('primary',value===method);
          button.classList.toggle('outline',value!==method);
        }
        for(const id of ['assist-intro','assist-output','assist-review'])byId('calendar-'+id).hidden=method!=='assist';
        for(const id of ['file-controls','ics-guide'])byId('calendar-'+id).hidden=method!=='ics';
        invalidate();
        refreshSettings();
      }
      const heading=byId('calendar-current-method');
      heading.textContent=method==='assist'?'ChatGPTに渡す予定を選ぶ':'.icsに書き出す予定を選ぶ';
      heading.focus();
    });
  }
  weeklyChoice.addEventListener('change',invalidate);

  function updateAttachment(){
    const available=attachmentAvailable&&Boolean(fileAccess);
    attachment.hidden=!available;
    download.classList.toggle('primary',!available);
    download.classList.toggle('outline',available);
    download.textContent=available?'ブラウザ内のファイルからダウンロード':'.icsファイルをダウンロード';
  }

  // Static hosting can continue to offer browser-only exports.
  fetch(attachment.action,{method:'HEAD',cache:'no-store',redirect:'error'})
    .then(response=>{
      attachmentAvailable=response.ok&&response.headers.get('X-Calendar-Download')==='attachment';
      updateAttachment();
    }).catch(()=>{});

  attachment.addEventListener('submit',()=>{
    fileStatus.textContent='ファイルのダウンロードをリクエストしました。ブラウザのダウンロード一覧や「ファイル」アプリを確認してください。';
  });

  function clearFileAccess(){
    const oldUrl=fileAccess?.url;
    updateAssist([]);
    fileAccess=null;
    attachment.elements.namedItem('filename').value='';
    attachment.elements.namedItem('calendar').value='';
    updateAttachment();
    download.removeAttribute('href');
    download.removeAttribute('download');
    download.setAttribute('aria-disabled','true');
    openFile.removeAttribute('href');
    openFile.hidden=true;
    share.hidden=true;
    share.disabled=false;
    share.removeAttribute('aria-busy');
    shareNote.hidden=true;
    fileStatus.textContent='';
    // The browser may still be reading a file from a prior tap.
    if(oldUrl)setTimeout(()=>URL.revokeObjectURL(oldUrl),60000);
  }

  function prepareFileAccess(){
    clearFileAccess();
    if(!confirm.checked||!prepared?.exportable.length)return;
    if(method==='assist'){
      updateAssist(prepared.exportable,{...state,zone:state.zone.trim()});
      return;
    }
    try{
      const name=calendarFiles[prepared.mode];
      const type='text/calendar;charset=utf-8';
      const contents=calendarIcs(prepared.exportable,state);
      const blob=new Blob([contents],{type});
      const access={url:null,shareData:null};
      fileAccess=access;
      attachment.elements.namedItem('filename').value=name;
      attachment.elements.namedItem('calendar').value=contents;
      updateAttachment();
      try{
        access.url=URL.createObjectURL(blob);
        download.href=access.url;
        download.download=name;
        download.setAttribute('aria-disabled','false');
        openFile.href=access.url;
        openFile.hidden=false;
      }catch{
        fileStatus.textContent='ダウンロード用のファイルリンクを作成できませんでした。共有ボタンが表示されていれば共有・保存を試してください。';
      }
      if(window.isSecureContext&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&typeof File==='function'){
        try{
          const data={files:[new File([blob],name,{type:'text/calendar'})]};
          if(navigator.canShare(data)){
            access.shareData=data;
            share.hidden=false;
          }
        }catch{ /* The browser can reject this file type. */ }
      }
      shareNote.hidden=Boolean(access.shareData);
      shareNote.textContent=window.isSecureContext
        ?'このブラウザでは .ics ファイルを共有できません。ダウンロード、または別タブで開く方法をお試しください。'
        :'この接続では共有・保存ボタンを使えません。ダウンロード、または別タブで開く方法をお試しください。';
      if(!attachmentAvailable&&!access.url&&!access.shareData)fileStatus.textContent='このブラウザではファイルを開く準備ができませんでした。SafariやChromeで開き直すか、パソコンで書き出してください。';
    }catch{
      fileStatus.textContent='カレンダーファイルを作成できませんでした。プレビューを作り直すか、予定の件数を減らしてお試しください。';
    }
  }

  function updateChecks(){renderCompletion(checkboxes,state.checks);}
  function closeEditor(){
    editor.hidden=true;
    results.append(editor);
    editing=null;
  }
  function invalidate(){
    confirm.checked=false;
    clearFileAccess();
    prepared=null;
    closeEditor();
    results.hidden=true;
  }
  const persist=()=>save(state);
  function refreshSettings(){
    const available=calendarAvailability(schedule.weekly,action.plan);
    for(const radio of radios){
      radio.disabled=radio.value==='both'?!(available.weekly&&available.plan):!available[radio.value];
    }
    const current=radios.find(radio=>radio.value===state.mode&&!radio.disabled)??radios.find(radio=>!radio.disabled);
    const mode=current?.value??'';
    radios.forEach(radio=>{radio.checked=radio===current;});
    byId('calendar-weekly-settings').hidden=mode!=='weekly'&&mode!=='both';
    byId('calendar-plan-settings').hidden=mode!=='plan'&&mode!=='both';
    const timing=byId('calendar-timing');
    timing.options[0].disabled=!available.weekly;
    timing.value=available.weekly?state.timing:'manual';
    byId('calendar-manual').hidden=timing.value!=='manual';
    byId('calendar-assist-weekly-choice').hidden=method!=='assist'||timing.value!=='weekly';
    byId('calendar-assist-timing-note').hidden=method!=='assist';
    byId('calendar-end-wrap').hidden=state.period!=='custom';
    preview.disabled=!mode;
    byId('calendar-availability').textContent=mode?'':'有効な週間予定を追加するか、タスクのある30日プランを作成すると書き出せます。';
    return {mode,timing:timing.value};
  }
  function renderDates(){
    const container=byId('calendar-dates');
    container.replaceChildren();
    for(const {date,tasks} of action.plan?.days??[]){
      if(!tasks.length||!validDate(date))continue;
      const label=append(container,'label',dayLabel(date));
      label.className='field research-field';
      const field=append(label,'input','');
      field.type='time';
      field.value=state.dates[date]??'';
      field.addEventListener('input',()=>{
        if(!field.validity.valid)return;
        if(field.value)state.dates[date]=field.value;else delete state.dates[date];
        invalidate();persist();
      });
    }
    if(!container.childElementCount)append(container,'p','日付の入ったタスクがありません。');
  }
  function sourceChanged(){
    refreshSettings();
    renderDates();
    invalidate();
    status.textContent='';
  }
  for(const key of settings){
    const input=byId('calendar-'+key);
    if(input.type==='checkbox')input.checked=state[key];else input.value=state[key];
    input.addEventListener(input.tagName==='SELECT'||input.type==='checkbox'?'change':'input',()=>{
      state[key]=input.type==='checkbox'?input.checked:input.value;
      refreshSettings();invalidate();persist();status.textContent='';
    });
  }
  for(const [i,value] of state.weekdays.entries()){
    const input=byId('calendar-weekday-'+i);
    input.value=value;
    input.addEventListener('input',()=>{
      if(!input.validity.valid)return;
      state.weekdays[i]=input.value;
      invalidate();persist();
    });
  }
  for(const radio of radios)radio.addEventListener('change',()=>{
    state.mode=radio.value;
    refreshSettings();invalidate();persist();status.textContent='';
  });
  checkboxes.forEach((checkbox,i)=>checkbox.addEventListener('change',()=>{
    state.checks[i]=checkbox.checked;
    updateChecks();persist();
  }));
  confirm.addEventListener('change',prepareFileAccess);

  function openEditor(event,card){
    editing=event.id;
    const [date,start]=event.from===null?[event.date,'']:splitMinute(event.from);
    const [endDate,end]=event.to===null?[event.date,'']:splitMinute(event.to);
    const values={date,start,endDate,end,title:event.title,memo:event.memo};
    for(const key of editFields)byId('calendar-edit-'+key).value=values[key]??'';
    byId('calendar-editor-title').textContent='予定を編集　'+event.title;
    card.append(editor);
    editor.hidden=false;
    byId('calendar-edit-date').focus();
  }
  function renderEvents(){
    closeEditor();
    const container=byId('calendar-events');
    container.replaceChildren();
    for(const event of prepared.events){
      if(filter.value&&event.date!==filter.value)continue;
      const card=append(container,'article','');
      card.className='paper calendar-event';
      const [date,start]=event.from===null?[event.date,'未設定']:splitMinute(event.from);
      const [endDate,end]=event.to===null?[event.date,'未設定']:splitMinute(event.to);
      append(card,'h4',[state.prefix.trim(),event.title].filter(Boolean).join(' ')||'タイトル未入力');
      append(card,'p',dayLabel(date)+' '+start+' 〜 '+(endDate!==date?dayLabel(endDate)+' ':'')+end+' ｜ '+(event.kind==='weekly'?'週間':'30日'));
      if(state.memo&&event.memo?.trim())append(card,'p',event.memo);
      if(event.trimmed)append(card,'p','30日プランと重ならない部分です。').className='muted';
      const message=event.excluded?'出力対象から除外しました。':event.replaced?'同じ時間帯の30日プランに置き換わります。':
        event.issue||(event.duplicate?'同じ日時・タイトルの予定があるため除外します。':event.conflict?'別の予定と時間が重なっています。時刻を調整するか除外してください。':'');
      if(message)append(card,'p',message).className='calendar-event-message';
      if(event.duplicate)continue;
      const buttons=append(card,'div','');
      buttons.className='button-row';
      for(const [title,handler] of [
        ['編集する',()=>openEditor(event,card)],
        [event.excluded?'出力対象に戻す':'出力対象から除外',()=>{
          state.edits[event.id]={...state.edits[event.id],excluded:!event.excluded};
          persist();prepare();
        }],
        ...(state.edits[event.id]?.event?[['編集前の時刻・内容に戻す',()=>{
          delete state.edits[event.id].event;
          persist();prepare();
        }]]:[]),
      ]){
        const control=append(buttons,'button',title);
        control.type='button';control.className='button outline small';control.addEventListener('click',handler);
      }
    }
    if(!container.childElementCount)append(container,'p','表示できる予定がありません。設定を確認してください。');
  }
  function prepare(){
    const effective=refreshSettings();
    const zone=byId('calendar-zone');
    zone.setCustomValidity(validZone(state.zone.trim())?'':'IANAのタイムゾーンを入力してください。例：Asia/Tokyo');
    if(!zone.reportValidity()||!effective.mode)return;
    if(effective.mode!=='plan'){
      for(const key of ['start',...(state.period==='custom'?['end']:[])]){
        const field=byId('calendar-'+key);
        field.required=true;
        if(!field.reportValidity())return;
      }
    }
    const requireExplicitStart=method==='assist'&&effective.timing==='weekly'&&!weeklyChoice.checked;
    const options={...state,...effective,zone:state.zone.trim(),
      ...(requireExplicitStart?{timing:'manual',common:'',weekdays:[]}:{}),
    };
    prepared={...buildCalendar(schedule.weekly,action.plan,options),mode:effective.mode};
    confirm.checked=false;
    confirm.disabled=!prepared.exportable.length;
    clearFileAccess();
    const selected=filter.value;
    const dates=[...new Set(prepared.events.map(event=>event.date).filter(validDate))];
    filter.replaceChildren(new Option('全件',''),...dates.map(date=>new Option(dayLabel(date),date)));
    if(dates.includes(selected))filter.value=selected;
    const notices=byId('calendar-notices');
    notices.replaceChildren();
    prepared.notices.forEach(text=>append(notices,'li',text));
    const count=prepared.exportable.length;
    byId('calendar-count').textContent='出力予定 '+count+' 件 ／ プレビュー '+prepared.events.length+' 件（対象外 '+(prepared.events.length-count)+' 件）';
    renderEvents();
    status.textContent='';
    results.hidden=false;
  }
  preview.addEventListener('click',prepare);
  filter.addEventListener('change',renderEvents);
  byId('calendar-cancel-edit').addEventListener('click',closeEditor);
  byId('calendar-apply-edit').addEventListener('click',()=>{
    if(!editing)return;
    const event={};
    for(const key of editFields){
      const field=byId('calendar-edit-'+key);
      if(key!=='memo'){
        field.required=true;
        if(!field.reportValidity())return;
      }
      event[key]=field.value;
    }
    state.edits[editing]={...state.edits[editing],event};
    persist();prepare();
  });
  download.addEventListener('click',event=>{
    if(!fileAccess?.url||!confirm.checked){
      event.preventDefault();
      fileStatus.textContent='書き出せる予定があることを確認し、確認欄にチェックしてください。';
      return;
    }
    fileStatus.textContent='ダウンロードをリクエストしました。保存先に見当たらない場合は、共有・保存または別タブで開く方法をお試しください。';
    // Let the browser follow the visible link in the original tap.
  });
  openFile.addEventListener('click',()=>{
    fileStatus.textContent='ファイルを別タブで開くようリクエストしました。表示された場合は、ブラウザの共有や保存メニューを確認してください。';
  });
  share.addEventListener('click',async()=>{
    const current=fileAccess;
    if(!current?.shareData||!confirm.checked)return;
    let message;
    try{
      const result=navigator.share(current.shareData);
      share.disabled=true;
      share.setAttribute('aria-busy','true');
      fileStatus.textContent='共有シートを開いています。保存先を選んでください。';
      await result;
      message='共有操作が終了しました。保存を選んだ場合は、保存先で .ics ファイルを確認してください。';
    }catch(error){
      message=error?.name==='AbortError'
        ?'共有がキャンセルされたか、共有先を利用できませんでした。必要に応じてダウンロードをお試しください。'
        :'ファイルを共有できませんでした。ダウンロード、または別タブで開く方法をお試しください。';
    }
    if(fileAccess!==current)return;
    share.disabled=false;
    share.removeAttribute('aria-busy');
    fileStatus.textContent=message;
  });
  clearFileAccess();

  if(!state.start)byId('calendar-start').value=state.start=localToday();
  refreshSettings();renderDates();updateChecks();
  return sourceChanged;
}
