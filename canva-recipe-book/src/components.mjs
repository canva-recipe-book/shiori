import {site} from './recipes.mjs';

export function consultationButton(label) {
  return `<a class="button primary" href="${site.consultationUrl}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

const icons = {
  book:'<path d="M12 6c-3-2-6-3-10-2v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v14"/>',
  heart:'<path d="M20.8 5.8a5 5 0 0 0-7.1 0L12 7.5l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.1a5 5 0 0 0 0-7.1z"/>',
  sparkle:'<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 5 5"/>',
  folder:'<path d="M3 7V5h7l2 3h9v12H3z"/>',
  slides:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21l4-4 4 4m-9-8 3-3 3 2 4-4"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1"/>',
  message:'<path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 10h10"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  play:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  megaphone:'<path d="M3 9h6l10-4v14l-10-4H3zM6 15l2 5h3l-2-5"/>',
  file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M8 13h8m-8 4h8"/>',
  pencil:'<path d="m4 16 12-12 4 4-12 12-5 1zM14 6l4 4"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
};

export function icon(name, size=22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function frame(recipe) {
  return `<a class="skip" href="#main">本文へ移動</a>
    <header class="masthead"><div class="wrap header-inner">
      <a class="brand" href="./" aria-label="ホームへ"><span class="brand-mark">${icon('book',19)}</span><span>Shiori’s <strong>Recipe Book</strong></span></a>
      <nav aria-label="メインメニュー">
        <a href="./" ${recipe ? '' : 'aria-current="page"'}>HOME</a>
        <a href="./#recipes">レシピ一覧</a>
      </nav>
    </div></header>`;
}

export function footer() {
  return `<footer class="footer"><div class="wrap"><p class="eyebrow">${site.english}</p><p>この教材は学習・実践をサポートするものであり、案件獲得や収入を保証するものではありません。</p><small>© SHIORI</small></div></footer>`;
}

export function heading(label,title,id='') {
  return `<div class="section-head"><p class="eyebrow">${label}</p><h2 ${id ? `id="${id}"` : ''}>${title}</h2></div>`;
}

export function illustration(extra='') {
  return `<div class="illustration ${extra}" aria-hidden="true"><span class="art-star">${icon('sparkle',35)}</span><img width="900" height="675" src="${site.illustration}" alt=""><span class="art-heart">${icon('heart',23)}</span></div>`;
}

export function completionChecklist(labels, manualCount = 0, idPrefix = 'completion-item') {
  return `<div class="check-list completion-checklist"><ul>${labels.map((label,index)=>{
    const id = typeof idPrefix==='function'?idPrefix(index):`${idPrefix}-${index}`;
    const manual = Array.isArray(manualCount) ? manualCount.includes(index) : index < manualCount;
    return `<li><label for="${id}">
      <input id="${id}" type="checkbox" data-completion="${index}" ${manual?`data-read="${index}"`:`disabled aria-describedby="${id}-hint"`}>
      <span class="completion-text"><span>${label}</span>${manual?'':`<small id="${id}-hint">入力内容から自動判定</small>`}</span>
      <span class="check-state" aria-hidden="true"></span>
    </label></li>`;
  }).join('')}</ul></div>`;
}

export function renderCompletion(items, checks) {
  items.forEach((input,index)=>{
    input.checked = checks[index];
    const row = input.closest('li');
    row.classList.toggle('is-done',checks[index]);
    row.querySelector('.check-state').textContent = checks[index] ? '完了' : '未完了';
  });
}
