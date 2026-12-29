import {consultationButton,heading,illustration} from './components.mjs';
import {recipes} from './recipes.mjs';
import {recipe01Checks} from './state.mjs';
import {researchChecks,hasText} from './research.mjs';
import {scheduleChecks} from './schedule.mjs';
import {actionChecks} from './action-plan.mjs';
import {courseProgress} from './course-state.mjs';
import {recipe01} from './recipe01.mjs';
import {recipe02} from './recipe02.mjs';
import {recipe03} from './recipe03.mjs';
import {recipe04} from './recipe04.mjs';
import {recipe05} from './recipe05.mjs';

import {portfolioLesson,portfolioSteps} from './lesson-portfolio.mjs';

import {salesLesson} from './lesson-sales.mjs';
import {salesStepIds,salesSteps} from './sales.mjs';

import {clientWorkLesson} from './lesson-client-work.mjs';
import {clientSteps} from './client-work.mjs';

import {calendarLesson} from './lesson-calendar.mjs';

const steps=[
  ['Canvaでできる仕事を知る','実際の募集案件を探す','募集案件を3件記録する','案件を比較する','次に練習する制作物を決める'],
  ['1日の時間の使い方を振り返る','副業に使える時間を見つける','週間スケジュールを作る','30日後の目標を設定する','30日間の行動計画を作る','振り返りと計画の調整'],
  ['制作依頼を理解する','参考デザインをリサーチする','参考画像を使ってAIでデザインを作る','AIのデザインを確認・修正する','Canvaで仕上げる','完成作品をチェックする'],
  portfolioSteps,
  salesSteps,
  clientSteps,
];
const goals=[
  'Canvaでできる仕事を知り、実際の募集を比べて、最初に練習する制作物を決めましょう。',
  '普段の予定を振り返り、自分の生活に合う30日間の行動計画を立てましょう。',
  '参考画像からAIでデザイン案を作り、確認・修正してからCanvaで編集できる作品に仕上げます。',
  '経験と作品を整理し、応募先に伝わるポートフォリオとプロフィールを作ります。',
  'リサーチした案件をもとに応募先を選び、相手に合わせた応募文を作ります。応募の準備やその後の行動も記録します。',
  '依頼を受けた場面を想定し、条件の確認、制作中の連絡、納品後の振り返りを練習します。',
];
const workLinks=['#practice-brief','#practice-research','#practice-generate','#practice-revise','#practice-create','#practice-review'];

function nextBlock(index){
  const next=recipes[index+1];
  return `<section class="section next">${next?`<p class="eyebrow">NEXT RECIPE</p><h2>RECIPE${next.id}｜${next.title}</h2>`:'<h2>レシピ一覧</h2>'}
    ${index===3?`<p>ポートフォリオとプロフィールの準備が整ったら、次は実際の案件応募に進みましょう。募集内容を読み解き、企業に伝わる応募文を作成していきます。</p>`:''}
    ${index===4?'<p>応募後に企業から連絡が来たら、ヒアリングや制作条件の確認に進みます。次のレシピでは、クライアントとのやり取りから納品、継続依頼につながる対応までを学びます。</p>':''}
    <div class="button-row">${next?`<a class="button primary" href="${next.href}">RECIPE${next.id}へ進む</a>`:''}<a class="button outline" href="./">HOMEに戻る</a></div>
  </section>`;
}

export function coursePage(index){
  const recipe=recipes[index];
  const hasCombinedChecks=index<2;
  return `<main id="main" class="research-page course-page ${index===1?'schedule-page action-page':''}">
    <section class="hero lesson-hero"><div class="wrap hero-grid"><div class="hero-copy">
      <p class="eyebrow intro-label">RECIPE ${recipe.id}</p><h1>${recipe.title}</h1>
      ${index===3?'<p class="hero-tagline">あなたの経験と作品を、仕事につながる「伝わる形」に。</p>':''}
      ${index===4?'<p class="hero-tagline">企業の目的を理解し、自分の強みが伝わる応募へ。</p>':''}
      ${index===5?'<p class="hero-tagline">初めてのクライアント対応を、安心して進めるために。</p>':''}
      </div>${illustration('lesson-art')}</div></section>
    <div class="wrap lesson-shell course-shell">
      <section class="section">
        ${heading('GOAL','このレシピのゴール')}<p>${goals[index]}</p>
        ${recipe.status!=='ready'?`<p class="selection-count">準備中。公開予定のSTEPを確認できます。</p>`:''}
        <ol class="course-overview">${steps[index].map((title,i)=>{
          const href=hasCombinedChecks?'#step-0'+(i+1):index===2?workLinks[i]:index===3?'#portfolio-step-'+(i+1):index===4?'#'+salesStepIds[i]:index===5?'#client-step-'+(i+1):null;
          return `<li>${href?`<a href="${href}">${title}</a>`:title}${!href?' <span class="muted">準備中</span>':''}</li>`;
        }).join('')}</ol>
      </section>
      ${index===1?'<div class="wrap"><a href="#calendar-export">Googleカレンダー用の書き出しへ</a></div>':''}
      <div id="course-content"></div>
      ${index===1?calendarLesson():''}
      ${hasCombinedChecks?`<section class="section" id="course-finish">${heading('CHECKLIST','レシピの最終チェック')}
      <p id="course-status" class="selection-count" role="status"></p><ul id="course-incomplete"></ul><div id="course-checks"></div></section>`:''}
      ${nextBlock(index)}
      <aside class="consult" aria-label="無料個別相談">
        <p>「一人ではなかなか進められない」「自分に合った進め方を相談したい」という方は、無料個別相談も活用してくださいね。</p>
        ${consultationButton('無料個別相談を申し込む')}
      </aside>
    </div>
  </main>`;
}

function extract(render){
  const template=document.createElement('template');
  template.innerHTML=render();
  return template.content;
}

function mountSteps(index,groups,checks){
  const target=document.getElementById('course-content');
  groups.forEach((nodes,i)=>{
    const details=document.createElement('details');
    details.className='paper course-step';
    details.id='step-0'+(i+1);
    const summary=document.createElement('summary');
    const title=document.createElement('span');
    title.textContent='STEP 0'+(i+1)+'｜'+steps[index][i];
    const status=document.createElement('span');
    status.className='course-step-status';
    summary.append(title,status);
    const body=document.createElement('div');
    body.className='course-step-body';
    for(const node of nodes){
      // The step number belongs to the new lesson outline.
      const label=node.querySelector(':scope > .section-head > .eyebrow, :scope > .work-panel > .section-head > .eyebrow');
      if(label?.textContent.startsWith('STEP '))label.remove();
      body.append(node);
    }
    const next=document.createElement('a');
    next.className='button outline';
    next.href=i===groups.length-1?'#course-finish':'#step-0'+(i+2);
    next.textContent=i===groups.length-1?'最終チェックへ':'次のSTEPへ';
    body.append(next);
    details.append(summary,body);
    target.append(details);
  });
  document.getElementById('course-checks').append(...checks);
}

const select=(source,...ids)=>ids.map(id=>source.querySelector('#'+id));
const intro=source=>source.querySelector('.lesson-shell > .research-intro, .lesson-shell > .lesson-intro');

export function mountCourse(index){
  if(index===0){
    const jobs=extract(recipe01),research=extract(recipe02);
    mountSteps(index,[
      [intro(jobs),...select(jobs,'jobs','favorites','experience','first-job'),jobs.querySelector('.point')],
      [research.querySelector('#research-handoff').closest('section'),intro(research),...select(research,'search-jobs','read-jobs','research-safety')],
      select(research,'record-jobs'),select(research,'compare-jobs'),
      [...select(research,'practice-job'),research.querySelector('.point')],
    ],[...select(jobs,'finish'),...select(research,'research-finish')]);
    document.getElementById('main').append(jobs.querySelector('#sample-dialog'));
  }else if(index===1){
    const schedule=extract(recipe03),action=extract(recipe04);
    mountSteps(index,[
      [intro(schedule),...select(schedule,'daily-time')],
      select(schedule,'find-time','work-style'),
      [...select(schedule,'weekly-plan','first-action'),schedule.querySelector('.point')],
      [intro(action),action.querySelector('#action-handoff').closest('section'),action.querySelector('.action-phases').closest('section'),...select(action,'action-aim')],
      select(action,'action-pace','action-create','action-calendar'),
      [...select(action,'action-review','action-export'),action.querySelector('.point')],
    ],[...select(schedule,'schedule-finish'),...select(action,'action-finish')]);
  }else if(index===2){
    const practice=extract(recipe05).querySelector('.lesson-shell');
    practice.querySelector('.next').remove();
    document.getElementById('course-content').classList.add('practice-page');
    document.getElementById('course-content').append(...practice.children);
  }else if(index===3){
    document.getElementById('course-content').innerHTML=portfolioLesson();
  }else if(index===4){
    document.getElementById('course-content').innerHTML=salesLesson();
  }else if(index===5){
    document.getElementById('course-content').innerHTML=clientWorkLesson();
  }
}

export function updateCourse(index,data,initial=false){
  const {main,research,schedule,action}=data;
  const job=recipe01Checks(main),market=researchChecks(research);
  const timing=scheduleChecks(schedule),plan=actionChecks(action);
  const states=index===0?[
    [job.every(Boolean),job.some(Boolean)||main.openedJobs.length>0||main.favorites.length>0||Object.values(main.answers).some(hasText)],
    [market[0]&&market[1],market[0]||market[1]||!!research.keywordJob],
    [market[2],research.records.some(row=>Object.values(row).some(hasText))],
    [market[3],research.selected!==''||Object.values(research.comparison).some(hasText)],
    [market[4],Object.values(research.practice).some(hasText)],
  ]:[
    [timing[0],schedule.daily.length>0||!!schedule.wake||!!schedule.bed],
    [timing[1],schedule.styles.length>0||Object.values(schedule.reflection).some(hasText)],
    [timing[2]&&timing[3],schedule.weekly.length>0||Object.values(schedule.first).some(hasText)],
    [plan[0],action.goals.length>0||Object.values(action.objective).some(hasText)],
    [plan[1]&&plan[2]&&plan[3],!!action.date||!!action.plan],
    [plan[4],action.reviews.some(row=>row.some(hasText))],
  ];
  const panels=[...document.querySelectorAll('.course-step')];
  for(const [i,[done,started]] of states.entries()){
    panels[i].querySelector('.course-step-status').textContent=done?'完了':started?'進行中':'未着手';
  }
  if(initial&&!location.hash){
    const next=states.findIndex(([done])=>!done);
    if(next>=0)panels[next].open=true;
  }
  const id=recipes[index].id;
  const complete=courseProgress(data)[id];
  const count=(index===0?[...job,...market]:[...timing,...plan]).filter(Boolean).length;
  document.getElementById('course-status').textContent=complete?'学習完了':count+' / 9 完了';
  const incomplete=document.getElementById('course-incomplete');
  incomplete.replaceChildren();
  for(const [i,[done]] of states.entries()){
    if(done)continue;
    const li=document.createElement('li'),link=document.createElement('a');
    link.href='#step-0'+(i+1);
    link.textContent=steps[index][i];
    li.append(link);
    incomplete.append(li);
  }
}

export function revealCourseTarget(target,scroll=true){
  if(!target)return;
  for(let node=target;node;node=node.parentElement){
    if(node instanceof HTMLDetailsElement)node.open=true;
  }
  if(scroll)target.scrollIntoView();
}
