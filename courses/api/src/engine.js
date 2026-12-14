/* Engine: renders catalog, map, master table, flags and sources, item card. All content lives in T (data files). */
(function(){
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var byId={};T.items.forEach(function(it,i){it.no=i+1;byId[it.id]=it});
var famBy={};T.fams.forEach(function(f){famBy[f.id]=f});
var st={fam:'all',q:'',view:'sessions',cur:'http',depth:'simple'};
try{var sv=JSON.parse(localStorage.getItem('apiTaxo3')||'{}');if(sv.view)st.view=sv.view;if(sv.cur&&byId[sv.cur])st.cur=sv.cur;if(sv.depth)st.depth=sv.depth;if(sv.theme)document.documentElement.setAttribute('data-theme',sv.theme)}catch(e){}
function save(){try{localStorage.setItem('apiTaxo3',JSON.stringify({view:st.view,cur:st.cur,depth:st.depth,theme:document.documentElement.getAttribute('data-theme')||''}))}catch(e){}}
function fc(it){return 'style="--fc:var(--f-'+it.f+')"'}
function match(it){
  if(st.fam!=='all'&&it.f!==st.fam)return false;
  if(!st.q)return true;
  var h=(it.n+' '+it.g+' '+it.w+' '+(it.k||'')).toLowerCase();
  return st.q.toLowerCase().split(/\s+/).every(function(w){return h.indexOf(w)>=0});
}
function tags(it){return (it.flag?'<span class="flag" title="Unsure or fast-changing: see card">Check</span>':'')+(it.gap?'<span class="gap" title="Added by the gap check">Gap</span>':'')}
function cat(){
  var tabs='<button data-f="all" aria-pressed="'+(st.fam==='all')+'">All<span>'+T.items.length+'</span></button>';
  T.fams.forEach(function(f){var n=T.items.filter(function(i){return i.f===f.id}).length;tabs+='<button data-f="'+f.id+'" aria-pressed="'+(st.fam===f.id)+'" title="'+esc(f.n)+'">'+esc(f.s)+'<span>'+n+'</span></button>'});
  $('#famTabs').innerHTML=tabs;
  var h='',shown=0;
  T.fams.forEach(function(f){
    var its=T.items.filter(function(i){return i.f===f.id&&match(i)});if(!its.length)return;shown+=its.length;
    h+='<div class="fam"><span class="sw" style="--fc:var(--f-'+f.id+')"></span><span class="lbl">'+esc(f.n)+'</span><span class="sp"></span><span class="muted mono" style="font-size:11px">'+its.length+'</span></div>';
    its.forEach(function(it){h+='<button class="it'+(it.id===st.cur?' cur':'')+'" data-id="'+it.id+'"><span class="t"><b>'+esc(it.n)+'</b><span>'+esc(it.g)+'</span></span>'+tags(it)+'</button>'});
  });
  $('#catList').innerHTML=h||'<p class="muted" style="padding:12px">No item matches that filter.</p>';
  $('#catCount').textContent=shown+' of '+T.items.length;
}
function chip(it){return '<button class="chip'+(it.id===st.cur?' cur':'')+(match(it)?'':' dim')+'" data-id="'+it.id+'" '+fc(it)+' title="'+esc(it.g)+'">'+esc(it.n)+'</button>'}
function mapView(){
  var M=T.map,h='<div class="cap"><div>'+esc(M.cap)+'</div><div class="why"><b>Why this shape:</b> '+esc(M.why)+'</div></div>';
  h+='<div class="map"><div class="mh"><span>Rows: how big the unit of data is.</span><span style="margin-top:4px">Columns: who starts the exchange.</span></div>';
  M.cols.forEach(function(c){h+='<div class="mh"><b>'+esc(c.n)+'</b><span>'+esc(c.d)+'</span></div>'});
  M.rows.forEach(function(r){
    h+='<div class="mh"><b>'+esc(r.n)+'</b><span>'+esc(r.d)+'</span></div>';
    M.cols.forEach(function(c){
      var its=T.items.filter(function(i){return (i.m||[]).indexOf(c.id+'/'+r.id)>=0});
      h+='<div class="cell"><span class="cl">'+esc(c.n)+' · '+esc(r.n)+'</span>'+its.map(chip).join('')+(its.length?'':'<span class="muted" style="font-size:12px">rare in practice</span>')+'</div>';
    });
  });
  h+='</div>';
  M.bands.forEach(function(b){
    var its=T.items.filter(function(i){return i.f===b.f&&!(i.m&&i.m.length)});
    h+='<div class="band"><div><span class="lbl" style="display:flex;gap:6px;align-items:center"><span class="sw" style="--fc:var(--f-'+b.f+')"></span>'+esc(b.n)+'</span><div class="muted" style="font-size:12px;margin-top:3px">'+esc(b.d)+'</div></div><div class="cell">'+its.map(chip).join('')+'</div></div>';
  });
  h+='<div class="legend">'+T.fams.map(function(f){return '<span><i class="sw" style="--fc:var(--f-'+f.id+')"></i>'+esc(f.n)+'</span>'}).join('')+'<span><i class="flag">Check</i> unsure or changing</span><span><i class="gap">Gap</i> added by gap check</span></div>';
  return h;
}
function tableView(){
  var h='<div class="cap"><div>Every item in one table. Click a row to open its full card (under the hood, example, relationships, sources).</div><div class="why"><b>Why a table too:</b> the map shows where an item sits; the table lets you compare items side by side before an interview.</div></div>';
  h+='<div class="tbox"><table class="master"><colgroup><col style="width:44px"><col style="width:96px"><col style="width:150px"><col><col style="width:24%"><col style="width:24%"><col style="width:64px"></colgroup><thead><tr><th>No.</th><th>Family</th><th>Item</th><th>What it is</th><th>Use when</th><th>Avoid when</th><th>Flag</th></tr></thead><tbody>';
  T.items.filter(match).forEach(function(it){h+='<tr data-id="'+it.id+'" class="'+(it.id===st.cur?'cur':'')+'"><td class="mono muted">'+it.no+'</td><td><span class="fbadge" '+fc(it)+'>'+esc(famBy[it.f].s)+'</span></td><td class="nm">'+esc(it.n)+'</td><td>'+esc(it.w)+'</td><td>'+esc(it.u)+'</td><td>'+esc(it.a)+'</td><td>'+tags(it)+'</td></tr>'});
  return h+'</tbody></table></div>';
}
function srcView(){
  var fl=T.items.filter(function(i){return i.flag});
  var h='<div class="cap"><div>'+fl.length+' items carry a <b>Check</b> flag: numbers, dates or product names that change often, or that I could not read straight from the official page today. Everything else is stable, standard material.</div></div><div class="cols"><div><h3>What I am unsure about</h3>';
  fl.forEach(function(it){h+='<div class="fl"><button data-id="'+it.id+'">'+esc(it.n)+'</button><div>'+esc(it.flag)+'</div></div>'});
  h+='<h3 style="margin-top:16px">Gap check: what it added</h3><p style="font-size:13px;margin:0 0 6px">'+esc(T.gapNote)+'</p>';
  T.items.filter(function(i){return i.gap}).forEach(function(it){h+='<div class="fl"><button data-id="'+it.id+'">'+esc(it.n)+'</button> <span class="muted">'+esc(famBy[it.f].n)+'</span></div>'});
  h+='</div><div><h3>Sources</h3><p class="muted" style="font-size:12px;margin:0 0 6px"><b>Read today</b> = opened or searched in this research pass on 19 Nov 2026. <b>Reference</b> = the standard spec or official home page, cited for definitions.</p>';
  Object.keys(T.src).forEach(function(k){var s=T.src[k];h+='<div class="src"><a href="'+esc(s.u)+'" target="_blank" rel="noopener">'+esc(s.t)+'</a><i>'+(s.r?'Read today':'Reference')+'</i></div>'});
  return h+'</div></div>';
}
function view(){
  var sc=st.view==='scene';$('#sceneBox').hidden=!sc;$('#otherBox').hidden=sc;$('#main').classList.toggle('noflow',!sc);
  if(!sc)$('#view').innerHTML={sessions:TC.sessionsView,map:mapView,table:tableView,src:srcView}[st.view]();
  $('#cTitle').textContent={sessions:'Sessions · your 14-session plan',scene:'Scene · watch the data move',map:'Map · where each item sits',table:'Master table',src:'Flags & sources'}[st.view];
  document.querySelectorAll('#views button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===st.view)});
  $('#tabbar [data-p=pCentre]').textContent={sessions:'Sessions',scene:'Scene',map:'Map',table:'Table',src:'Sources'}[st.view];
}
function card(){
  var it=byId[st.cur];if(!it)return;var f=famBy[it.f],an=AN[it.id]||['','',''],sc=S[sceneOf(it)];
  function row(l,v){return v?'<div class="fr"><span class="lbl">'+l+'</span><p>'+esc(v)+'</p></div>':''}
  var rel='<div class="fr"><span class="lbl">'+(st.depth==='interview'?'Expect a follow-up comparing it with':'Relates to')+'</span>'+(it.rn&&st.depth!=='interview'?'<p style="font-size:13px">'+esc(it.rn)+'</p>':'')+'<div class="rel">'+(it.r||[]).filter(function(id){return byId[id]}).map(function(id){return chip(byId[id])}).join('')+'</div></div>';
  var h='<div class="badges"><span class="fbadge" '+fc(it)+'>'+esc(f.n)+'</span>'+tags(it)+'</div><h2>'+esc(it.n)+'</h2><p class="gist">'+esc(it.g)+'</p>';
  h+='<div class="seg depth" role="group" aria-label="Depth">'+['simple','detailed','interview'].map(function(d){return '<button data-depth="'+d+'" aria-pressed="'+(st.depth===d)+'">'+d+'</button>'}).join('')+'</div>';
  h+='<div class="watch"><span><span class="lbl muted">Watch it in the scene</span><br>'+esc(sc.title)+'</span><button data-watch="1">Watch it ▶</button></div><div class="facts">';
  if(st.depth==='simple'){
    h+=row('In plain words',it.w);
    if(an[0])h+='<div class="anal"><span class="lbl">Analogy</span><p>'+esc(an[0])+'</p>'+(an[1]?'<p class="muted"><b>Where the analogy breaks:</b> '+esc(an[1])+'</p>':'')+'</div>';
    h+=row('Problem it solves',it.p)+row('Use when',it.u)+row('Avoid when',it.a)+rel;
  }else if(st.depth==='detailed'){
    var rows=[['What it is',it.w],['Problem it solves',it.p],['How it works under the hood',it.h]];
    [['auth','How it authenticates'],['lim','Rate limits'],['att','Attachments'],['nw','Getting only new mail']].forEach(function(x){if(it[x[0]])rows.push([x[1],it[x[0]]])});
    rows.push(['Use when',it.u],['Avoid when',it.a]);
    rows.forEach(function(r){h+=row(r[0],r[1])});
    h+='<div class="fr"><span class="lbl">Tiny example</span><pre>'+esc(it.e)+'</pre></div>';
    if(it.m&&it.m.length){h+='<div class="fr"><span class="lbl">On the map</span><p class="where">'+it.m.map(function(m){var p=m.split('/');var c=T.map.cols.filter(function(x){return x.id===p[0]})[0],r=T.map.rows.filter(function(x){return x.id===p[1]})[0];return esc(c.n)+' · '+esc(r.n)}).join('<br>')+'</p></div>'}
    h+=rel;
  }else{
    h+=(an[2]?'<div class="anal say"><span class="lbl">Say this out loud (about 20 seconds)</span><p>'+esc(an[2])+'</p></div>':'');
    h+='<div class="fr"><span class="lbl">The trade-off in one breath</span><p><b>Use when:</b> '+esc(it.u)+'</p><p style="margin-top:4px"><b>Avoid when:</b> '+esc(it.a)+'</p></div>';
    h+=row('If they ask how it works',it.h);
    h+='<div class="fr"><span class="lbl">Show you have used it</span><pre>'+esc(it.e)+'</pre></div>'+rel;
  }
  if(it.flag)h+='<div class="fr"><span class="lbl">Confidence</span><div class="warn">'+esc(it.flag)+'</div></div>';
  if(it.s&&it.s.length&&st.depth!=='simple')h+='<div class="fr"><span class="lbl">Sources</span>'+it.s.filter(function(k){return T.src[k]}).map(function(k){var s=T.src[k];return '<div class="src"><a href="'+esc(s.u)+'" target="_blank" rel="noopener">'+esc(s.t)+'</a><i>'+(s.r?'Read today':'Reference')+'</i></div>'}).join('')+'</div>';
  $('#card').innerHTML=h+'</div>';
  $('#cardNo').textContent=it.no+' / '+T.items.length;
}
function sceneOf(it){return SOF[it.id]||SFAM[it.f]||'sync'}
function all(){cat();view();card();save()}
function pick(id){if(!byId[id])return;st.cur=id;PL.load(sceneOf(byId[id]),byId[id]);cat();view();card();save();$('#pCard .scroll').scrollTop=0;if(innerWidth<=900)pane('pCard');
  var el=document.querySelector('#catList [data-id="'+id+'"]');if(el&&el.scrollIntoView)el.scrollIntoView({block:'nearest'})}
function pane(p){document.querySelectorAll('.pane').forEach(function(x){x.classList.toggle('show',x.id===p)});document.querySelectorAll('#tabbar button').forEach(function(b){b.classList.toggle('on',b.dataset.p===p)})}
window.showPane=pane;
window.goScene=function(id){st.view='scene';pick(id);view();save();pane('pCentre')};
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-act]');if(t){document.getElementById(t.dataset.act).click();return}
  t=e.target.closest('[data-depth]');if(t){st.depth=t.dataset.depth;card();save();return}
  t=e.target.closest('[data-watch]');if(t){st.view='scene';view();save();pane('pCentre');PL.go(-1);document.getElementById('bPlay').click();return}
  t=e.target.closest('[data-id]');if(t){pick(t.dataset.id);return}
  t=e.target.closest('[data-f]');if(t){st.fam=t.dataset.f;cat();view();return}
  t=e.target.closest('[data-v]');if(t){st.view=t.dataset.v;view();save();if(innerWidth<=900)pane('pCentre');return}
  t=e.target.closest('[data-p]');if(t){pane(t.dataset.p);return}
});
$('#q').addEventListener('input',function(e){st.q=e.target.value.trim();cat();view()});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#q').focus()}});
$('#theme').addEventListener('click',function(){var r=document.documentElement,cur=r.getAttribute('data-theme');var dark=cur?cur==='dark':matchMedia('(prefers-color-scheme: dark)').matches;r.setAttribute('data-theme',dark?'light':'dark');save()});
PL.load(sceneOf(byId[st.cur]),byId[st.cur]);all();
})();
