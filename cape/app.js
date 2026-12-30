'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, key => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[key]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
  pause:'<path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" stroke="none"/>',
  play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
  expand:'<path d="M3.5 9v-5.5H9M15 3.5h5.5V9M20.5 15v5.5H15M9 20.5H3.5V15"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  list:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  down:'<path d="M12 2v19m-7-7 7 7 7-7"/>',
  film:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3z"/>',
  cite:'<path d="M5 7h5v6l-3 4H5l2-4H5zm10 0h5v6l-3 4h-2l2-4h-2z"/>',
  paper:'<path d="M6 2h8l5 5v15H6zM14 2v6h5M9 12h7M9 16h5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  check:'<path d="m4 12 5 5L21 5"/>',
  github:'<path stroke="none" fill="currentColor" d="M12 .7C5.7.7.6 5.8.6 12.1c0 5.04 3.26 9.32 7.8 10.83.57.1.78-.25.78-.55v-2.13c-3.17.69-3.84-1.35-3.84-1.35-.52-1.32-1.27-1.67-1.27-1.67-1.04-.71.08-.7.08-.7 1.14.08 1.74 1.18 1.74 1.18 1.02 1.75 2.68 1.25 3.33.96.1-.74.4-1.24.72-1.53-2.53-.29-5.2-1.27-5.2-5.64 0-1.25.45-2.27 1.18-3.07-.11-.29-.51-1.45.11-3.02 0 0 .96-.31 3.14 1.17a10.92 10.92 0 0 1 5.72 0c2.18-1.48 3.14-1.17 3.14-1.17.62 1.57.22 2.73.1 3.02.74.8 1.18 1.82 1.18 3.07 0 4.38-2.67 5.35-5.21 5.63.41.36.77 1.05.77 2.12v3.13c0 .31.21.66.79.55a11.43 11.43 0 0 0 7.8-10.83C23.4 5.8 18.3.7 12 .7Z"/>'
};
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+'</svg>';
function button(key, label, cls='round'){
  return '<button type="button" class="'+cls+'" title="'+esc(label)+'" aria-label="'+esc(label)+'">'+icon(key)+'</button>';
}
function external(url, label, key, cls='pill'){
  return /^https?:\/\//i.test(url) || /^(?:\.\/)?[a-z0-9_-]+[/.]/i.test(url) ? '<a class="'+cls+'" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+icon(key)+esc(label)+'</a>':'';
}
function mediaHTML(m, cls='', attrs=''){
  const label = esc(m.label || m.caption || 'Project media');
  const start = 'class="'+cls+'" src="'+esc(m.src)+'" ';
  if(m.type==='image') return '<img '+start+'alt="'+label+'" '+attrs+'>';
  return '<video '+start+(m.poster?'poster="'+esc(m.poster)+'" ':'')+'aria-label="'+label+'" playsinline '+attrs+'></video>';
}
function paragraphs(t){
  return (t||'').trim().split(/\n\s*\n/).filter(Boolean).map(line=>'<p>'+esc(line).replaceAll('\n','<br>')+'</p>').join('');
}
function seconds(n){
  n = Number.isFinite(n) ? Math.floor(n) : 0;
  return [Math.floor(n/60),n%60].map(k=>String(k).padStart(2,'0')).join(':');
}
const view = $('#viewer'), menu = $('#contents');
for(const d of [view,menu]){
  d.addEventListener('click', e=>{
    if(e.target===d || e.target.closest('a,.close')) d.close();
  });
  d.addEventListener('close',()=>document.documentElement.classList.remove('locked'));
}
function expand(m, video){
  const resume = video && !video.paused;
  if(video) video.pause();
  view.innerHTML = button('close','Close','round close') + mediaHTML(m, 'large-media', 'controls muted');
  view.showModal();
  document.documentElement.classList.add('locked');
  const large = $('video',view);
  if(large){
    large.currentTime=video.currentTime || 0;
    large.muted=video.muted;
    large.loop=video.loop;
    if(resume) large.play().catch(()=>{});
  } else {
    $('img',view).onclick = ()=>view.classList.toggle('zoom');
  }
  view.onclose=()=>{
    if(large){
      const playAgain=!large.paused;
      large.pause();
      video.currentTime=large.currentTime;
      if(playAgain) video.play().catch(()=>{});
    }
    view.classList.remove('zoom');
    view.replaceChildren();
  };
}
// The first gesture reveals the name. Subsequent gestures scroll normally.
function bindOpening(section,m,signal){
  const video=$('video',section);
  const setRevealed = yes => section.classList.toggle('revealed',yes);
  const visible = ()=>section.classList.contains('revealed');
  let gateUntil=0, last=0, touchStart=0, atTop=scrollY<=1;
  const intro = ()=>{
    setRevealed(true);
    gateUntil=performance.now()+(reduced.matches?100:980);
  };
  function shift(delta,event,first){
    if(scrollY>1||!delta||event.ctrlKey||event.metaKey||$('dialog[open]')||document.body.classList.contains('editing'))return;
    if(delta>0&&!visible()){
      event.preventDefault();intro();
    }else if(delta<0&&visible()&&first){
      event.preventDefault();setRevealed(false);gateUntil=0;
    }else if(delta>0 && performance.now() < gateUntil){
      event.preventDefault();
    }
  }
  window.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    let now=performance.now();
    shift(e.deltaY,e,now-last>180);
    last=now;
  },{passive:false,signal});
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.target.closest?.('a,button,video,input,select,textarea,[contenteditable]'))return;
    if(['ArrowDown','PageDown','ArrowUp','PageUp',' '].includes(e.key)){
      shift(e.key.endsWith('Up')||e.shiftKey?-1:1,e,!e.repeat);
    }
  },{signal});
  let consumed=false;
  section.addEventListener('touchstart',e=>{
    if(e.touches.length===1){touchStart=e.touches[0].clientY;consumed=false;}
  },{passive:true,signal});
  section.addEventListener('touchmove',e=>{
    if(e.touches.length!==1||e.target.closest('input')) return;
    if(consumed){if(e.cancelable)e.preventDefault();return;}
    const dy=touchStart-e.touches[0].clientY;
    if(Math.abs(dy)>5&&e.cancelable){
      shift(dy,e,true);consumed=e.defaultPrevented;
    }
  },{passive:false,signal});
  window.addEventListener('scroll',()=>{
    if(scrollY>1&&!visible()) setRevealed(true);
    if(scrollY<=1&&!atTop&&matchMedia('(pointer:coarse)').matches) setRevealed(false);
    atTop=scrollY<=1;
  },{passive:true,signal});
  $('.cue',section).onclick=()=>{
    if(visible())$('#project').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    else intro();
  };
  $('.expand',section).onclick=()=>expand(m,video);
  $('.brand',section).onclick=e=>{e.preventDefault();setRevealed(false);window.scrollTo(0,0)};
  if(!video)return;
  const toggle=$('.toggle',section), bar=$('.progress',section), clock=$('.clock',section);
  let paused=reduced.matches, onScreen=true;
  function play(){
    if(!paused && onScreen && !document.hidden && !view.open) video.play().catch(()=>paint());
  }
  function paint(){
    const key=video.paused?'play':'pause';
    toggle.innerHTML=icon(key);
    toggle.title=key==='pause'?'Pause video':'Play video';
    toggle.setAttribute('aria-label',toggle.title);
  }
  function tick(){
    clock.textContent=seconds(video.currentTime)+' / '+seconds(video.duration);
    bar.value=video.duration?video.currentTime/video.duration*1000:0;
    bar.style.setProperty('--value',bar.value/10+'%');
    bar.setAttribute('aria-valuetext',seconds(video.currentTime));
  }
  toggle.onclick=()=>{
    paused=!video.paused;
    if(paused) video.pause();else play();
  };
  bar.oninput=()=>{if(video.duration){video.currentTime=bar.value*video.duration/1000; tick()}};
  video.muted=true;
  video.onplay=video.onpause=paint;
  video.onloadedmetadata=video.ontimeupdate=tick;
  video.onerror=()=>{ $('.transport',section).hidden=true; };
  const io=new IntersectionObserver(([entry])=>{
    onScreen=entry.isIntersecting;
    if(!onScreen)video.pause();else play();
  });
  io.observe(video);
  signal.addEventListener('abort',()=>io.disconnect());
  document.addEventListener('visibilitychange',()=>document.hidden?video.pause():play(),{signal});
  paint();tick();play();
}
function diagramSteps(figure,steps){
  const nav=document.createElement('div');
  nav.className='steps';
  nav.innerHTML='<div class="choices">'+steps.map(s=>'<button type="button">'+esc(s.label)+'</button>').join('')+'</div><div class="description" aria-live="polite"></div>';
  figure.append(nav);
  const buttons=$$('button',nav);
  function show(i){
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    $('.description',nav).textContent=steps[i].text;
    $('.frame',figure).dataset.focus=String(i);
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i));
  show(0);
}
function contactChart(parent,video){
  const chart=document.createElement('div');
  chart.className='contact-chart';
  chart.innerHTML='<div class="chart-header"><span>Stride phase</span><span class="legend">Stance</span><span class="legend swing">Swing</span></div><div class="phase">'+
    ['Front left','Front right','Hind left','Hind right'].map((label,i)=>'<div>'+label+'</div><div class="phase-line '+((i===0||i===3)?'late':'')+'"></div>').join('')+'</div>';
  parent.append(chart);
  const tick=()=>chart.style.setProperty('--phase',((video.currentTime+.086)%1)*100+'%');
  let active;
  function draw(){tick();if(!video.paused) active=requestAnimationFrame(draw)}
  video.addEventListener('play',()=>{cancelAnimationFrame(active);draw()});
  video.addEventListener('seeked',tick);
  chart.onclick=e=>{
    if(!e.target.classList.contains('phase-line')||!video.duration)return;
    const box=e.target.getBoundingClientRect();
    video.pause();video.currentTime=(1+(e.clientX-box.left)/box.width-.086)%1;
  };
  tick();
}
function figureFor(section,signal){
  const figure=document.createElement('figure'), list=section.media;
  const gallery=list.length>1;
  if(gallery){
    const selector=document.createElement('div');selector.className='gallery';
    selector.innerHTML=list.map(m=>'<button type="button">'+
      (m.type==='image'||m.poster?'<img src="'+esc(m.poster||m.src)+'" loading="lazy" alt="">':'<span>'+icon('film')+'</span>')+
      esc(m.label)+'</button>').join('');
    figure.append(selector);
    $$('button',selector).forEach((b,i)=>b.onclick=()=>choose(i,true));
  }
  const stage=document.createElement('div');stage.className='stage';figure.append(stage);
  let observer;
  function choose(index,userInitiated){
    if(observer)observer.disconnect();
    const m=list[index];
    $$('.gallery button',figure).forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
    const isImage=m.type==='image';
    const diagram=m.src==='media/method.png'&&section.steps?.length;
    const chart=m.src==='media/intro.mp4'&&section.id==='timing';
    const automatic=(gallery||chart)&&!reduced.matches;
    const videoAttrs='controls muted '+(gallery||chart?'loop ':'')+'preload="metadata"';
    $('video',stage)?.pause();
    stage.innerHTML='<div class="frame '+(diagram?'diagram':'')+(isImage?' still':'')+'">'+
      mediaHTML(m,'article-media',isImage?'loading="lazy"':videoAttrs)+
      (isImage?button('expand','Enlarge image','round enlarge'):'')+
      (diagram?'<div class="highlight"></div>':'')+'</div>';
    const video=$('video',stage);
    if(video)video.muted=true;
    if(isImage){
      $('.frame',stage).onclick=()=>expand(m);
    }else{
      if(chart)contactChart(stage,video);
      let shouldPlay=automatic||userInitiated;
      let inView=false;
      video.addEventListener('pause',()=>{if(inView)shouldPlay=false});
      video.addEventListener('play',()=>{shouldPlay=true});
      observer=new IntersectionObserver(([e])=>{
        inView=e.isIntersecting;
        if(!inView)video.pause();
        else if(shouldPlay)video.play().catch(()=>{});
      },{threshold:.12});
      observer.observe(video);
    }
    if(m.caption){
      const caption=document.createElement('figcaption');
      caption.setAttribute('aria-live','polite');
      caption.textContent=m.caption;
      if(section.id==='failures' && video){
        const clip=document.createElement('a');
        clip.className='clip-link';
        clip.href=m.src;
        clip.target='_blank';
        clip.rel='noopener noreferrer';
        clip.textContent='Open MP4';
        clip.setAttribute('aria-label','Open '+m.label+' as an MP4 in a new tab');
        caption.append(' ',clip);
      }
      stage.append(caption);
    }
    if(diagram&&section.steps?.length)diagramSteps(stage,section.steps);
  }
  signal.addEventListener('abort',()=>observer?.disconnect());
  choose(0,false);
  return figure;
}
async function copyCitation(text,btn){
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    const select=getSelection();select.selectAllChildren($('#citation pre'));
    if(!document.execCommand('copy')){btn.textContent='Select and copy';return;}
    select.removeAllRanges();
  }
  btn.innerHTML=icon('check')+'Copied';
  setTimeout(()=>{btn.innerHTML=icon('copy')+'Copy BibTeX'},1800);
}
let life;
function renderPage(data){
  if(life){life.abort();$$('#site video').forEach(v=>v.pause());}
  life=new AbortController();
  const {signal}=life;
  const {hero,brand,subtitle,sections}=data;
  const hasVideo=hero.type==='video';
  document.title=data.title || (brand+' '+subtitle);
  const root=$('#site');
  const logo='<img src="mark.svg" alt="">'+esc(brand);
  const outline=[{id:'project',title:'Overview'},...sections];
  if(data.citation)outline.push({id:'citation',title:'Citation'});
  const nav=outline.map(s=>'<a href="#'+esc(s.id)+'">'+esc(s.title)+'</a>').join('');
  const shortcuts=[['project','Overview'],['method','Method'],['delay','Results'],['demos','Demos'],['failures','Failure cases']].filter(([id])=>outline.some(s=>s.id===id));
  root.innerHTML=`
    <section class="opening" id="top" aria-label="${esc(brand+' '+subtitle)}">
      <div class="movie">${mediaHTML(hero,'hero-media',hasVideo?'muted loop preload="auto"':'')}</div>
      <div class="veil"></div>
      <header class="masthead">
        <a class="brand" href="#top">${logo}</a>
        <nav aria-label="Main navigation">
          ${shortcuts.map(([id,t])=>'<a class="shortcut" href="#'+id+'">'+t+'</a>').join('')}
          ${external(data.code,'Code','github','code-link')}
          ${button('list','Open contents','open-contents mobile')}
        </nav>
      </header>
      <div class="title-scene" aria-hidden="true">
        <div class="letters">${[...brand].map((ch,i)=>'<span style="--i:'+i+'">'+esc(ch)+'</span>').join('')}</div>
        <div class="subtitle">${esc(subtitle)}</div>
      </div>
      <div class="bottom">
        <div class="transport" ${hasVideo?'':'hidden'}>
          ${button('pause','Pause video','round toggle')}
          <input aria-label="Seek opening video" class="progress" type="range" min="0" max="1000" value="0">
          <span class="clock"></span>
        </div>
        <button class="cue" type="button">Scroll to explore ${icon('down')}</button>
        <div class="scene-label"><span>${esc(hero.caption)}</span>${button('expand','Expand media','expand')}</div>
      </div>
    </section>
    <div id="project" class="paper">
      <aside><nav aria-label="Article contents">${nav}</nav></aside>
      <button type="button" class="open-contents mobile article-menu">${icon('list')} Contents</button>
      <article>
        <header class="byline">
          <div class="project-name">${esc(brand)} ${esc(subtitle)}</div>
          <h1>${esc(data.title)}</h1>
          <div class="authors">${esc(data.authors)}</div>
          <div class="resources">
            ${external(data.paper,'Paper','paper')}
            ${sections.some(s=>s.id==='overview'&&s.media.length)?'<a class="pill" href="#film">'+icon('film')+'Project video</a>':''}
            ${external(data.code,'Code','github')}
            ${data.citation?'<a href="#citation" class="pill">'+icon('cite')+'Citation</a>':''}
          </div>
        </header>
      </article>
    </div>`;
  const article=$('article',root);
  for(const info of sections){
    const section=document.createElement('section');section.id=info.id;
    section.innerHTML='<h2>'+esc(info.title)+'</h2>'+paragraphs(info.text);
    if(info.id==='delay' && data.timingData) section.append(timingComparison(data.timingData));
    if(info.media.length){
      const f=figureFor(info,signal);
      if(info.id==='overview')f.id='film';
      section.append(f);
    }
    if(info.id==='code')section.insertAdjacentHTML('beforeend','<div class="resources">'+external(data.code,'View repository','github')+'<a class="pill" download href="media/timing-logs.zip">CSV logs ↓</a><a class="pill" download href="media/seed_summary.csv">Seed means ↓</a></div>');
    article.append(section);
  }
  if(data.citation){
    article.insertAdjacentHTML('beforeend','<section id="citation"><h2>Citation</h2><div class="bib"><pre>'+esc(data.citation)+'</pre><button type="button">'+icon('copy')+'Copy BibTeX</button></div></section>');
    const copy=$('.bib button');copy.onclick=()=>copyCitation(data.citation,copy);
  }
  article.insertAdjacentHTML('beforeend','<footer><a href="#top" class="brand">'+logo+'</a><a href="#top">Back to top</a></footer>');
  menu.innerHTML='<div class="sheet"><header>Contents'+button('close','Close contents','close')+'</header><nav>'+nav+'</nav></div>';
  $$('.open-contents').forEach(b=>b.onclick=()=>{
    menu.showModal();document.documentElement.classList.add('locked');
  });
  bindOpening($('.opening'),hero,signal);
  const anchors=outline.map(s=>document.getElementById(s.id));
  const rail=$$('aside a, #contents nav a');
  let pending=false;
  function sync(){
    let index=0;
    anchors.forEach((el,i)=>{if(el.getBoundingClientRect().top<innerHeight*.31)index=i});
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)index=anchors.length-1;
    rail.forEach((el,i)=>el.setAttribute('aria-current',i%anchors.length===index?'location':'false'));
    pending=false;
  }
  const update=()=>{if(!pending){requestAnimationFrame(sync);pending=true}};
  window.addEventListener('scroll',update,{signal,passive:true});
  window.addEventListener('resize',update,{signal});
  $$('footer a').forEach(link=>link.onclick=e=>{
    e.preventDefault();history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'instant'});$('.opening').classList.remove('revealed');
  });
  sync();
}
renderPage(window.CAPE);
if(new URLSearchParams(location.search).has('edit')){
  for(const src of ['fflate.min.js','editor.js']){
    const script=document.createElement('script');script.async=false;script.src=src;document.body.append(script);
  }
}

function timingComparison(values) {
  const panel=document.createElement('div');
  panel.className='timing-panel';
  panel.innerHTML='<div class="lab-caption">Reduced model · Command delay</div><div class="delays" role="group" aria-label="Command delay"></div><div class="lab-output" aria-live="polite"></div>';
  const buttons=panel.querySelector('.delays'), output=panel.querySelector('.lab-output');
  function setDelay(delay) {
    for(const button of buttons.children) button.setAttribute('aria-pressed', String(button.dataset.delay===delay));
    const d=values[delay],delta=100*(d.Forecast.vx/d.Current.vx-1);
    const winner=delta<0?'Forecast':'Current';
    output.innerHTML='<p class="verdict">At '+delay+' ms, the 50 ms forecast '+(delta<0?'reduces':'increases')+' forward error by <strong>'+Math.abs(delta).toFixed(2)+'%</strong>.</p>'+
      '<table><thead><tr><th>Input</th><th>Forward<br>m/s</th><th>Yaw<br>rad/s</th><th>Reward<br>per step</th></tr></thead><tbody>'+
      ['Current','Forecast','Preview'].map(n=>'<tr class="'+(winner===n?'best':'')+'"><th scope="row">'+n+'</th><td>'+d[n].vx.toFixed(5)+'</td><td>'+d[n].yaw.toFixed(5)+'</td><td>'+d[n].reward.toFixed(5)+'</td></tr>').join('')+
      '</tbody></table><div class="table-key">Lower RMSE is better for both tracking errors. Preview uses future traction unavailable to the learned predictors.</div>';
  }
  for(const delay of Object.keys(values)){
    const el=document.createElement('button');
    el.type='button';el.dataset.delay=delay;el.textContent=delay+' ms';
    el.onclick=()=>setDelay(delay);buttons.append(el);
  }
  setDelay('50');return panel;
}
