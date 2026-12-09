import {completionChecklist,heading,icon,illustration,renderCompletion} from './components.mjs';
import {recipes} from './recipes.mjs';
import {days} from './schedule.mjs';
import {actionChecks,actionCsv,calendarTasks,formatAction,goals,makePlan,phases,planStats,reviewLabels,weekPace,weekday} from './action-plan.mjs';

const get = id => document.getElementById(id);
const dayLabel = index => 'DAY'+String(index+1).padStart(2,'0');
const labels = ['30日後の目標を決めた','取り組む曜日・時間を設定した','30日間のアクションプランを作成した','最初に取り組むタスクを決めた','計画を確認し、必要に応じて調整した'];
const contextFields = [['job','興味のあるお仕事'],['item','次に練習する制作物'],['skills','不足しているスキル'],['first','最初に取り組むこと']];
const objectiveFields = [['outcome','30日後に目指す状態'],['reason','その目標を選んだ理由'],['worry','今、不安に感じていること'],['gap','今の自分に足りないもの'],['custom','自由入力の目標']];
const types = [['work','作業日'],['rest','休息日'],['reserve','予備日']];
const typeLabel = Object.fromEntries(types);
function textField(group,key,label) {
  return `<label class="field"><span>${label}</span><textarea rows="2" maxlength="2000" data-action-group="${group}" data-key="${key}"></textarea></label>`;
}
function typeDropdown(attributes) {
  return `<select ${attributes}>${types.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select>`;
}

export function recipe04() {
  return `<main id="main" class="research-page action-page">
    <section class="hero lesson-hero"><div class="wrap hero-grid"><div class="hero-copy">
      <p class="eyebrow intro-label">RECIPE 04</p><h1>${recipes[3].title}</h1>
      <p class="hero-tagline">「何をすればいい？」を、今日から動ける計画に。</p></div>${illustration('lesson-art')}</div></section>
    <div class="wrap lesson-shell">
      <div class="section research-intro">
        <p>調べた案件と週間予定をもとに、30日間の行動計画を立てます。</p>
        <p>作業できる日に無理なく進められるよう、休息日や予備日も確保しましょう。</p>
        <div class="lesson-intro">
          <section class="paper"><h2>このレシピでできること</h2><ul class="goal-list"><li>${icon('check',16)}30日間の行動の流れを理解する</li><li>${icon('check',16)}自分の行動計画を作る</li><li>${icon('check',16)}毎日の進捗を記録し、調整する</li></ul></section>
          <section class="paper"><h2>用意するもの</h2><ul><li>スマートフォンまたはパソコン</li><li>前のレシピで記録した内容（あれば）</li><li>取り組める時間が分かる予定</li></ul></section>
        </div>
      </div>
      <nav class="lesson-nav" aria-label="レシピ内の目次"><a href="#action-aim">目標</a><a href="#action-pace">作業ペース</a><a href="#action-create">計画作成</a><a href="#action-calendar">カレンダー</a><a href="#action-review">振り返り</a><a href="#action-finish">完了チェック</a></nav>
      <section class="section"><div class="paper work-panel">
        <h2>これまでのレシピで決めたこと</h2><dl id="action-handoff" class="research-summary"></dl>
        <p><a href="./lesson01.html">仕事と案件の探し方</a> ／ <a href="#weekly-plan">週間予定</a></p>
        <p>計画に使う内容を、ここで追加・調整できます。</p>
        <div class="fields">${contextFields.map(([key,label])=>textField('context',key,label)).join('')}</div>
      </div></section>
      <section class="section">
        <h2>30日間の全体像</h2>
        <div class="action-phases">${phases.map(([week,title,body,target])=>`<article class="paper"><p class="eyebrow">${week}</p><h3>${title}</h3><p>${body}</p><p><strong>到達目標</strong>　${target}</p></article>`).join('')}</div>
      </section>
      <section class="section" id="action-aim"><div class="paper work-panel">
        ${heading('STEP 01','30日後、どんな状態になっていたいですか？')}
        <fieldset><legend>目標を選ぶ（複数選択可）</legend><div class="action-goals">${goals.map((value,index)=>`<label><input type="checkbox" data-action-goal="${index}"><span>${value}</span></label>`).join('')}</div></fieldset>
        <div class="fields">${objectiveFields.map(([key,label])=>textField('objective',key,label)).join('')}</div>
      </div></section>
      <section class="section" id="action-pace"><div class="paper work-panel">
        ${heading('STEP 02','自分の作業ペースを設定する')}
        <p>使える曜日に作業時間を入れます。予定のない日は休息日や予備日として残せます。</p>
        <div class="fields">
          <label class="field">開始日<input id="action-date" type="date" min="0001-01-01" max="9999-12-02"></label>
          <label class="field">1回あたりの作業時間（分）<input id="action-session" type="number" step="1" min="1" max="720" inputmode="numeric"></label>
        </div>
        <div class="action-pace-grid">${days.map((day,index)=>`<fieldset class="paper action-pace-day"><legend>${day}</legend>
          <label class="field">日の種類${typeDropdown(`data-pace-type="${index}"`)}</label>
          <label class="field">作業時間（分）<input type="number" min="0" max="1440" step="1" inputmode="numeric" data-pace-minutes="${index}"></label>
        </fieldset>`).join('')}</div>
        <p id="action-week-total" class="selection-count" role="status"></p>
        <button class="button outline" id="action-import" type="button">週間予定から曜日・時間を取り込む</button>
        <p id="action-import-status" class="muted" role="status"></p>
      </div></section>
      <section class="section" id="action-create"><div class="paper work-panel">
        ${heading('STEP 03','30日間の計画を作成する')}
        <p>目標と使える時間に合わせ、教材のタスク例を順番に配置します。応募する行動は、応募を目標に選んだ場合に提案します。</p>
        <p>収入や案件獲得を保証する教材ではありません。</p>
        <button class="button primary" id="action-propose" type="button">計画案を作る</button>
        <p id="action-propose-status" class="muted" role="status"></p>
        <section class="first-result" id="action-proposal" hidden aria-label="計画案の確認">
          <p id="action-proposal-description"></p><div id="action-proposal-days"></div>
          <div class="button-row"><button class="button primary" id="action-apply" type="button">計画案を適用</button><button class="button outline" id="action-cancel" type="button">閉じる</button></div>
        </section>
      </div></section>
      <section class="section" id="action-calendar">
        ${heading('STEP 04','30日間カレンダー')}
        <p id="action-calendar-empty">計画案を適用すると、30日分の日付とタスクが表示されます。</p>
        <div id="action-calendar-body" hidden>
          <p id="action-stats" class="selection-count" role="status"></p>
          <p class="muted">経過日数は開始日から数えます。タスク完了率には未配置のタスクも含みます。</p>
          <label class="field">最初に取り組むタスク<select id="action-first-task"></select></label>
          <div id="action-calendar-days"></div>
          <details class="paper action-week" id="action-unplaced"><summary id="action-unplaced-title">未配置タスク</summary><div id="action-unplaced-list"></div></details>
        </div>
      </section>
      <section class="section" id="action-review">
        ${heading('STEP 05','週間振り返り')}
        <p>予定が変わった週は、次に取り組めそうなことを一つ書きましょう。書ける週から始めてください。</p>
        ${phases.map(([week],i)=>`<details class="paper action-week"><summary>${week} <span class="muted" id="action-review-${i}"></span></summary>
          <div class="fields action-review-fields">${reviewLabels.map((label,j)=>textField('review',i+'-'+j,`Q${j+1}　${label}`)).join('')}</div></details>`).join('')}
      </section>
      <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
        <p>30日間の計画を立てるとき、私が大切にしているのは、最初から完璧を目指さないことです。家事や育児、仕事がある中では、予定どおりに進まない日もありますよね。</p>
        <p>だからこそ、1日のタスクは小さく設定しておくのがおすすめです。「参考投稿を3件見て、気になった構成をメモする」と書くと、終わりの目安が分かります。</p>
        <p>少しずつ経験を積みながら、今の生活に合わせて計画を調整していきましょう。</p>
      </div></aside>
      <section class="section" id="action-finish"><div class="paper work-panel">
        ${heading('CHECKLIST','学習の振り返り')}
        <p id="action-progress" class="selection-count" role="status"></p>
        ${completionChecklist(labels,[4],'plan-completion')}
        <p class="muted">ここでは計画を作って確認するところまで進めます。タスクの実行状況はカレンダーで記録できます。</p>
        <p id="action-complete" class="celebration" hidden>行動計画のワークが完了しました。決めた最初のタスクから取り組みましょう。</p>
      </div></section>
      <section class="section" id="action-export"><div class="paper work-panel"><h2>行動計画を保存する</h2>
        <p>入力内容は現在のブラウザに保存されます。端末間で自動同期されないため、別の端末で見るときはコピーやCSVを使えます。</p>
        <div class="button-row"><button id="action-copy" class="button outline" type="button">30日間の計画をコピーする</button>
        <button id="action-csv" class="button outline" type="button">計画をCSVで保存する</button></div>
        <p id="action-export-status" class="muted" role="status"></p><textarea id="action-copy-fallback" rows="6" aria-label="手動でコピーする計画" readonly hidden></textarea>
      </div></section>
      <section class="section next"><p class="eyebrow">NEXT RECIPE</p><h2>RECIPE05｜${recipes[4].title}</h2>
        <p>行動計画ができたら、次は実際の制作に取り組みましょう。</p><p>Canvaを使った実務に近い課題を通して、制作の進め方を学びます。</p>
        <div class="button-row"><a class="button primary" href="./recipe05.html">RECIPE05へ進む</a><a class="button outline" href="./">HOMEに戻る</a></div>
      </section>
    </div>
  </main>`;
}

const option = (title,value) => new Option(title,value);
const minutesValue = input => input.validity.valid ? Number(input.value) : 0;

export function connectRecipe04(state,notes,schedule,save) {
  const page=document.querySelector('.action-page');
  const all=selector=>[...page.querySelectorAll(selector)];
  const checks=all('#action-finish [data-completion]');
  const paceTypes=all('[data-pace-type]');
  const paceMinutes=all('[data-pace-minutes]');
  const date=get('action-date');
  const session=get('action-session');
  const calendar=get('action-calendar-days');
  const pending=get('action-unplaced-list');
  const first=get('action-first-task');
  let proposal=null;

  const handoff=get('action-handoff');
  function refreshHandoff(updated){
    notes=updated;
    handoff.replaceChildren();
    for(const [label,value] of [
    ['興味のあるお仕事',notes.job],['選んだ理由',notes.reason],['次に練習する制作物',notes.item],
    ['不足しているスキル',notes.skills],['副業に使える時間',notes.minutes?('週 '+notes.minutes+'分'):''],
    ['最初に取り組むこと',notes.first],['リサーチした案件',notes.listings.join('、')],
    ['週間スケジュール',notes.times.join('、')],['案件リサーチで決めた最初の30分',notes.researchFirst],
  ]){
    const title=document.createElement('dt');
    const detail=document.createElement('dd');
    title.textContent=label;
    detail.textContent=value||'未設定';
    handoff.append(title,detail);
    }
    get('action-import').disabled=!notes.minutes;
    get('action-import-status').textContent=notes.minutes?'':'週間予定で作業枠を登録すると取り込めます。ここで時間を手入力することもできます。';
  }

  function showPace(){
    paceTypes.forEach((input,index)=>{
      input.value=state.pace[index].type;
      paceMinutes[index].value=state.pace[index].minutes||'';
      paceMinutes[index].disabled=input.value!=='work';
    });
  }

  function report(){
    const current=actionChecks(state);
    renderCompletion(checks,current);
    get('action-progress').textContent=current.filter(Boolean).length+' / 5 完了';
    get('action-complete').hidden=!current.every(Boolean);
    get('action-week-total').textContent='1週間の作業可能時間 '+state.pace.reduce((sum,entry)=>sum+(entry.type==='work'?entry.minutes:0),0)+'分';
    state.reviews.forEach((review,index)=>{
      const answered=review.filter(value=>value.trim()).length;
      get('action-review-'+index).textContent=answered?answered+' / 4 回答済み':'未入力';
    });
    if(!state.plan)return;
    const stats=planStats(state.plan);
    get('action-stats').textContent=`経過日数 ${stats.elapsed} / 30日 ｜ タスク完了 ${stats.done} / ${stats.total}件（${stats.rate}%） ｜ 予定作業時間 ${stats.minutes}分`;
    first.replaceChildren(option('タスクを選択する',''),...calendarTasks(state.plan).filter(({task})=>task.title.trim()).map(({task,index})=>option(dayLabel(index)+' '+task.title,task.id)));
    first.value=state.firstId;
    if(first.selectedIndex<0)first.selectedIndex=0;
    state.plan.days.forEach((entry,index)=>{
      const total=entry.tasks.reduce((sum,task)=>sum+task.minutes,0);
      get('action-day-summary-'+index).textContent=`${dayLabel(index)} ｜ ${entry.date}（${days[weekday(entry.date)]}） ｜ ${typeLabel[entry.type]} ${entry.minutes}分 ｜ ${entry.tasks.filter(task=>task.done).length} / ${entry.tasks.length}件完了`;
      get('action-day-alert-'+index).textContent=total>entry.minutes?`タスクの合計（${total}分）が作業枠を超えています。時間や日程を調整できます。`:'';
    });
    get('action-unplaced-title').textContent='未配置タスク（'+state.plan.pending.length+'件）';
  }

  function closeProposal(){
    proposal=null;
    get('action-proposal').hidden=true;
  }
  function persist(){
    save(state);
    report();
  }
  function updateSettings(){
    closeProposal();
    persist();
  }
  function changeCalendar(){
    closeProposal();
    if(!calendarTasks(state.plan).some(({task})=>task.id===state.firstId&&task.title.trim()))state.firstId='';
    persist();
  }

  function taskCard(task,index,list){
    const card=document.createElement('div');
    card.className='action-task';
    card.innerHTML=`<label class="action-done"><input type="checkbox">完了</label>
      <label class="field">タスク名<input type="text" maxlength="2000"></label>
      <label class="field">予定時間（分）<input type="number" min="0" max="1440" step="1" inputmode="numeric"></label>
      <label class="field">メモ<textarea rows="2" maxlength="2000"></textarea></label>
      <label class="field">移動先<select></select></label>
      <div class="button-row"><button class="button outline" type="button">移動</button><button class="button outline" type="button">削除</button></div>`;
    const [done,title,minutes,note,move]=card.querySelectorAll('input,textarea,select');
    const [moveButton,deleteButton]=card.querySelectorAll('button');
    const taskLabel=()=>task.title.trim()||'新しいタスク';
    const labelActions=()=>{
      done.setAttribute('aria-label',taskLabel()+'を完了');
      moveButton.setAttribute('aria-label',taskLabel()+'を移動');
      deleteButton.setAttribute('aria-label',taskLabel()+'を削除');
    };
    done.checked=task.done;
    title.value=task.title;
    minutes.value=task.minutes;
    note.value=task.note;
    move.replaceChildren(option('移動先を選択',''),...state.plan.days.flatMap((entry,day)=>day===index?[]:[option(dayLabel(day)+' '+entry.date,String(day))]));
    if(index!==-1)move.append(option('未配置タスクに移す','-1'));
    labelActions();
    done.addEventListener('change',()=>{task.done=done.checked;changeCalendar();});
    title.addEventListener('input',()=>{task.title=title.value;labelActions();changeCalendar();});
    minutes.addEventListener('input',()=>{if(minutes.validity.valid){task.minutes=minutesValue(minutes);changeCalendar();}});
    note.addEventListener('input',()=>{task.note=note.value;changeCalendar();});
    moveButton.addEventListener('click',()=>{
      if(!move.value){move.focus();return;}
      const destination=Number(move.value);
      list.splice(list.indexOf(task),1);
      (destination===-1?state.plan.pending:state.plan.days[destination].tasks).push(task);
      renderCalendar(destination);
      changeCalendar();
      (destination===-1?get('action-unplaced-title'):get('action-day-summary-'+destination)).focus();
    });
    deleteButton.addEventListener('click',()=>{
      if(task.id.startsWith('plan-'))state.deleted.push(task.id);
      list.splice(list.indexOf(task),1);
      renderCalendar(index);
      changeCalendar();
      (index===-1?get('action-unplaced-title'):get('action-day-summary-'+index)).focus();
    });
    return card;
  }

  function dayCard(entry,index,opened){
    const card=document.createElement('details');
    card.className='action-day';
    card.dataset.actionDay=index;
    card.open=opened;
    card.innerHTML=`<summary id="action-day-summary-${index}"></summary><div class="action-day-body">
      <label class="field">日の種類${typeDropdown('')}</label>
      <label class="field">その日の予定作業時間（分）<input type="number" min="0" max="1440" step="1" inputmode="numeric"></label>
      <label class="field">その日のメモ<textarea rows="2" maxlength="2000"></textarea></label>
      <p id="action-day-alert-${index}" class="muted" role="status"></p>
      <div class="action-tasks"></div>
      <button class="button outline" type="button">タスクを追加する</button></div>`;
    const [type,minutes,note]=card.querySelectorAll('select,input,textarea');
    type.value=entry.type;
    minutes.value=entry.minutes;
    note.value=entry.note;
    type.addEventListener('change',()=>{entry.type=type.value;entry.edited=true;changeCalendar();});
    minutes.addEventListener('input',()=>{if(minutes.validity.valid){entry.minutes=minutesValue(minutes);entry.edited=true;changeCalendar();}});
    note.addEventListener('input',()=>{entry.note=note.value;changeCalendar();});
    const tasks=card.querySelector('.action-tasks');
    const append=task=>tasks.append(taskCard(task,index,entry.tasks));
    entry.tasks.forEach(append);
    card.querySelector('.action-day-body > button').addEventListener('click',()=>{
      const task={id:'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2),title:'',minutes:Math.min(entry.minutes,state.session),done:false,note:''};
      entry.tasks.push(task);
      append(task);
      changeCalendar();
      tasks.lastElementChild.querySelector('input[type="text"]').focus();
    });
    return card;
  }

  function renderCalendar(focusDay){
    const {plan}=state;
    get('action-calendar-empty').hidden=Boolean(plan);
    get('action-calendar-body').hidden=!plan;
    get('action-copy').disabled=!plan;
    get('action-csv').disabled=!plan;
    if(!plan)return;
    const hadDays=calendar.childElementCount>0;
    const openedWeeks=new Set([...calendar.querySelectorAll('[data-action-week][open]')].map(element=>Number(element.dataset.actionWeek)));
    const openedDays=new Set([...calendar.querySelectorAll('[data-action-day][open]')].map(element=>Number(element.dataset.actionDay)));
    const currentDay=Math.min(29,planStats(plan).elapsed);
    calendar.replaceChildren();
    phases.forEach(([week],index)=>{
      const group=document.createElement('details');
      group.className='paper action-week';
      group.dataset.actionWeek=index;
      group.open=openedWeeks.has(index)||(!hadDays&&index===Math.min(3,Math.floor(currentDay/7)))||(focusDay>=0&&index===Math.min(3,Math.floor(focusDay/7)));
      const summary=document.createElement('summary');
      summary.textContent=week+' ｜ '+dayLabel(index*7)+'〜'+dayLabel(index===3?29:index*7+6);
      group.append(summary);
      plan.days.slice(index*7,index===3?30:index*7+7).forEach((entry,offset)=>{
        const day=index*7+offset;
        group.append(dayCard(entry,day,openedDays.has(day)||(!hadDays&&day===currentDay)||day===focusDay));
      });
      calendar.append(group);
    });
    if(focusDay===-1)get('action-unplaced').open=true;
    pending.replaceChildren(...plan.pending.map(task=>taskCard(task,-1,plan.pending)));
    if(!plan.pending.length)pending.textContent='未配置のタスクはありません。';
  }

  date.value=state.date;
  session.value=state.session||'';
  showPace();
  all('[data-action-goal]').forEach(input=>{
    const goal=goals[Number(input.dataset.actionGoal)];
    input.checked=state.goals.includes(goal);
    input.addEventListener('change',()=>{
      state.goals=goals.filter(value=>value===goal?input.checked:state.goals.includes(value));
      updateSettings();
    });
  });
  all('[data-action-group]').forEach(input=>{
    const {actionGroup,key}=input.dataset;
    const [row,col]=key.split('-').map(Number);
    const collection=actionGroup==='review'?state.reviews[row]:state[actionGroup];
    const field=actionGroup==='review'?col:key;
    input.value=collection[field];
    input.addEventListener('input',()=>{
      collection[field]=input.value;
      if(actionGroup==='review')persist();else updateSettings();
    });
  });
  date.addEventListener('input',()=>{state.date=date.validity.valid?date.value:'';updateSettings();});
  session.addEventListener('input',()=>{if(!session.validity.valid)return;state.session=minutesValue(session);updateSettings();});
  paceTypes.forEach((input,index)=>input.addEventListener('change',()=>{
    state.pace[index].type=input.value;
    paceMinutes[index].disabled=input.value!=='work';
    updateSettings();
  }));
  paceMinutes.forEach((input,index)=>input.addEventListener('input',()=>{
    if(!input.validity.valid)return;
    state.pace[index].minutes=minutesValue(input);
    updateSettings();
  }));
  refreshHandoff(notes);
  get('action-import').addEventListener('click',()=>{
    state.pace=weekPace(schedule);
    showPace();
    updateSettings();
    get('action-import-status').textContent='曜日と時間を取り込みました。カレンダーには計画案を適用すると反映されます。';
  });
  first.addEventListener('change',()=>{state.firstId=first.value;persist();});
  checks[4].addEventListener('change',()=>{state.reviewed=checks[4].checked;persist();});

  get('action-propose').addEventListener('click',()=>{
    const invalid=[date,session,...paceMinutes.filter(input=>!input.disabled)].find(input=>!input.validity.valid);
    if(invalid){invalid.reportValidity();return;}
    proposal=makePlan(state);
    const status=get('action-propose-status');
    if(!proposal){
      status.textContent='目標・開始日・1回あたりの作業時間と、作業できる曜日の時間を入力してください。';
      return;
    }
    status.textContent='';
    const old=state.plan;
    const proposed=planStats(proposal);
    get('action-proposal-description').textContent=(old?`開始日 ${old.start} → ${proposal.start}。既存タスクと完了状態は引き継ぎます。開始日を変えると既存タスクは同じDAY番号で新しい日付に移ります。`:`開始日 ${proposal.start}から30日分を作成します。`)+` 配置 ${proposed.total-proposal.pending.length}件、未配置 ${proposal.pending.length}件、予定作業時間 ${proposed.minutes}分です。`;
    const summary=document.createElement('ul');
    proposal.days.forEach((entry,index)=>{
      const row=document.createElement('li');
      row.textContent=`${dayLabel(index)} ${entry.date} ｜ ${typeLabel[entry.type]} ${entry.minutes}分`+(entry.tasks.length?' ｜ '+entry.tasks.map(task=>task.title).join('、'):'');
      summary.append(row);
    });
    const preview=document.createElement('details');
    const title=document.createElement('summary');
    title.textContent='30日分の変更案を見る';
    preview.append(title,summary);
    get('action-proposal-days').replaceChildren(preview);
    get('action-proposal').hidden=false;
    get('action-apply').focus();
  });
  get('action-cancel').addEventListener('click',()=>{closeProposal();get('action-propose').focus();});
  get('action-apply').addEventListener('click',()=>{
    if(!proposal)return;
    state.plan=proposal;
    state.reviewed=false;
    renderCalendar();
    changeCalendar();
    get('action-propose-status').textContent='計画案を適用しました。カレンダーで内容を調整できます。';
    first.focus();
  });

  const exportStatus=get('action-export-status');
  get('action-copy').addEventListener('click',async()=>{
    const text=formatAction(state);
    const fallback=get('action-copy-fallback');
    try{
      await navigator.clipboard.writeText(text);
      fallback.hidden=true;
      exportStatus.textContent='計画をコピーしました。';
    }catch{
      fallback.value=text;
      fallback.hidden=false;
      fallback.select();
      exportStatus.textContent='自動でコピーできない場合は、表示された計画を選択してコピーしてください。';
    }
  });
  get('action-csv').addEventListener('click',()=>{
    const url=URL.createObjectURL(new Blob([actionCsv(state.plan)],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='30日間アクションプラン.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    exportStatus.textContent='CSVを出力しました。';
  });

  renderCalendar();
  report();
  return refreshHandoff;
}
