import {site, stages, recipes} from './recipes.mjs';
import {icon, heading, illustration} from './components.mjs';
import {courseProgress} from './course-state.mjs';

const firstRecipe = recipes[0];

function recipeCard(recipe, done) {
  return `<article class="recipe-card ${recipe.status==='ready' ? 'available' : ''}">
    <div class="card-top"><span class="icon-tile">${icon(recipe.icon,18)}</span><p class="eyebrow">RECIPE ${recipe.id}</p>
      <span class="card-status">${recipe.status==='ready' ? (done ? '完了済み' : '未完了') : recipe.status==='partial' ? '一部準備中' : '準備中'}</span></div>
    <h4>${recipe.title}</h4>
    <p class="card-description">${recipe.description}</p>
    <a class="button small ${recipe.status==='ready'?'primary':'outline'}" href="${recipe.href}">${recipe.status==='ready'?'レシピを見る':'内容を見る'}</a>
  </article>`;
}

export function home(state,research,schedule,action,practice,referenceImages,portfolio,sales,clientWork) {
  const finished=courseProgress({main:state,research,schedule,action,practice,referenceImages,portfolio,sales,clientWork});
  const count=Object.values(finished).filter(Boolean).length;
  const percentage=Math.round(count/recipes.length*100);
  const resume=recipes.find(recipe=>recipe.status==='ready'&&!finished[recipe.id])??recipes[5];
  return `<main id="main" class="home-page">
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy"><p class="eyebrow intro-label">${site.english}</p>
          <h1>しおりの<span>Canva副業</span><br>レシピBOOK</h1>
          <p class="hero-tagline">未経験から、初案件への一歩を。</p>
          <p class="hero-description">仕事探しから制作、応募、クライアント対応まで。<br>6つの実践レシピで、Canva副業の基本を学びましょう。</p>
          <a class="button primary" href="${firstRecipe.href}">レシピを始める</a>
        </div>
        ${illustration()}
      </div>
    </section>
    <section class="wrap section message-section">
      <div class="message-icon">${icon('heart',38)}</div>
      <div>${heading('MESSAGE','はじめまして、しおりです')}
        <p>こんにちは。3児の母、しおりです。</p>
        <p>私自身、デザイン未経験からCanvaを使った仕事に挑戦しました。最初は、何から始めればいいのか分からず、不安になることもありました。</p>
        <p>でも、少しずつ学んで実践することで、働き方の選択肢を広げることができました。</p>
        <p>このレシピBOOKには、私自身の経験や、デザインスクールで受講生を支える中で大切にしていることをまとめました。</p>
        <p>まとまった時間が取れない日は、気になる項目を一つ読むところから始めましょう。</p>
      </div>
    </section>
    <section class="how-section"><div class="wrap section">
      ${heading('HOW TO USE','このレシピBOOKの使い方')}
      <div class="step-grid">${[
        ['book','レシピを読む','気になる仕事や、次に試すことを知る。'],
        ['pencil','実際にやってみる','ワークやテンプレートを使って手を動かす。'],
        ['check','完了した項目を確認する','できたことを記録して、次の一歩へ進む。'],
      ].map(([symbol,title,copy], i) => `<article class="step-card"><span class="icon-tile">${icon(symbol,18)}</span><div><p class="eyebrow">STEP 0${i+1}</p><h3>${title}</h3><p class="step-copy">${copy}</p></div></article>`).join('')}</div>
    </div></section>
    <section class="wrap section" id="progress">
      <div class="progress-card">
        ${heading('MY PROGRESS','学習の進捗','progress-title')}
        <div class="progress-meta"><div><p class="progress-caption">完了したレシピ</p><span><b>${count}</b> / ${recipes.length} 完了</span></div><strong aria-label="達成率 ${percentage}パーセント">${percentage}%</strong></div>
        <progress value="${count}" max="${recipes.length}" aria-labelledby="progress-title"></progress>
        <p class="save-copy">選んだ仕事、ワークの回答、完了チェックはこのブラウザに保存されます。端末間の自動同期はありません。</p>
        <p class="save-copy">サイトデータを消去する前に、バックアップで文章を保存できます。画像はバックアップの対象外です。</p>
        <a class="button outline" href="${resume.href}">${count===recipes.length?'最後のレシピを見直す':'続きから再開する'}</a>
        ${count===recipes.length?`<div class="celebration" id="course-graduation"><strong>全6レシピ完了。お疲れさまでした。</strong><p>Canva副業の仕事探しから、制作・応募・クライアント対応まで、基本の流れを一通り学びました。</p><p>ここで整理した内容を、これからの行動に活かしていきましょう。</p></div>`:''}
        <button class="button outline" type="button" id="course-backup">保存データをバックアップ</button>
        <p hidden id="course-backup-status" class="save-copy" role="status"></p>
      </div>
    </section>
    <section class="wrap section catalog" id="recipes">
      ${heading('THE RECIPE INDEX','6つのレシピ')}
      <p>自分に合う仕事を見つけるところから始めましょう。制作、応募、納品まで、順に練習できます。</p>
      <div class="course-stages">${stages.map(stage => `<section class="stage"><div class="stage-title"><span class="eyebrow">STAGE ${stage.id}</span><h3>${stage.title}</h3></div>
        <div class="recipe-grid">${recipes.filter(recipe=>recipe.stage===stage.id).map(recipe=>recipeCard(recipe,finished[recipe.id])).join('')}</div>
      </section>`).join('')}</div>
    </section>
    <section class="wrap section"><div class="consult">
      ${icon('message',34)}<h2>一人で進めるのが不安な方へ</h2><p>自分に合う働き方や、何から始めたらいいかを相談したい方へ。<br>無料個別相談のご案内です。</p>
      ${site.consultationUrl ? `<a class="button primary" href="${site.consultationUrl}">無料個別相談について見る</a>` : '<button type="button" class="button" disabled>無料個別相談について見る</button><p class="muted">相談のご案内は準備中です。</p>'}
    </div></section>
  </main>`;
}
