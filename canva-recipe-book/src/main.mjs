import {frame,footer} from './components.mjs';
import {home} from './home.mjs';
import {coursePage,mountCourse,revealCourseTarget,updateCourse} from './course.mjs';
import {backupCourse} from './course-state.mjs';
import {recipes} from './recipes.mjs';
import {connectRecipe} from './recipe01.mjs';
import {connectRecipe02} from './recipe02.mjs';
import {connectRecipe03} from './recipe03.mjs';
import {connectRecipe04} from './recipe04.mjs';
import {connectPractice} from './recipe05.mjs';
import {actionKey,readAction,saveAction,priorNotes} from './action-plan.mjs';
import {researchKey,readResearch,writeResearch} from './research.mjs';
import {scheduleKey,readSchedule,saveSchedule} from './schedule.mjs';
import {key,readState,writeState} from './state.mjs';
import {practiceKey,readPractice,savePractice} from './practice.mjs';

import {connectPortfolio} from './lesson-portfolio.mjs';
import {portfolioKey,readPortfolio,savePortfolio} from './portfolio.mjs';
import {connectSales} from './lesson-sales.mjs';
import {readSales,salesKey,saveSales} from './sales.mjs';
import {connectClientWork} from './lesson-client-work.mjs';
import {clientWorkKey,readClientWork,saveClientWork} from './client-work.mjs';
import {readReferenceImages} from './reference-images.mjs';

import {connectCalendar} from './lesson-calendar.mjs';
import {calendarKey,readCalendar,saveCalendar} from './calendar-export.mjs';

const index=recipes.findIndex(recipe=>recipe.id===document.body.dataset.lesson);
const storage=()=>window.localStorage;
const app=document.querySelector('#app');

async function render(){
  const referenceImages=index<0||index===2?await readReferenceImages():null;
  const main=readState(storage);
  const research=readResearch(storage);
  const schedule=readSchedule(storage,research.state.practice.first30);
  const notes=()=>priorNotes(main.state,research.state,schedule.state);
  const action=readAction(storage,notes(),schedule.state);
  const practice=readPractice(storage);
  const portfolio=readPortfolio(storage);
  const sales=readSales(storage);
  const clientWork=readClientWork(storage);
  const calendar=index===1?readCalendar(storage):null;
  const readable=new Map([
    [calendarKey,calendar?.available],
    [key,main.available],[researchKey,research.available],[scheduleKey,schedule.available],[actionKey,action.available],
    [practiceKey,practice.available],[portfolioKey,portfolio.available],[salesKey,sales.available],[clientWorkKey,clientWork.available],
  ]);
  const data={main:main.state,research:research.state,schedule:schedule.state,action:action.state};
  const content=index<0?home(data.main,data.research,data.schedule,data.action,practice.state,referenceImages.files,portfolio.state,sales.state,clientWork.state):coursePage(index);
  app.innerHTML=frame(index>=0)+'<p id="storage-warning" class="storage-warning" role="status" hidden></p>'+content+footer();
  const warning=document.getElementById('storage-warning');
  function showWarning(message){
    warning.textContent=message;
    warning.hidden=!message;
  }
  // Keep the original record when decoding failed or another tab changed it.
  function writer(storageKey,write,onChange){
    let previous;
    try{previous=storage().getItem(storageKey);}catch{ /* storage may be unavailable */ }
    return next=>{
      if(readable.get(storageKey)===false){
        showWarning('元の保存内容を読み込めなかったため、上書きを止めました。入力した文章はコピーして控え、HOMEから元のデータをバックアップできます。');
        onChange?.(next);
        return false;
      }
      let saved=false;
      try{
        if(storage().getItem(storageKey)!==previous){
          showWarning('別の画面で保存内容が更新されました。入力を控えてから、このページを再読み込みしてください。');
          onChange?.(next);
          return false;
        }
        if(!write(storage,next))throw new Error('Storage unavailable');
        previous=storage().getItem(storageKey);
        showWarning('');
        saved=true;
      }catch{
        showWarning('このブラウザに保存できません。再読み込みの前に、入力内容をメモしておいてください。');
      }
      onChange?.(next);
      return saved;
    };
  }
  const refresh=()=>updateCourse(index,data);
  if(index>=0)mountCourse(index);
  if(index===0){
    const refreshResearch=connectRecipe02(data.research,data.main,writer(researchKey,writeResearch,refresh));
    connectRecipe(data.main,writer(key,writeState,next=>{data.main=next;refreshResearch(next);refresh();}));
  }else if(index===1){
    const refreshCalendar=connectCalendar(calendar.state,data.schedule,data.action,writer(calendarKey,saveCalendar));
    const refreshAction=connectRecipe04(data.action,notes(),data.schedule,writer(actionKey,saveAction,()=>{refreshCalendar();refresh();}));
    connectRecipe03(data.schedule,data.main,data.research,writer(scheduleKey,saveSchedule,()=>{refreshAction(notes());refreshCalendar();refresh();}));
  }else if(index===2){
    connectPractice(practice.state,{main:data.main,research:data.research,notes:notes(),action:data.action},writer(practiceKey,savePractice),referenceImages);
  }else if(index===3){
    connectPortfolio(portfolio.state,{practice:practice.state,main:data.main,notes:notes()},writer(portfolioKey,savePortfolio));
  }else if(index===4){
    connectSales(sales.state,{research:research.state,practice:practice.state,portfolio:portfolio.state},writer(salesKey,saveSales));
  }else if(index===5){
    connectClientWork(clientWork.state,sales.state,writer(clientWorkKey,saveClientWork));
  }else if(index<0){
    document.getElementById('course-backup').addEventListener('click',()=>{
      const status=document.getElementById('course-backup-status');
      status.hidden=false;
      try{
        const backup=backupCourse(storage);
        const url=URL.createObjectURL(new Blob([backup],{type:'application/json'}));
        const link=document.createElement('a');
        link.href=url;
        link.download='canva-recipe-book-backup.json';
        link.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
        status.textContent='このブラウザのレシピ保存データをファイルに書き出しました。';
      }catch{status.textContent='保存データを読み込めませんでした。';}
    });
  }
  if(index===0||index===1)updateCourse(index,data,true);
  const reads=index===0?[main,research]:index===1?[schedule,action,calendar]:index===2?[practice]:index===3?[portfolio]:index===4?[sales]:index===5?[clientWork]:[];
  if(reads.some(result=>!result.available))showWarning('保存内容を読み込めませんでした。HOMEから保存データをバックアップできます。');
}

function showHash(){
  let id;
  try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  if(id)revealCourseTarget(document.getElementById(id));
}
render().then(()=>requestAnimationFrame(showHash));
window.addEventListener('hashchange',showHash);
window.addEventListener('pageshow',async event=>{
  if(event.persisted){
    const opened=[...document.querySelectorAll('.course-step[open]')].map(step=>step.id);
    await render();
    opened.forEach(id=>revealCourseTarget(document.getElementById(id),false));
    showHash();
  }
});
app.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link)revealCourseTarget(document.getElementById(link.hash.slice(1)),false);
});
