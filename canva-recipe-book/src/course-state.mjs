import {completed,key} from './state.mjs';
import {researchCompleted,researchKey} from './research.mjs';
import {scheduleCompleted,scheduleKey} from './schedule.mjs';
import {actionCompleted,actionKey} from './action-plan.mjs';
import {practiceCompleted,practiceKey} from './practice.mjs';

import {portfolioCompleted,portfolioKey} from './portfolio.mjs';

import {salesCompleted,salesKey} from './sales.mjs';

import {clientWorkCompleted,clientWorkKey} from './client-work.mjs';

import {calendarKey} from './calendar-export.mjs';

export const storageKeys=[key,researchKey,scheduleKey,actionKey,practiceKey,portfolioKey,salesKey,clientWorkKey,calendarKey];

export function courseProgress({main,research,schedule,action,practice,referenceImages,portfolio,sales,clientWork}){
  return {
    '01':completed(main)&&researchCompleted(research),
    '02':scheduleCompleted(schedule)&&actionCompleted(action),
    '03':practiceCompleted(practice,referenceImages),'04':portfolioCompleted(portfolio),'05':salesCompleted(sales),'06':clientWorkCompleted(clientWork),
  };
}

export function backupCourse(storage){
  return JSON.stringify({
    format:'shiori-canva-recipe-book-backup-v1',
    exportedAt:new Date().toISOString(),
    localStorage:Object.fromEntries(storageKeys.flatMap(key=>{
      const value=storage().getItem(key);
      return value===null?[]:[[key,value]];
    })),
  },null,2);
}
