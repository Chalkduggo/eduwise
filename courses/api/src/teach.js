/* ===== TEACH: sessions view and the Teach drawer (Start, Learn, Practice, Mistakes, Interview, Flashcards, Wrap-up) ===== */
(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var TC=window.TC={n:1,tab:'start',fc:0,flip:false};
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('apiT-'+k)||'null');localStorage.setItem('apiT-'+k,JSON.stringify(v))}catch(e){return null}}
var checks=store('checks')||{};
var nameOf=function(id){var it=T.items.filter(function(i){return i.id===id})[0];return it?it.n:id};
TC.sessionsView=function(){
  var ready=Object.keys(SESS).length;
  var h='<div class="cap"><div><b>Step 3: your 14-session plan.</b> Sessions run 40 to 60 minutes and build from basics to advanced. Each one only uses what earlier sessions taught, and every one of the 131 items is taught once. Each session has a goal, analogy, scene, definitions, worked example, exercises, mistakes, interview questions, flashcards, wrap-up and teach-back. From Session 2 on, each opens with recall questions.</div><div class="why"><b>How we work:</b> one session at a time. Finish it, do the teach-back in chat, then say <em>next</em>. Step 4 (capstone and revision plan) comes after Session 14.</div></div><div class="slist">';
  PLAN.forEach(function(s){
    var on=!!SESS[s.n];
    h+='<div class="sess'+(on?' ready':'')+'"><div class="sh"><span class="sno mono">'+String(s.n).padStart(2,'0')+'</span><div class="st"><b>'+esc(s.t)+'</b><span>'+esc(s.g)+'</span></div><span class="badge '+(on?'act':'')+'">'+(on?'Ready':'Upcoming')+'</span></div>'+
      '<div class="sb"><div class="lbl muted">By the end you can</div><ul>'+s.goals.map(function(g){return '<li>'+esc(g)+'</li>'}).join('')+'</ul>'+
      '<div class="lbl muted">Items taught ('+s.items.length+') · about '+s.mins+' min</div><div class="rel">'+s.items.map(function(id){return '<button class="chip" data-id="'+id+'" style="--fc:var(--f-'+(T.items.filter(function(i){return i.id===id})[0]||{f:'fnd'}).f+')">'+esc(nameOf(id))+'</button>'}).join('')+'</div>'+
      (on?'<div class="qbtns"><button class="on" data-open="'+s.n+'">Open Session '+s.n+' ▶</button></div>':'')+'</div></div>';
  });
  return h+'<div class="sess"><div class="sh"><span class="sno mono">C</span><div class="st"><b>Capstone and revision plan (Step 4)</b><span>A small FastAPI service that reads a mailbox or partner API, pages, retries safely and lands data in a table, plus a spaced revision plan.</span></div><span class="badge">After 14</span></div></div></div>';
};
var TABS=[['start','Start'],['learn','Learn'],['compare','Charts + tables'],['lab','Hands-on'],['practice','Practice'],['mistakes','Mistakes'],['interview','Interview'],['cards','Flashcards'],['quiz','Quiz'],['videos','Watch'],['wrap','Wrap-up']];
function hasTab(s,t){if(t==='videos')return typeof VIDEOS!=='undefined'&&VIDEOS.length>0;if(t==='compare'||t==='lab'||t==='quiz')return !!s[t];return true}
var qsc={};
TC.open=function(n,tab){if(!SESS[n])return;TC.n=n;TC.tab=tab||TC.tab||'start';$('#teach').hidden=false;render()};
TC.close=function(){$('#teach').hidden=true};
function quiz(list,host){
  host.innerHTML=list.map(function(q,qi){return '<div class="qz"><b>'+(qi+1)+'. '+esc(q.q)+'</b>'+q.o.map(function(o,i){return '<button class="opt" data-q="'+qi+'" data-o="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>'}).join('')+'<div class="fbh"></div></div>'}).join('');
  host.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var q=list[+b.dataset.q],i=+b.dataset.o,box=b.parentNode;box.querySelectorAll('.opt').forEach(function(x,j){x.classList.toggle('good',j===q.a);x.classList.toggle('bad',j===i&&i!==q.a)});box.querySelector('.fbh').innerHTML='<div class="fbk"><b>'+(i===q.a?'Right.':'Not quite.')+'</b> '+esc(q.x)+'</div>'}});
}
function scored(Q,n){
  var host=$('#cq'),st=qsc[n]=qsc[n]||{};
  host.innerHTML=Q.items.map(function(q,qi){return '<div class="qz"><b>'+(qi+1)+'. '+esc(q.q)+'</b>'+q.o.map(function(o,i){return '<button class="opt" data-q="'+qi+'" data-o="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>'}).join('')+'<div class="fbh"></div></div>'}).join('');
  function show(qi){var q=Q.items[qi],i=st[qi],box=host.children[qi];box.querySelectorAll('.opt').forEach(function(x,j){x.classList.toggle('good',j===q.a);x.classList.toggle('bad',j===i&&i!==q.a)});box.querySelector('.fbh').innerHTML='<div class="fbk"><b>'+(i===q.a?'Right.':'Not quite.')+'</b> '+esc(q.x)+'</div>'}
  function score(){var k=Object.keys(st).length,r=0;Object.keys(st).forEach(function(qi){if(st[qi]===Q.items[qi].a)r++});$('#cqs').textContent=k<Q.items.length?(k+' of '+Q.items.length+' answered.'):(r+' of '+Q.items.length+'. '+(r>=Q.pass?'Passed. Do the teach-back in Wrap-up, then say next.':'Not yet. Reread Learn and Charts + tables, then try the questions you missed.'))}
  Object.keys(st).forEach(function(qi){show(+qi)});score();
  host.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var qi=+b.dataset.q;if(st[qi]===undefined)st[qi]=+b.dataset.o;show(qi);score()}});
}
function render(){
  var s=SESS[TC.n],p=PLAN[TC.n-1],b='';
  $('#tTitle').textContent='Session '+p.n+' · '+p.t;
  $('#tTabs').innerHTML=TABS.filter(function(t){return hasTab(s,t[0])}).map(function(t){return '<button data-tt="'+t[0]+'" data-t="'+t[0]+'" aria-pressed="'+(TC.tab===t[0])+'">'+t[1]+'</button>'}).join('');
  if(TC.tab==='start'){
    b='<p class="muted">About '+p.mins+' minutes · '+p.items.length+' items</p><h3>By the end you can</h3><ol>'+p.goals.map(function(g){return '<li>'+esc(g)+'</li>'}).join('')+'</ol>';
    if(s.recall&&s.recall.length)b+='<h3>Recall from earlier sessions</h3><div id="rq"></div>';
    b+='<h3>Pre-check · 3 questions, no score kept</h3><div id="pq"></div>';
    b+='<div class="anal"><span class="lbl">Analogy</span><p>'+esc(s.analogy)+'</p><p class="muted"><b>Where it breaks:</b> '+esc(s.breaks)+'</p></div>';
    b+='<h3>The scenario</h3><p>'+esc(s.scenario)+'</p><div class="qbtns"><button class="on" data-scene="1">Play the scene ▶</button><button data-tt="learn">Go to Learn</button></div>';
  }else if(TC.tab==='learn'){
    b='<h3>Definitions</h3><div class="tbox"><table class="gl"><thead><tr><th>Term</th><th>In plain words</th><th>Formally</th><th>Example</th></tr></thead><tbody>'+s.glossary.map(function(g){return '<tr><td><b>'+esc(g[0])+'</b></td><td>'+esc(g[1])+'</td><td>'+esc(g[2])+'</td><td class="mono">'+esc(g[3])+'</td></tr>'}).join('')+'</tbody></table></div>';
    b+='<h3>Worked example: your first real calls</h3>'+s.worked.map(function(w){return '<div class="wk"><b>'+esc(w.h)+'</b><pre>'+esc(w.c)+'</pre><p>'+esc(w.x)+'</p></div>'}).join('');
    b+='<h3>Trade-offs</h3><ul>'+s.tradeoffs.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>';
    b+='<h3>Items in this session</h3><p class="muted">Open each one for its analogy and full card.</p><div class="rel">'+p.items.map(function(id){return '<button class="chip" data-id="'+id+'">'+esc(nameOf(id))+'</button>'}).join('')+'</div>';
  }else if(TC.tab==='compare'){
    b=s.compare.map(function(c){return '<h3>'+esc(c.h)+'</h3><p class="muted">'+esc(c.note)+'</p><div class="tbox"><table class="gl"><thead><tr>'+c.cols.map(function(x){return '<th>'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>'+c.rows.map(function(r){return '<tr>'+r.map(function(x,i){return i?'<td>'+esc(x)+'</td>':'<td><b>'+esc(x)+'</b></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'}).join('');
  }else if(TC.tab==='lab'){
    var L=s.lab;
    b='<h3>'+esc(L.t)+'</h3><p>'+esc(L.goal)+'</p><p class="muted"><b>Time:</b> '+esc(L.time)+' · <b>You need:</b> '+esc(L.need)+'</p>'+L.steps.map(function(x){return '<div class="wk"><b>'+esc(x.t)+'</b><p>'+esc(x.body)+'</p>'+(x.code?'<div class="lbl muted">Run</div><pre>'+esc(x.code)+'</pre>':'')+'<div class="lbl muted">Expected output</div><pre class="out">'+esc(x.out)+'</pre>'+(x.fix?'<p class="muted"><b>If it does not match:</b> '+esc(x.fix)+'</p>':'')+'</div>'}).join('')+'<h3>Done when</h3><ul>'+L.done.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>';
  }else if(TC.tab==='quiz'){
    b='<p class="muted">'+s.quiz.items.length+' questions. Pass mark '+s.quiz.pass+' of '+s.quiz.items.length+'. Your first answer to each one counts.</p><div id="cq"></div><div class="anal say"><span class="lbl">Score</span><p id="cqs">Answer all questions to see your score.</p></div>';
  }else if(TC.tab==='videos'){
    var mine=[],later=[];
    VIDEOS.forEach(function(v){v.parts.forEach(function(p){(p.s===TC.n?mine:later).push([v,p])})});later.sort(function(a,b){return a[1].s-b[1].s});
    var card=function(v,p){return '<div class="ex"><div class="lbl">'+(p.s===TC.n?'This session':'Session '+p.s)+' · from '+esc(p.at)+'</div><p><b><a href="https://www.youtube.com/watch?v='+v.id+'&t='+p.t+'s" target="_blank" rel="noopener">'+esc(p.l)+'</a></b><br><span class="muted">'+esc(v.title)+' · '+esc(v.ch)+' · '+esc(v.len)+'</span></p><p>'+esc(p.w)+'</p></div>'};
    b='<p class="muted">Optional second voice. The session teaches the topic; these clips let you hear it differently. Open the lab first if you only have time for one.</p><h3>For this session</h3>'+(mine.length?mine.map(function(x){return card(x[0],x[1])}).join(''):'<p class="muted">Nothing mapped to this session.</p>')+'<h3>For later sessions</h3>'+later.map(function(x){return card(x[0],x[1])}).join('')+'<h3>Why these videos</h3><ul>'+VIDEOS.map(function(v){return '<li><b>'+esc(v.title)+':</b> '+esc(v.why)+'</li>'}).join('')+'</ul>';
  }else if(TC.tab==='practice'){
    b='<p class="muted">Try each one before opening hints. Hint 1, then hint 2, then the solution and why.</p>'+s.practice.map(function(x,i){return '<div class="ex"><div class="lbl">'+esc(x.level)+'</div><pre class="task">'+esc(x.task)+'</pre><div class="qbtns"><button data-rev="'+i+'-0">Hint 1</button><button data-rev="'+i+'-1">Hint 2</button><button data-rev="'+i+'-2">Solution and why</button></div><div class="rv" id="rv'+i+'-0" hidden><b>Hint 1:</b> '+esc(x.hint1)+'</div><div class="rv" id="rv'+i+'-1" hidden><b>Hint 2:</b> '+esc(x.hint2)+'</div><div class="rv" id="rv'+i+'-2" hidden><b>Solution</b><pre>'+esc(x.solution)+'</pre><b>Why:</b> '+esc(x.why)+'</div></div>'}).join('');
  }else if(TC.tab==='mistakes'){
    b='<h3>Common mistakes</h3><ol>'+s.mistakes.map(function(m){return '<li>'+esc(m)+'</li>'}).join('')+'</ol>';
  }else if(TC.tab==='interview'){
    b=s.interview.map(function(q,i){return '<div class="ex"><div class="lbl">Question '+(i+1)+(q.trap?' · <span style="color:var(--red)">trap</span>':'')+'</div><p><b>'+esc(q.q)+'</b></p><div class="qbtns"><button data-rev="iq'+i+'-0">Model answer</button><button data-rev="iq'+i+'-1">Follow-up</button></div><div class="rv" id="rviq'+i+'-0" hidden>'+esc(q.a)+'</div><div class="rv" id="rviq'+i+'-1" hidden><b>'+esc(q.f)+'</b><br>'+esc(q.fa)+'</div></div>'}).join('')+'<div class="anal say"><span class="lbl">Your 60-second spoken answer</span><p>'+esc(s.spoken60)+'</p></div>';
  }else if(TC.tab==='cards'){
    var c=s.flashcards[TC.fc];
    b='<p class="muted">Card '+(TC.fc+1)+' of '+s.flashcards.length+'. Say the answer out loud, then flip.</p><button class="fcard" data-flip="1" aria-live="polite"><span class="lbl">'+(TC.flip?'Answer':'Question')+'</span><span class="fq">'+esc(TC.flip?c[1]:c[0])+'</span><span class="muted" style="font-size:12px">Tap to flip</span></button><div class="qbtns"><button data-fc="-1">◀ Previous</button><button data-fc="1" class="on">Next ▶</button></div>';
  }else{
    b='<h3>Summary</h3><ul>'+s.summary.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><h3>Cheat sheet</h3>'+s.cheatsheet.map(function(x){return '<pre>'+esc(x)+'</pre>'}).join('');
    b+='<h3>Readiness check</h3>'+s.checklist.map(function(c,i){var k=TC.n+'-'+i;return '<label class="ck"><input type="checkbox" data-ck="'+k+'"'+(checks[k]?' checked':'')+'><span class="lbl muted">I can '+c[0]+'</span> '+esc(c[1])+'</label>'}).join('');
    b+='<div class="anal say"><span class="lbl">Teach-back (do this in chat)</span><p>'+esc(s.teachBack)+'</p></div><h3>Next session</h3><p>'+esc(s.next)+'</p>'+(s.progressNote?'<div class="anal"><span class="lbl">Where you are</span><p>'+esc(s.progressNote)+'</p></div>':'');
  }
  $('#tBody').innerHTML=b;$('#tBody').scrollTop=0;
  if(TC.tab==='quiz')scored(s.quiz,TC.n);
  if(TC.tab==='start'){quiz(s.preCheck,$('#pq'));if(s.recall&&s.recall.length)quiz(s.recall,$('#rq'))}
}
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-open]');if(t){TC.open(+t.dataset.open,'start');return}
  t=e.target.closest('#teach [data-tt]');if(t){TC.tab=t.dataset.tt;render();return}
  t=e.target.closest('[data-rev]');if(t){var r=document.getElementById('rv'+t.dataset.rev);if(r)r.hidden=!r.hidden;return}
  t=e.target.closest('[data-flip]');if(t){TC.flip=!TC.flip;render();return}
  t=e.target.closest('[data-fc]');if(t){var L=SESS[TC.n].flashcards.length;TC.fc=(TC.fc+ +t.dataset.fc+L)%L;TC.flip=false;render();return}
  t=e.target.closest('[data-scene]');if(t){var s=SESS[TC.n];TC.close();if(window.goScene)goScene(s.focus);return}
  t=e.target.closest('#tClose');if(t){TC.close();return}
  t=e.target.closest('#teachBtn');if(t){TC.open(TC.n);return}
});
document.addEventListener('change',function(e){var c=e.target.closest('[data-ck]');if(c){checks[c.dataset.ck]=c.checked;store('checks',checks)}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('#teach').hidden)TC.close()});
})();
