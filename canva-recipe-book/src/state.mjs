import {jobs} from './jobs.mjs';

export const key = 'shiori-canva-recipe-book:v1';
export const questionIds = ['roles','requests','daily','interests'];
export const planIds = ['reason','practice','research'];
const jobIds = new Set(jobs.map(job => job.id));

export function normalize(raw = {}) {
  raw = raw && typeof raw === 'object' ? raw : {};
  const favorites = Array.isArray(raw.favorites)
    ? [...new Set(raw.favorites.filter(id => jobIds.has(id)))].slice(0,3) : [];
  const fields = (source, ids) => Object.fromEntries(ids.map(id => [
    id, typeof source?.[id] === 'string' ? source[id].slice(0,2000) : '',
  ]));
  return {
    ...raw,
    favorites,
    first: favorites.includes(raw.first) ? raw.first : '',
    answers: {...raw.answers,...fields(raw.answers,questionIds)},
    plan: {...raw.plan,...fields(raw.plan,planIds)},
    checks: Array.from({length:4}, (_, i) => raw.checks?.[i] === true),
    openedJobs: Array.isArray(raw.openedJobs) ? [...new Set(raw.openedJobs.filter(id => jobIds.has(id)))] : [],
  };
}
export function recipe01Checks(state) {
  const hasThree = state.favorites.length === 3;
  return [
    state.openedJobs.length === jobs.length,
    hasThree,
    questionIds.every(id => state.answers[id].trim() !== ''),
    hasThree && state.favorites.includes(state.first),
  ];
}
export const completed = state => recipe01Checks(state).every(Boolean);

export function recipe02Handoff(state) {
  const job = jobs.find(item => item.id === state.first);
  return job && state.favorites.includes(job.id)
    ? {jobId:job.id, jobTitle:job.title, reason:state.plan.reason, practice:state.plan.practice, research:state.plan.research}
    : null;
}

export function toggleFavorite(state, id) {
  if (!jobIds.has(id)) return state;
  if (state.favorites.includes(id)) {
    const firstRemoved = state.first === id;
    return {...state, favorites: state.favorites.filter(value => value !== id),
      first: firstRemoved ? '' : state.first};
  }
  if (state.favorites.length === 3) return state;
  return {...state, favorites: [...state.favorites,id]};
}

export function readState(getStorage) {
  try {
    return {state:normalize(JSON.parse(getStorage().getItem(key) ?? '{}')), available:true};
  } catch {
    return {state:normalize(),available:false};
  }
}

export function writeState(getStorage,state) {
  try {
    getStorage().setItem(key,JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
