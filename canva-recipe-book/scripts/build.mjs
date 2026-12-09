import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { site } from '../src/recipes.mjs';
import { samples } from '../src/samples.mjs';

const project = new URL('../', import.meta.url);
const output = new URL('dist/', project);
const sources = ['components','course','course-state','legacy-route','home','jobs','main','recipe01','recipe02','recipe03','recipe04','recipe05','practice','portfolio','portfolio-images','lesson-portfolio','sales','lesson-sales','crowd-profile','lesson-crowd-profile','client-work','lesson-client-work','ai-design','reference-images','action-plan','calendar-export','calendar-assist','lesson-calendar','schedule','research','recipes','samples','state'];
for (const name of sources) {
  const source = fileURLToPath(new URL(`src/${name}.mjs`,project));
  const check = spawnSync(process.execPath,['--check',source],{stdio:'inherit'});
  if (check.status !== 0) process.exit(check.status ?? 1);
}
await mkdir(output,{recursive:true});
const pages = (prefix,count) => Array.from({length:count},(_,i)=>prefix+String(i+1).padStart(2,'0')+'.html');
const htmlFiles = ['index.html',...pages('lesson',6),...pages('recipe',13)];
const moduleFiles = sources.map(name=>`src/${name}.mjs`);
const stylesheet = 'src/style.css';
const files = [...htmlFiles,...moduleFiles,stylesheet];
const contents = await Promise.all(files.map(file=>readFile(new URL(file,project),'utf8')));
const hash = createHash('sha256');
for (const content of contents) hash.update(content);
const version = hash.digest('hex').slice(0,12);

// Version both entry points and internal imports so a new page cannot mix builds.
const versionedPath = /(['"])(\.\/(?:src\/)?[a-z0-9-]+\.(?:mjs|css))\1/g;
// Only include the image files referenced by the current site.
const assets = [site.illustration,...samples.flatMap(sample=>sample.pages.map(page=>page.src))];
await Promise.all([...new Set(assets)].map(async path=>{
  const target = new URL(path,output);
  await mkdir(new URL('.',target),{recursive:true});
  await cp(new URL(path,project),target);
}));
await mkdir(new URL('src/',output),{recursive:true});
await Promise.all(files.map((file,index)=>writeFile(new URL(file,output),
  contents[index].replace(versionedPath,(_,quote,path)=>`${quote}${path}?v=${version}${quote}`))));
await writeFile(new URL('.nojekyll',output),'');
console.log('dist に静的サイトを生成しました。');
