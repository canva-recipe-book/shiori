import {heading,icon,illustration,completionChecklist,renderCompletion} from './components.mjs';
import {recipes} from './recipes.mjs';
import {recipe02Handoff} from './state.mjs';
import {analyzeRows,categories,dailySummary,days,duration,formatSchedule,normalizeSchedule,previewWeeklyBatch,scheduleChecks,timeRange} from './schedule.mjs';

const reflectionFields = [
  ['adjust','Q1　今の生活で、調整できそうな時間はありますか？','textarea','例　夕食後の予定を見直せそう'],
  ['focus','Q2　比較的集中しやすい時間帯はいつですか？','textarea','例　水曜日の昼休みのあと'],
  ['duration','Q3　無理なく確保できそうな時間は、1回何分ですか？',['15','30','45','60','custom']],
  ['custom','自由入力の作業時間（分）','number'],
  ['concern','Q4　副業時間を確保するうえで、気になることはありますか？','textarea','例　急な予定が入る日はどう進めるか'],
];
const firstFields = [
  ['date','最初に取り組む日','date'],['time','開始時間','time'],
  ['task','取り組む内容','textarea','例　Instagram投稿の参考事例を3件調べる'],
  ['goal','完了の目安','textarea','例　参考画像を3枚保存し、共通点をメモする'],
];
const dailyFields = [
  ['name','予定名','text','例　朝食・送迎・本業・休憩'],['start','開始時間','time'],
  ['end','終了時間','time'],['category','カテゴリー',categories],
];
const weeklyFields = [
  ['weekday','曜日',days],['start','開始時間','time'],['end','終了時間','time'],
  ['task','取り組む内容','textarea','例　投稿の表紙を作る'],['memo','メモ','textarea','例　難しい日は土曜に移す'],
];
const weekdayPresets = [
  ['毎日',days],['平日（月〜金）',days.slice(0,5)],['週末（土・日）',days.slice(5)],
  ['月・水・金',[days[0],days[2],days[4]]],['選択解除',[]],
];
const checkLabels = ['1日の時間の使い方を振り返った','集中しやすい時間帯を考えた','1週間の副業スケジュールを作った','最初に取り組む作業を決めた'];
const styles = [
  ['朝','朝の集中タイプ','朝に短い作業時間を確保する。'],
  ['日中','日中のすき間時間タイプ','家事や送迎の合間に作業する。'],
  ['夜','夜のゆったりタイプ','家族の予定が落ち着いた後に取り組む。'],
];

function field([key,label,type,placeholder],scope,index='') {
  const id = [scope,index,key].filter(value=>value!=='').join('-');
  const attrs = `id="${id}" data-schedule-field="${key}" data-schedule-scope="${scope}" data-row="${index}"`;
  const editor = Array.isArray(type)
    ? `<select ${attrs}><option value="">選択してください</option>${type.map(value=>`<option value="${value}">${key==='duration'?(value==='custom'?'自由入力':value+'分'):value}</option>`).join('')}</select>`
    : type==='textarea'
      ? `<textarea ${attrs} rows="2" maxlength="2000" placeholder="${placeholder}"></textarea>`
      : `<input ${attrs} type="${type}" ${type==='text'?`maxlength="2000" placeholder="${placeholder}"`:''} ${type==='number'?'min="1" max="720" step="1" inputmode="numeric"':''}>`;
  return `<div class="research-field" ${key==='custom'?'id="custom-duration" hidden':''}><label class="field" for="${id}"><span>${label}</span>${editor}</label></div>`;
}

export function recipe03() {
  return `<main id="main" class="research-page schedule-page">
    <section class="hero lesson-hero"><div class="wrap hero-grid"><div class="hero-copy">
      <p class="eyebrow intro-label">RECIPE 03</p><h1>${recipes[2].title}</h1>
      <p class="hero-tagline">忙しい毎日の中に、自分のための時間をつくる。</p>
    </div>${illustration('lesson-art')}</div></section>
    <div class="wrap lesson-shell">
      <div class="section research-intro">
        <p>「副業を始めたいけど、毎日忙しくて時間が取れない」。そんなときは、普段の1日を振り返るところから始めましょう。</p>
        <p>家事や育児、仕事の合間に、15〜30分から始めるのも一つの方法です。週に数回など、生活に合ったペースで続けられる時間を考えてみましょう。</p>
        <div class="lesson-intro">
          <section class="paper"><h2>このレシピでできること</h2><ul class="goal-list"><li>${icon('check',16)}現在の時間の使い方を把握する</li><li>${icon('check',16)}副業に使える時間帯を見つける</li><li>${icon('check',16)}1週間のスケジュールを作る</li></ul></section>
          <section class="paper"><h2>用意するもの</h2><ul><li>スマートフォンまたはパソコン</li><li>普段の予定が分かるもの</li><li>自分の生活を振り返る時間</li></ul></section>
        </div>
        <section class="paper work-panel research-review"><h2>これまでのレシピで決めたこと</h2><div id="schedule-handoff"></div></section>
      </div>
      <nav class="lesson-nav" aria-label="レシピ内の目次"><a href="#daily-time">1日の振り返り</a><a href="#find-time">使える時間</a><a href="#work-style">取り組み方</a><a href="#weekly-plan">週間予定</a><a href="#first-action">最初の作業</a><a href="#schedule-finish">完了チェック</a></nav>
      <section class="section" id="daily-time"><div class="paper work-panel">
        ${heading('STEP 01','今、どんなふうに1日を過ごしていますか？')}
        <p>普段の起床・就寝時間と、家事や仕事、休憩など主な予定を記録します。</p>
        <div class="fields">${field(['wake','起床時間','time'],'routine')}${field(['bed','就寝時間','time'],'routine')}</div>
        <p id="routine-status" class="muted" role="status"></p>
        <div id="daily-rows" class="schedule-rows"></div>
        <button class="button outline" type="button" data-add="daily">1日の予定を追加</button>
        <h3 class="schedule-subhead">1日のタイムライン</h3><ol id="daily-timeline" class="schedule-timeline"></ol>
      </div></section>
      <section class="section" id="find-time"><div class="paper work-panel">
        ${heading('STEP 02','調整できそうな時間を見つけよう')}
        <p>睡眠や休息に必要な時間も含めて振り返りましょう。予定のない時間は、休息や急な用事のためにも使えます。</p>
        <dl class="schedule-facts"><dt>睡眠時間</dt><dd id="sleep-time"></dd><dt>起きている間の休息</dt><dd id="rest-time"></dd><dt>予定が入っていない時間帯</dt><dd id="free-time"></dd><dt>副業時間として検討できる候補</dt><dd id="suggested-time"></dd></dl>
        <div class="fields">${reflectionFields.map(def=>field(def,'reflection')).join('')}</div>
        <p id="duration-status" class="muted" role="status"></p>
      </div></section>
      <section class="section" id="work-style">
        ${heading('STEP 03','自分に合った取り組み方を考えよう')}
        <p>時間帯を考えるための例です。都合に合わせて朝・日中・夜を組み合わせられます。</p>
        <div class="schedule-styles">${styles.map(([value,title,copy])=>`<label class="paper schedule-style"><input type="checkbox" data-style="${value}"><span><strong>${title}</strong><br>${copy}</span></label>`).join('')}</div>
      </section>
      <section class="section" id="weekly-plan"><div class="paper work-panel">
        ${heading('STEP 04','1週間の副業スケジュールを作ろう')}
        <p>無理に予定を埋めなくても大丈夫です。今の生活に合う時間から始めましょう。</p>
        <div class="schedule-entry-mode" role="group" aria-label="週間予定の登録方法">
          <button type="button" class="button outline" id="weekly-individual-mode" aria-controls="weekly-individual" aria-pressed="true">個別登録</button>
          <button type="button" class="button outline" id="weekly-batch-mode" aria-controls="weekly-batch" aria-pressed="false">一括登録</button>
        </div>
        <p id="weekly-batch-status" role="status"></p>
        <div id="weekly-individual">
          <div id="weekly-rows" class="schedule-rows"></div>
          <button class="button outline" type="button" data-add="weekly">週間予定を追加</button>
        </div>
        <div id="weekly-batch" hidden>
          <h3>週間予定を一括登録</h3>
          <fieldset class="schedule-batch-days"><legend>登録する曜日</legend>
            <div class="schedule-entry-mode">${weekdayPresets.map(([label],index)=>`<button type="button" class="button outline small" data-weekly-preset="${index}">${label}</button>`).join('')}</div>
            <div class="schedule-batch-weekdays">${days.map(day=>`<label><input type="checkbox" value="${day}" data-weekly-day aria-label="${day}"><span aria-hidden="true">${day[0]}</span></label>`).join('')}</div>
          </fieldset>
          <div class="fields">${weeklyFields.slice(1).map(def=>field(def[0]==='memo'?[def[0],'メモ（任意）',...def.slice(2)]:def,'weekly-batch')).join('')}</div>
          <p class="muted">15分刻みを目安に入力できます。終了時間が開始時間より早い場合は翌日の終了として扱います。</p>
          <div id="weekly-batch-preview" class="paper schedule-batch-preview" role="status"></div>
          <div class="schedule-entry-mode">
            <button type="button" class="button primary" id="weekly-batch-submit" disabled>一括登録する</button>
            <button type="button" class="button outline" id="weekly-batch-cancel">キャンセル</button>
          </div>
        </div>
        <p id="weekly-total" class="selection-count" role="status"></p>
        <div class="schedule-week">${days.map((name,index)=>`<section class="paper schedule-day"><h3>${name}</h3><ul id="weekly-day-${index}"></ul></section>`).join('')}</div>
      </div></section>
      <section class="section" id="first-action"><div class="paper work-panel">
        ${heading('STEP 05','最初の作業を具体的に決めよう')}
        <p id="schedule-first-duration" class="selection-count"></p>
        <div class="fields">${firstFields.map(def=>field(def,'first')).join('')}</div>
        <p id="first-date-status" class="muted" role="status"></p>
      </div></section>
      <aside class="point"><span class="icon-tile">${icon('heart')}</span><div><h2>しおり's POINT</h2>
        <p>「副業を始めるなら、毎日何時間も勉強しないといけない」。そんなふうに考えていませんか？</p>
        <p>家事や育児、仕事をしながら、最初から何時間も時間をつくるのは大変ですよね。私は、今の生活の中で続けられそうな時間を見つけることが大切だと思っています。</p>
        <p>たとえば、使える30分で参考作品を見るなど、作業を一つ決めておくと取りかかりやすくなります。</p>
        <p>予定どおりにできない日は、別の時間に移したり、作業を短くしたりして調整してみてくださいね。</p>
      </div></aside>
      <section class="section" id="schedule-finish"><div class="paper work-panel">
        ${heading('CHECKLIST','学習の振り返り')}
        <p id="schedule-progress" class="selection-count" role="status"></p>
        ${completionChecklist(checkLabels,0,'schedule-completion')}
        <p id="schedule-celebration" class="celebration" role="status" hidden>時間づくりのワークが完了しました。決めた日時と作業を、メモやカレンダーに残しましょう。</p>
        <div class="result-copy"><button class="button outline" id="copy-schedule" type="button">私の副業スケジュールをコピーする</button>
        <p id="schedule-copy-status" class="muted" role="status"></p><textarea id="schedule-copy-fallback" rows="5" readonly hidden aria-label="手動でコピーする副業スケジュール"></textarea></div>
      </div></section>
      <section class="section next"><p class="eyebrow">NEXT RECIPE</p><h2>RECIPE04｜${recipes[3].title}</h2>
      <p>副業に使える時間が決まったら、次は何をどんな順番で進めるかを考えましょう。</p><p>30日間の行動計画を立て、実践しやすい形にしていきます。</p>
      <div class="button-row"><a class="button primary" href="./recipe04.html">RECIPE04へ進む</a><a class="button outline" href="./">HOMEに戻る</a></div></section>
    </div>
  </main>`;
}

const get = id => document.getElementById(id);
function listItems(node,items,fallback) {
  node.replaceChildren();
  for(const text of items.length?items:[fallback]){
    const li=document.createElement('li');
    li.textContent=text;
    node.append(li);
  }
}
function showHandoff(old,research) {
  const handoff=recipe02Handoff(old);
  const selected=research.selected==='' ? null : research.records[Number(research.selected)];
  const items=[
    ['最初に調べる仕事',handoff?.jobTitle],['選んだ理由',handoff?.reason],
    ['仕事選びで練習したい制作物',handoff?.practice],['リサーチで選んだ募集',selected?.title],
    ['案件リサーチで決めた制作物',research.practice.item],['練習するスキル',research.practice.skills||research.comparison.gap],['最初の30分でやること',research.practice.first30],
  ].filter(([,value])=>value?.trim());
  if(!items.length){
    get('schedule-handoff').textContent='前のレシピで記録した内容があると、ここに表示されます。このページから始めることもできます。';
    return;
  }
  const dl=document.createElement('dl');
  dl.className='research-summary';
  for (const [label,value] of items) {
    const dt=document.createElement('dt'),dd=document.createElement('dd');
    dt.textContent=label;dd.textContent=value;dl.append(dt,dd);
  }
  get('schedule-handoff').append(dl);
}

export function connectRecipe03(state,old,research,save) {
  showHandoff(old,research);
  const checklist=[...document.querySelectorAll('#schedule-finish [data-completion]')];
  const scopeData=(scope,index)=>scope==='routine'?state:index===''?state[scope]:state[scope][Number(index)];

  function refresh() {
    const {activity,sleep,gaps,rest}=dailySummary(state);
    const weekly=analyzeRows(state.weekly,true);
    const block=duration(state);
    const timeLabel=block??30;
    get('routine-status').textContent=state.wake&&state.wake===state.bed?'起床時間と就寝時間は異なる時刻を入力してください。':'';
    get('sleep-time').textContent=sleep===null?'起床・就寝時間を入力してください。':`${Math.floor(sleep/60)}時間${sleep%60}分`;
    get('rest-time').textContent=sleep===null?'起床・就寝時間を入力してください。':`${rest}分`;
    get('free-time').textContent=sleep===null?'起床・就寝時間を入力してください。':gaps.map(span=>timeRange(...span)).join('、')||'空いている時間帯はありません。';
    get('suggested-time').textContent=sleep===null?'起床・就寝時間を入れると候補が表示されます。':
      gaps.filter(([start,end])=>end-start>=timeLabel).slice(0,3).map(([start])=>timeRange(start,start+timeLabel)).join('、')||'選んだ長さで使える候補はありません。';
    get('custom-duration').hidden=state.reflection.duration!=='custom';
    get('duration-status').textContent=state.reflection.duration==='custom'&&block===null?'1〜720分の整数を入力してください。':'';
    get('schedule-first-duration').textContent=`最初の${timeLabel}分でやること`;
    get('first-date-status').textContent=get('first-date').validity.badInput?'日付を正しく入力してください。':'';

    const sorted=activity.entries.map((entry,index)=>({entry,row:state.daily[index]})).filter(({entry})=>entry.valid).sort((a,b)=>a.entry.from-b.entry.from);
    listItems(get('daily-timeline'),sorted.map(({entry,row})=>`${row.start}〜${entry.overnight?'翌':''}${row.end}　${row.name}${row.category?'（'+row.category+'）':''}${entry.overlap?'・重複あり':''}`),'予定を登録すると時系列で表示されます。');
    get('weekly-total').textContent=`合計 ${weekly.total}分／週${weekly.entries.some(entry=>entry.overlap)?'　重複する時間は1回分として計算しています。':''}`;
    for (const [dayIndex,name] of days.entries()) {
      const dailyPlans=weekly.entries.map((entry,index)=>({entry,row:state.weekly[index]})).filter(({entry,row})=>entry.valid&&row.weekday===name).sort((a,b)=>a.entry.from-b.entry.from);
      listItems(get('weekly-day-'+dayIndex),dailyPlans.map(({entry,row})=>`${row.start}〜${entry.overnight?'翌':''}${row.end}　${row.task}${row.memo?'（'+row.memo+'）':''}${entry.overlap?'・重複あり':''}`),'予定なし');
    }
    for (const [scope,analysis] of [['daily',activity],['weekly',weekly]]) {
      analysis.entries.forEach((entry,index)=>{
        const row=state[scope][index];
        const hasContents=Object.values(row).some(value=>value.trim());
        get(`${scope}-message-${index}`).textContent=entry.valid
          ? `${entry.duration}分${entry.overnight?'・翌日にまたがります':''}${entry.overlap?'・ほかの予定と重複しています':''}`
          : hasContents?'内容と開始・終了時間を入力してください。開始と終了が同じ時刻の予定は集計されません。':'';
      });
    }
    const checks=scheduleChecks(state);
    renderCompletion(checklist,checks);
    const progress=`${checks.filter(Boolean).length} / 4 完了`;
    if(get('schedule-progress').textContent!==progress)get('schedule-progress').textContent=progress;
    get('schedule-celebration').hidden=!checks.every(Boolean);
    get('copy-schedule').disabled=!formatSchedule(state);
    get('schedule-copy-status').textContent='';
    get('schedule-copy-fallback').hidden=true;
  }

  function bindFields(node) {
    node.querySelectorAll('[data-schedule-field]:not([data-schedule-scope="weekly-batch"])').forEach(control=>{
      const {scheduleField,scheduleScope,row}=control.dataset;
      const data=scopeData(scheduleScope,row);
      control.value=data[scheduleField];
      control.addEventListener(control.tagName==='SELECT'?'change':'input',()=>{
        data[scheduleField]=control.value;
        save(state);
        refresh();
      });
    });
  }

  function renderRows(scope) {
    const container=get(scope+'-rows');
    const defs=scope==='daily'?dailyFields:weeklyFields;
    container.innerHTML=state[scope].map((_,index)=>`<fieldset class="paper schedule-row"><legend>予定 ${index+1}</legend>
      <div class="fields">${defs.map(def=>field(def,scope,index)).join('')}</div>
      <p class="muted" id="${scope}-message-${index}"></p>
      <button class="button outline small" type="button" data-delete="${index}" aria-label="予定 ${index+1} を削除">削除</button></fieldset>`).join('');
    bindFields(container);
    container.querySelectorAll('[data-delete]').forEach(button=>button.addEventListener('click',()=>{
      state[scope].splice(Number(button.dataset.delete),1);
      save(state);
      renderRows(scope);
      refresh();
      document.querySelector(`[data-add="${scope}"]`).focus();
    }));
  }

  connectWeeklyBatch(state,()=>{
    save(state);
    renderRows('weekly');
    refresh();
  });
  bindFields(document);
  for(const scope of ['daily','weekly']){
    renderRows(scope);
    document.querySelector(`[data-add="${scope}"]`).addEventListener('click',()=>{
      state[scope].push(normalizeSchedule({[scope]:[{}]})[scope][0]);
      save(state);
      renderRows(scope);
      refresh();
      get(scope+'-rows').lastElementChild.querySelector('[data-schedule-field]').focus();
    });
  }
  document.querySelectorAll('[data-style]').forEach(control=>{
    control.checked=state.styles.includes(control.dataset.style);
    control.addEventListener('change',()=>{
      state.styles=[...document.querySelectorAll('[data-style]:checked')].map(item=>item.dataset.style);
      save(state);
      refresh();
    });
  });
  get('copy-schedule').addEventListener('click',async()=>{
    const text=formatSchedule(state);
    if(!text)return;
    try {
      await navigator.clipboard.writeText(text);
      get('schedule-copy-status').textContent='コピーしました';
    } catch {
      const fallback=get('schedule-copy-fallback');
      fallback.value=text;
      fallback.hidden=false;
      get('schedule-copy-status').textContent='自動でコピーできませんでした。下のテキストを選択してコピーしてください。';
      fallback.focus();
      fallback.select();
    }
  });
  refresh();
}

function connectWeeklyBatch(state,commit) {
  const panel=get('weekly-batch');
  const fields=[...panel.querySelectorAll('[data-schedule-field]')];
  const weekdays=[...panel.querySelectorAll('[data-weekly-day]')];
  const submit=get('weekly-batch-submit');
  const status=get('weekly-batch-status');
  const individualMode=get('weekly-individual-mode');
  const batchMode=get('weekly-batch-mode');
  const shortDays=rows=>rows.map(row=>row.weekday[0]).join('・');
  const timeLabel=row=>row.start+'〜'+(row.end<row.start?'翌':'')+row.end;
  const durationLabel=value=>value+'分'+(value>=60?'（'+Math.floor(value/60)+'時間'+(value%60?value%60+'分':'')+'）':'');

  function updatePreview(){
    const selected=weekdays.filter(input=>input.checked).map(input=>input.value);
    const draft=Object.fromEntries(fields.map(input=>[input.dataset.scheduleField,input.value.trim()]));
    const preview=previewWeeklyBatch(state.weekly,selected,draft);
    submit.disabled=!preview?.available.length;
    submit.textContent=preview?.conflicts.length&&preview.available.length?'重複する曜日を除いて登録する':'一括登録する';
    const lines=preview?[
      '選択した曜日：'+shortDays(preview.candidates),
      '時間：'+timeLabel(draft),
      '取り組む内容：'+draft.task,
      ...(draft.memo?['メモ：'+draft.memo]:[]),
      '1回の作業時間：'+durationLabel(preview.duration),
      '選択した曜日の合計：'+durationLabel(preview.total),
      ...preview.conflicts.map(row=>row.weekday+'の'+timeLabel(row)+'に、すでに予定があります。'),
      ...(preview.conflicts.length?[preview.available.length?'登録できる曜日：'+shortDays(preview.available):'登録できる曜日がありません。曜日や時間を調整してください。']:[]),
      '登録後の週間合計：'+durationLabel(preview.resultTotal),
    ]:['曜日、異なる開始・終了時間、取り組む内容を入力すると、ここで登録内容を確認できます。'];
    get('weekly-batch-preview').replaceChildren(...lines.map(text=>{
      const line=document.createElement('p');
      line.textContent=text;
      return line;
    }));
    return preview;
  }

  function showBatch(show){
    panel.hidden=!show;
    get('weekly-individual').hidden=show;
    individualMode.setAttribute('aria-pressed',!show);
    batchMode.setAttribute('aria-pressed',show);
    if(show)updatePreview();
  }

  function clearBatch(){
    weekdays.forEach(input=>{input.checked=false;});
    fields.forEach(input=>{input.value='';});
    showBatch(false);
    individualMode.focus();
  }

  individualMode.addEventListener('click',()=>showBatch(false));
  batchMode.addEventListener('click',()=>{status.textContent='';showBatch(true);});
  panel.querySelectorAll('[data-weekly-preset]').forEach(button=>button.addEventListener('click',()=>{
    const selected=weekdayPresets[Number(button.dataset.weeklyPreset)][1];
    weekdays.forEach(input=>{input.checked=selected.includes(input.value);});
    updatePreview();
  }));
  weekdays.forEach(input=>input.addEventListener('change',updatePreview));
  fields.forEach(input=>input.addEventListener('input',updatePreview));
  get('weekly-batch-cancel').addEventListener('click',clearBatch);
  submit.addEventListener('click',()=>{
    const preview=updatePreview();
    if(!preview?.available.length)return;
    state.weekly.push(...preview.available);
    commit();
    clearBatch();
    status.textContent=shortDays(preview.available)+'に'+preview.available.length+'件の予定を追加しました。';
  });
}
