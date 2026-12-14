const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const fmt=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const P=Object.fromEntries(PROJECTS.map(p=>[p.id,p]));
const NW=140,NH=56;
let store={};try{store=JSON.parse(localStorage.getItem('pfx')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('pfx',JSON.stringify(store))}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S={step:-1,brk:false,ms:0,timer:null,anim:null};

function course(id){const c=COURSES[id]||[id,'planned'];return {name:c[0],st:c[1]}}
function ready(p){const live=p.req.filter(r=>course(r[0]).st==='live').length;return [live,p.req.length]}
function ticks(p){let d=0,t=0;p.ms.forEach((m,i)=>m.steps.forEach((s,j)=>{t++;if(store[`${p.id}:${i}:${j}`])d++}));return [d,t]}

function nav(cur){
  $('#nav').innerHTML=[['overview','Overview'],...ORDER.map(id=>[id,P[id].name])].map(([id,n])=>`<a href="#${id}" class="${id===cur?'on':''}">${esc(n)}</a>`).join('');
}

/* ---------- overview ---------- */
function overview(){
  const all={};
  PROJECTS.forEach(p=>{p.req.forEach(r=>{(all[r[0]]=all[r[0]]||{})[p.id]='R'});p.help.forEach(r=>{(all[r[0]]=all[r[0]]||{});if(!all[r[0]][p.id])all[r[0]][p.id]='H'})});
  const ids=Object.keys(all).sort((a,b)=>Object.values(all[b]).filter(v=>v==='R').length-Object.values(all[a]).filter(v=>v==='R').length||course(a).name.localeCompare(course(b).name));
  return `
  <section class="panel">
    <div class="lbl">Portfolio track · 4 projects</div>
    <h1>Four projects you build from scratch and show in interviews<small>Each one starts once its prerequisite courses are done. DataFlow Studio is the flagship and comes last.</small></h1>
    <p class="lead">Every project leads with how the system works when one request moves through it, then lists the courses you need, the milestones, and a step-by-step build guide you can tick off. Pick a project in the bar above, or start with the suggested order below.</p>
  </section>
  <section class="panel">
    <h2 class="pt">Suggested order<span class="r">smallest first, each one feeds the next</span></h2>
    <div class="order">${ORDER.map((id,i)=>{const p=P[id];const [a,b]=ready(p);const [d,t]=ticks(p);return `
      <a class="panel oc" href="#${id}" style="border-top-color:${i===3?'var(--primary)':'var(--bord)'}">
        <span class="num">${i+1} · ${esc(p.weeks)}</span><h2>${esc(p.name)}</h2><p>${esc(p.sub)}</p>
        <span class="lbl" style="margin-top:6px">Courses ready</span><span class="mono" style="font-size:13px">${a} of ${b} required courses live</span><div class="meter"><i style="width:${a/b*100}%"></i></div>
        <span class="mono" style="font-size:13px;color:var(--muted)">Build guide: ${d} of ${t} steps ticked</span>
      </a>`}).join('')}</div>
    <p style="margin:14px 0 0;font-size:14px;max-width:80ch">Why this order: Sentinel is the smallest and becomes the quality layer of DataFlow Studio. Compass teaches retrieval, evals and permissions. Pulse teaches queues, lag and back-pressure. DataFlow Studio then puts tenants, connectors, scheduling, transforms, security and deployment into one product.</p>
  </section>
  <div class="grid2">
    <section class="panel"><h2 class="pt">Which courses each project needs<span class="r">R required · H helpful</span></h2>
      <div class="matwrap"><table class="mat"><thead><tr><th>Course</th><th>Status</th>${ORDER.map(id=>`<th class="m">${esc(P[id].name)}</th>`).join('')}</tr></thead><tbody>
      ${ids.map(id=>{const c=course(id);return `<tr><td>${esc(c.name)}</td><td><span class="st ${c.st}">${c.st==='live'?'Module 1 live':'To build'}</span></td>${ORDER.map(p=>`<td class="m ${all[id][p]||''}">${all[id][p]||''}</td>`).join('')}</tr>`}).join('')}
      </tbody></table></div>
    </section>
    <section class="panel"><h2 class="pt">Every project ships with</h2>
      <ul class="tick">
        <li>A README with a three-line quickstart and a screenshot</li>
        <li><code>architecture.md</code> with the diagram from its scene</li>
        <li>At least three decision records (ADRs) in <code>docs/adr/</code></li>
        <li>Tests and linting in GitHub Actions, green on main</li>
        <li>A live demo or a 5-minute video</li>
        <li>A cost note: what it costs idle and per unit of work</li>
        <li>A “what breaks” section: the failures you designed for</li>
        <li>A short write-up for LinkedIn or a blog</li>
      </ul>
      <h2 class="pt" style="margin-top:20px">How to use the build guide</h2>
      <p style="margin:0;font-size:14px">Open a project, press Play on the scene until you can explain each step out loud, then work through the milestones. Tick each step as you finish it. A milestone is done only when everything under “Done when” is true.</p>
    </section>
  </div>`;
}

/* ---------- project ---------- */
function project(p){
  const [a,b]=ready(p);
  return `
  <section class="panel">
    <div class="lbl">${esc(p.kind)}</div>
    <h1>${esc(p.name)}<small>${esc(p.sub)}</small></h1>
    <p class="lead">${esc(p.pitch)}</p>
    <div class="facts">
      <div><span class="lbl">Time</span><b>${esc(p.weeks)}</b><span style="font-size:13px;color:var(--muted)">${esc(p.hours)}</span></div>
      <div><span class="lbl">Milestones</span><b>${p.ms.length}</b></div>
      <div><span class="lbl">Courses ready</span><b>${a} / ${b}</b><span style="font-size:13px;color:var(--muted)">required, Module 1 live</span></div>
      <div><span class="lbl">Your progress</span><b id="tk"></b><span style="font-size:13px;color:var(--muted)">build steps ticked</span></div>
    </div>
  </section>
  <section class="panel">
    <h2 class="pt">How it works<span class="r">${esc(p.scene.title)}</span></h2>
    <div class="scene">
      <div style="min-width:0">
        <div class="svgwrap" id="svgwrap"></div>
        <div class="ctrl">
          <button id="play">Play</button><button id="stepb">Step</button><button id="reset">Reset</button>
          <button id="brk" class="brk" aria-pressed="false">Show what breaks</button>
          <span class="ctr" id="ctr"></span>
        </div>
      </div>
      <div class="decode" id="decode" aria-live="polite"></div>
    </div>
    <div class="flowwrap"><table class="flow" id="flow"></table></div>
  </section>
  <div class="grid2">
    <section class="panel"><h2 class="pt">Do these courses first<span class="r">${a} of ${b} live</span></h2>
      <table class="req"><thead><tr><th>Course</th><th>Status</th><th>What you use from it</th></tr></thead><tbody>
      ${p.req.map(([id,u])=>{const c=course(id);return `<tr><td>${esc(c.name)}</td><td><span class="st ${c.st}">${c.st==='live'?'Module 1 live':'To build'}</span></td><td>${esc(u)}</td></tr>`}).join('')}
      </tbody></table>
      <div class="lbl" style="margin-top:16px">Helpful, not required</div>
      <table class="req"><tbody>${p.help.map(([id,u])=>{const c=course(id);return `<tr><td>${esc(c.name)}</td><td><span class="st ${c.st}">${c.st==='live'?'Module 1 live':'To build'}</span></td><td>${esc(u)}</td></tr>`}).join('')}</tbody></table>
    </section>
    <div style="display:grid;gap:10px;align-content:start">
      <section class="panel"><h2 class="pt">What a reviewer sees in 5 minutes</h2><ul class="tick">${p.reviewer.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
      <section class="panel"><h2 class="pt">Stack</h2><div class="chips">${p.stack.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div></section>
    </div>
  </div>
  <section class="panel">
    <h2 class="pt">Milestones and build guide<span class="r" id="mprog"></span></h2>
    <div class="mstrip" id="mstrip" role="tablist"></div>
    <div id="mbody"></div>
  </section>
  <section class="panel"><h2 class="pt">The story you tell in an interview</h2>
    <div class="story">${p.story.map(([h,t])=>`<div><div class="lbl">${esc(h)}</div><p>${esc(t)}</p></div>`).join('')}</div>
  </section>`;
}

function ctr(n){const [,,w]=n;return n}
function centre(n){return [n[0]+NW/2,n[1]+NH/2]}
function drawScene(p){
  const sc=p.scene,N=sc.nodes,cur=sc.steps[S.step];
  const edges={};sc.steps.forEach((s,i)=>{const k=[s[0],s[1]].sort().join('|');if(!(k in edges))edges[k]=[];edges[k].push(i)});
  let svg=`<svg viewBox="0 0 ${sc.w} ${sc.h}" role="img" aria-label="${esc(sc.title)}">`;
  for(const k in edges){const [x,y]=k.split('|');const [x1,y1]=centre(N[x]),[x2,y2]=centre(N[y]);
    const is=edges[k];const act=cur&&is.includes(S.step);const done=is.some(i=>i<S.step);
    const bad=act&&S.brk&&cur[4];
    svg+=`<line class="edge ${act?'act':done?'done':''} ${bad?'bad':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
  for(const id in N){const n=N[id];const act=cur&&(cur[0]===id||cur[1]===id);const bad=act&&S.brk&&cur[4]&&cur[1]===id;
    svg+=`<g class="node ${act?'act':''} ${bad?'bad':''}"><rect class="b" x="${n[0]}" y="${n[1]}" width="${NW}" height="${NH}" rx="2"/><rect class="t" x="${n[0]}" y="${n[1]}" width="${NW}" height="3"/><text x="${n[0]+12}" y="${n[1]+25}">${esc(n[2])}</text><text class="s" x="${n[0]+12}" y="${n[1]+44}">${esc(n[3])}</text></g>`}
  if(cur){const [x1,y1]=centre(N[cur[0]]),[x2,y2]=centre(N[cur[1]]);
    const mx=(x1+x2)/2,my=(y1+y2)/2;
    svg+=`<text class="elabel" id="elab" x="${mx}" y="${my-10}" text-anchor="middle">${esc(cur[2].length>34?cur[2].slice(0,33)+'…':cur[2])}</text>`;
    svg+=`<circle id="tok" class="tok ${S.brk&&cur[4]?'bad':''}" r="8" cx="${x1}" cy="${y1}"/>`}
  svg+='</svg>';
  $('#svgwrap').innerHTML=svg;
  if(cur){const t=$('#tok');const [x1,y1]=centre(N[cur[0]]),[x2,y2]=centre(N[cur[1]]);
    cancelAnimationFrame(S.anim);
    if(reduce){t.setAttribute('cx',x2);t.setAttribute('cy',y2)}else{const t0=performance.now();const f=now=>{let k=Math.min(1,(now-t0)/800);k=1-Math.pow(1-k,3);t.setAttribute('cx',x1+(x2-x1)*k);t.setAttribute('cy',y1+(y2-y1)*k);if(k<1)S.anim=requestAnimationFrame(f)};S.anim=requestAnimationFrame(f)}}
}
function drawDecode(p){
  const st=p.scene.steps,cur=st[S.step];
  $('#ctr').textContent=`${Math.max(0,S.step+1)} / ${st.length}`;
  if(!cur){$('#decode').innerHTML=`<div class="lbl">Ready</div><h3>${esc(p.scene.title)}</h3><p>Press Play to watch the request move through the system, or Step to go one hop at a time. Turn on “Show what breaks” to see the failures each step is built to survive. Steps marked “breaks” in the table have one.</p>`}
  else{const N=p.scene.nodes;
    $('#decode').innerHTML=`<div class="lbl">Step ${S.step+1} · ${esc(N[cur[0]][2])} → ${esc(N[cur[1]][2])}</div><h3>${esc(cur[2])}</h3><p>${fmt(cur[3])}</p>${cur[4]?(S.brk?`<div class="bbox"><div class="lbl">What breaks</div><p>${fmt(cur[4])}</p></div>`:`<p style="font-size:13px;color:var(--muted)">This step has a failure case. Turn on “Show what breaks”.</p>`):''}`}
  $('#flow').innerHTML=`<tbody>${st.map((s,i)=>`<tr data-i="${i}" class="${i===S.step?'on':''}"><td class="n">${String(i+1).padStart(2,'0')}</td><td class="r">${esc(p.scene.nodes[s[0]][2])} → ${esc(p.scene.nodes[s[1]][2])}</td><td class="c">${esc(s[2])}${s[4]?'<span class="x">breaks</span>':''}</td></tr>`).join('')}</tbody>`;
  $('#flow').querySelectorAll('tr').forEach(tr=>tr.onclick=()=>{stop(p);go(p,+tr.dataset.i)});
}
function go(p,i){S.step=i;drawScene(p);drawDecode(p)}
function stop(p){clearInterval(S.timer);S.timer=null;const b=$('#play');if(b){b.textContent='Play';b.classList.remove('on')}}
function play(p){
  if(S.timer){stop(p);return}
  const n=p.scene.steps.length;if(S.step>=n-1)S.step=-1;
  $('#play').textContent='Pause';$('#play').classList.add('on');
  go(p,S.step+1);
  S.timer=setInterval(()=>{if(S.step>=n-1){stop(p);return}go(p,S.step+1)},2600);
}
function drawMs(p){
  $('#mstrip').innerHTML=p.ms.map((m,i)=>{const d=m.steps.filter((s,j)=>store[`${p.id}:${i}:${j}`]).length;return `<button role="tab" aria-selected="${i===S.ms}" class="${i===S.ms?'on':''}" data-i="${i}"><span>M${i} · ${esc(m.wk)} · ${d}/${m.steps.length}</span><b>${esc(m.t)}</b></button>`}).join('');
  $('#mstrip').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.ms=+b.dataset.i;drawMs(p)});
  const m=p.ms[S.ms];
  $('#mbody').innerHTML=`<div class="mbody"><div style="min-width:0"><div class="lbl">M${S.ms} · ${esc(m.wk)}</div><p style="margin:4px 0 14px;font-size:17px;font-weight:500">${esc(m.goal)}</p>
    <ol class="steps">${m.steps.map((s,j)=>{const k=`${p.id}:${S.ms}:${j}`;return `<li class="${store[k]?'dn':''}"><input type="checkbox" id="c-${p.id}-${S.ms}-${j}" data-k="${k}" ${store[k]?'checked':''}><div style="min-width:0"><label for="c-${p.id}-${S.ms}-${j}"><b>${j+1}. ${esc(s[0])}</b></label><div style="font-size:14.5px">${fmt(s[1])}</div>${s[2]?`<pre>${esc(s[2])}</pre>`:''}</div></li>`}).join('')}</ol></div>
    <div class="done"><div class="lbl">Done when</div><ul>${m.done.map(d=>`<li>${fmt(d)}</li>`).join('')}</ul></div></div>`;
  $('#mbody').querySelectorAll('input').forEach(c=>c.onchange=()=>{if(c.checked)store[c.dataset.k]=1;else delete store[c.dataset.k];save();drawMs(p)});
  const [d,t]=ticks(p);$('#tk').textContent=`${d} / ${t}`;$('#mprog').textContent=`${d} of ${t} steps ticked`;
}

function route(){
  stop();cancelAnimationFrame(S.anim);
  let id=location.hash.slice(1);if(!P[id])id='overview';
  nav(id);
  document.title=id==='overview'?'Portfolio Explorer':`${P[id].name} · Portfolio Explorer`;
  if(id==='overview'){$('#main').innerHTML=overview();return}
  const p=P[id];S.step=-1;S.brk=false;S.ms=0;
  $('#main').innerHTML=project(p);
  drawScene(p);drawDecode(p);drawMs(p);
  $('#play').onclick=()=>play(p);
  $('#stepb').onclick=()=>{stop(p);const n=p.scene.steps.length;go(p,S.step>=n-1?0:S.step+1)};
  $('#reset').onclick=()=>{stop(p);go(p,-1)};
  $('#brk').onclick=e=>{S.brk=!S.brk;e.currentTarget.classList.toggle('on',S.brk);e.currentTarget.setAttribute('aria-pressed',S.brk);drawScene(p);drawDecode(p)};
  window.scrollTo(0,0);
}
addEventListener('hashchange',route);
route();
