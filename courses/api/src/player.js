/* ===== PLAYER: scene drawing, token animation, flow table, caption, predict, decode, what breaks ===== */
(function(){
var $=function(s){return document.querySelector(s)},NS='http://www.w3.org/2000/svg';
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var TYPES={req:'Request',resp:'Response',write:'Write / store',ok:'Success',fail:'Failure'};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var P=window.PL={sc:null,id:null,fail:'none',i:-1,steps:[],mode:'arch',playing:false,speed:1,anim:null,busy:false,pred:{},item:null};
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function node(id){return P.sc.nodes.filter(function(n){return n.id===id})[0]}
function failure(){return (P.sc.fails||[]).filter(function(f){return f.id===P.fail})[0]}
function fmt(v){return v>=1000?(v/1000).toFixed(v>=10000?0:1)+' s':Math.round(v)+' ms'}
function build(){
  var f=failure(),out=[];
  P.sc.steps.forEach(function(s,k){
    var p=f&&f.patch&&f.patch.hasOwnProperty(k)?f.patch[k]:undefined;
    if(p===null)return; if(p===undefined){out.push(s);return}
    (Array.isArray(p)?p:[p]).forEach(function(q){out.push(q)});
  });
  var t=0;out.forEach(function(s,k){s=out[k]=Object.assign({},s);s.n=k+1;s.tm=t;t+=s.ms||0;s.end=t});
  P.steps=out;
}
P.load=function(sid,item){
  if(!S[sid])sid='sync';
  if(P.id!==sid){P.id=sid;P.sc=S[sid];P.fail='none'}
  P.item=item||null;stop();P.i=-1;build();
  var sel=$('#fail');sel.innerHTML='<option value="none">Healthy run</option>'+(P.sc.fails||[]).map(function(f){return '<option value="'+f.id+'"'+(f.id===P.fail?' selected':'')+'>'+esc(f.label)+'</option>'}).join('');
  $('#scName').textContent=P.sc.title;closeDec();$('#ov').hidden=true;draw();update();
};
/* ---- drawing ---- */
var svg,gL,gA,gN,gT,gQ;
function seqX(id){var k=P.sc.nodes.map(function(n){return n.id}).indexOf(id),N=P.sc.nodes.length;return 70+k*(760/Math.max(1,N-1))}
function seqY(k){return 70+k*Math.min(34,330/Math.max(1,P.steps.length))}
function pt(id,k){if(P.mode==='seq')return {x:seqX(id),y:seqY(k)};var n=node(id);return {x:n.x,y:n.y}}
function draw(){
  svg=$('#svg');svg.innerHTML='';gL=el('g',{},svg);gA=el('g',{},svg);gQ=el('g',{},svg);gN=el('g',{},svg);gT=el('g',{},svg);
  var f=failure();
  if(P.mode==='arch'){
    P.sc.links.forEach(function(l){var a=node(l[0]),b=node(l[1]);el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,'class':'lnk'},gL)});
    P.sc.nodes.forEach(function(n){
      var dead=f&&f.kill===n.id,g=el('g',{'class':'node'+(dead?' dead':''),transform:'translate('+n.x+','+n.y+')'},gN);
      el('use',{href:'#sym-'+n.k,x:-46,y:-46,width:92,height:92},g);
      if(dead)el('path',{d:'M-14,-14 L14,14 M14,-14 L-14,14','class':'x'},g);
      var t=el('text',{y:56,'text-anchor':'middle'},g);t.textContent=n.l;
      var s=el('text',{y:72,'text-anchor':'middle','class':'s'},g);s.textContent=n.s;
    });
  }else{
    P.sc.nodes.forEach(function(n){
      var x=seqX(n.id),dead=f&&f.kill===n.id,g=el('g',{'class':'node'},gN);
      el('line',{x1:x,y1:42,x2:x,y2:412,stroke:'var(--bord)','stroke-dasharray':'3 4'},g);
      el('rect',{x:x-66,y:8,width:132,height:28,fill:'var(--panel)',stroke:dead?'var(--red)':'var(--ink)'},g);
      var t=el('text',{x:x,y:27,'text-anchor':'middle','class':'sq'},g);t.textContent=n.l.length>18?n.l.slice(0,17)+'…':n.l;
    });
  }
  paint();
}
function paint(){
  gA.innerHTML='';gQ.innerHTML='';var cur=P.steps[P.i];
  if(P.mode==='seq'){
    P.steps.forEach(function(s,k){
      var a=seqX(s.f),b=seqX(s.t),y=seqY(k),col='var(--c-'+s.ty+')',g=el('g',{opacity:k>P.i?0.3:1,style:'cursor:pointer'},gQ);
      g.addEventListener('click',function(){go(k,true)});
      if(a===b){el('path',{d:'M'+a+','+(y-6)+' h22 v12 h-22',fill:'none',stroke:col,'stroke-width':k===P.i?3:1.6},g)}
      else{el('line',{x1:a,y1:y,x2:b,y2:y,stroke:col,'stroke-width':k===P.i?3:1.6,'stroke-dasharray':s.ty==='resp'||s.ty==='ok'?'5 3':''},g);var d=b>a?-1:1;el('path',{d:'M'+b+','+y+' l'+(8*d)+',-4 l0,8 z',fill:col},g)}
      var tx=el('text',{x:a===b?a+28:(a+b)/2,y:y-5,'text-anchor':a===b?'start':'middle','class':'sl'},g);tx.textContent=s.n+'. '+(s.i.length>40?s.i.slice(0,39)+'…':s.i);
    });
  }else if(cur&&cur.f!==cur.t){var a=node(cur.f),b=node(cur.t);el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,'class':'lnk act',style:'stroke:var(--c-'+cur.ty+')'},gA)}
  else if(cur){var n=node(cur.f);el('circle',{cx:n.x,cy:n.y,r:50,fill:'none',style:'stroke:var(--c-'+cur.ty+')','class':'lnk act'},gA)}
}
function animate(k,done){
  var s=P.steps[k];gT.innerHTML='';if(!s)return done();
  var A=pt(s.f,k),B=pt(s.t,k),col='var(--c-'+s.ty+')',tok=el('g',{'class':'tok',style:'color:'+col},gT);
  if(s.ty==='write'||s.ty==='fail')el('rect',{x:-7,y:-7,width:14,height:14,fill:col,transform:s.ty==='fail'?'rotate(45)':''},tok);else el('circle',{r:8,fill:col},tok);
  var self=s.f===s.t;
  if(P.mode==='arch'&&!self)el('line',{x1:A.x,y1:A.y,x2:B.x,y2:B.y,'class':'lnk act',style:'stroke:'+col},gA);
  var dur=Math.max(500,Math.min(1500,500+Math.log10(1+(s.ms||1))*260))/P.speed;
  if(RM){tok.setAttribute('transform','translate('+B.x+','+B.y+')');setTimeout(done,200);return}
  var t0=performance.now();
  function fr(now){var p=Math.min(1,(now-t0)/dur),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
    if(self){var ang=e*Math.PI*2;tok.setAttribute('transform','translate('+(A.x+Math.sin(ang)*44)+','+(A.y-Math.cos(ang)*44)+')')}
    else tok.setAttribute('transform','translate('+(A.x+(B.x-A.x)*e)+','+(A.y+(B.y-A.y)*e)+')');
    if(p<1)P.anim=requestAnimationFrame(fr);else{P.anim=null;done()}}
  P.anim=requestAnimationFrame(fr);
}
function stop(){if(P.anim)cancelAnimationFrame(P.anim);P.anim=null;if(gT)gT.innerHTML='';P.busy=false;setPlaying(false)}
function setPlaying(p){P.playing=p;var b=$('#bPlay');if(b)b.textContent=p?'❚❚ PAUSE':'▶ PLAY'}
function stepFwd(){
  var k=P.i+1;if(k>=P.steps.length){setPlaying(false);return}
  var s=P.steps[k];
  if(s.pr&&!P.pred[P.id+k+P.fail]){predict(s,function(){P.pred[P.id+k+P.fail]=1;stepFwd()});return}
  P.busy=true;
  animate(k,function(){P.busy=false;P.i=k;update();if(P.playing)setTimeout(function(){if(P.playing&&!P.busy)stepFwd()},380/P.speed)});
}
function go(k,dec){stop();P.i=k;update();if(dec&&k>=0)decode(k)}
P.go=go;
function update(){paint();caption();table()}
function caption(){
  var s=P.steps[P.i],f=failure(),last=P.steps[P.steps.length-1];
  $('#capStep').textContent=s?'Step '+s.n+' of '+P.steps.length+' · t = '+fmt(s.end):(f?'What breaks: '+f.label+' · press Play':'Ready · press Play or Step');
  var intro=(P.item?'You picked '+P.item.n+'. ':'')+'This scene: '+P.sc.title+'. '+(SAN[P.id]?'Think of it as '+SAN[P.id].charAt(0).toLowerCase()+SAN[P.id].slice(1)+' ':'')+'Used by: '+P.sc.used;
  $('#capTxt').textContent=s?s.c:intro;
  $('#capWhy').innerHTML=s?(s.w?'<b>Why:</b> '+esc(s.w):''):'<b>Why watch it:</b> seeing each hop, in order, is how you learn where data waits, where it can be lost and where it can be duplicated.';
  var show=f&&s&&(s.ty==='fail'||P.i===P.steps.length-1);
  $('#capFix').hidden=!show;if(show)$('#capFix').innerHTML='<b>Fix:</b> '+esc(f.fix);
}
function table(){
  var tb=$('#ftBody'),h='';
  P.steps.forEach(function(s,k){h+='<tr data-k="'+k+'" tabindex="0" class="'+(k===P.i?'cur':'')+(k>P.i?' fut':'')+'" title="'+esc(s.tip||s.c)+'"><td>'+s.n+'</td><td>'+fmt(s.tm)+'</td><td>'+esc(node(s.f).l)+'</td><td>'+esc(node(s.t).l)+'</td><td><span class="ty"><i class="'+s.ty+'"></i>'+TYPES[s.ty]+'</span></td><td class="info">'+esc(s.i)+(s.pr?' <span class="pq">predict</span>':'')+'</td><td>'+fmt(s.ms||0)+'</td></tr>'});
  tb.innerHTML=h;
  var last=P.steps[P.steps.length-1],f=failure();
  $('#flowMeta').textContent=P.steps.length+' steps · '+(f?f.label:'healthy')+' · ends at '+fmt(last?last.end:0);
  var c=tb.querySelector('tr.cur');if(c&&c.scrollIntoView)c.scrollIntoView({block:'nearest'});
}
/* ---- predict ---- */
function predict(s,cont){
  var ov=$('#ov');ov.hidden=false;if(window.showPane)showPane('pCentre');
  ov.innerHTML='<div class="qcard" role="dialog" aria-label="Predict"><div class="lbl" style="color:var(--c-write)">Predict before reveal · step '+s.n+'</div><h3>'+esc(s.pr.q)+'</h3><div id="opts">'+s.pr.o.map(function(o,i){return '<button class="opt" data-o="'+i+'">'+String.fromCharCode(65+i)+'. '+esc(o)+'</button>'}).join('')+'</div><div id="fb"></div><div class="qbtns"><button id="pGo" class="on" disabled>Continue ▶</button><button id="pSkip">Show me</button></div></div>';
  ov.querySelectorAll('.opt').forEach(function(b){b.onclick=function(){var i=+b.dataset.o,ok=i===s.pr.a;ov.querySelectorAll('.opt').forEach(function(x,j){x.classList.toggle('good',j===s.pr.a);x.classList.toggle('bad',j===i&&!ok)});$('#fb').innerHTML='<div class="fbk"><b>'+(ok?'Right.':'Not quite.')+'</b> '+esc(s.pr.x)+'</div>';$('#pGo').disabled=false;$('#pGo').focus()}});
  $('#pGo').onclick=function(){ov.hidden=true;cont()};$('#pSkip').onclick=function(){ov.hidden=true;cont()};
}
/* ---- decode ---- */
var PC=['var(--primary)','var(--c-resp)','var(--c-write)','var(--c-ok)'];
function decode(k){
  var s=P.steps[k];if(!s)return;if(window.showPane&&innerWidth<=900)showPane('pCentre');
  var d=s.d||{p:[['This step',[['From',node(s.f).l,node(s.f).s],['To',node(s.t).l,node(s.t).s],['What moves',s.i,s.tip||'']]]],raw:s.i};
  var bar=d.p.map(function(p,i){return '<div style="flex:'+Math.max(1,p[1].length)+';background:'+PC[i%4]+'">'+esc(p[0])+'</div>'}).join('');
  var fl=d.p.map(function(p,i){return '<div class="ph"><i style="background:'+PC[i%4]+'"></i>'+esc(p[0])+'</div>'+p[1].map(function(f){return '<div class="fld"><div class="k">'+esc(f[0])+(f[3]?'<span class="eg" title="Illustrative value">E.G.</span>':'')+'</div><div class="v">'+esc(f[1])+'</div>'+(f[2]?'<div class="n">'+esc(f[2])+'</div>':'')+'</div>'}).join('')}).join('');
  var dec=$('#dec');dec.hidden=false;
  dec.innerHTML='<div class="dtop"><span class="lbl">Decode · step '+s.n+'</span><span class="ty"><i class="'+s.ty+'"></i>'+TYPES[s.ty]+'</span><span class="sp"></span><button id="dP" aria-label="Previous step">◀</button><button id="dN" aria-label="Next step">▶</button><button id="dX" aria-label="Close decode">✕</button></div>'+
   '<div class="dhead"><b>'+esc(node(s.f).l)+' → '+esc(node(s.t).l)+'</b> · <span class="mono">'+esc(s.i)+'</span><div class="muted">'+esc(s.c)+(s.w?' <b>Why:</b> '+esc(s.w):'')+'</div></div>'+
   '<div class="dbar" aria-hidden="true">'+bar+'</div><div class="dbody"><div>'+fl+'</div><div><div class="ph">Raw</div><pre>'+esc(d.raw)+'</pre></div></div>'+
   '<div class="dleg"><span class="eg">E.G.</span> marks an illustrative value. Colour bands match the sections. ◀ ▶ move between steps, Esc closes.</div>';
  $('#dP').disabled=k<=0;$('#dN').disabled=k>=P.steps.length-1;
  $('#dP').onclick=function(){go(k-1,true)};$('#dN').onclick=function(){go(k+1,true)};$('#dX').onclick=closeDec;
}
function closeDec(){var d=$('#dec');if(d)d.hidden=true}
/* ---- controls ---- */
$('#speed').innerHTML=[0.5,1,2].map(function(v){return '<button data-sp="'+v+'" aria-pressed="'+(v===1)+'">'+v+'x</button>'}).join('');
$('#speed').addEventListener('click',function(e){var b=e.target.closest('[data-sp]');if(!b)return;P.speed=+b.dataset.sp;$('#speed').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)})});
$('#bPlay').onclick=function(){if(P.playing){stop();return}if(P.i>=P.steps.length-1)P.i=-1;closeDec();setPlaying(true);if(!P.busy)stepFwd()};
$('#bStep').onclick=function(){stop();closeDec();stepFwd()};
$('#bBack').onclick=function(){go(Math.max(-1,P.i-1))};
$('#bReset').onclick=function(){go(-1);closeDec()};
$('#fail').onchange=function(e){P.fail=e.target.value;stop();P.i=-1;build();draw();update()};
$('#vMode').addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;P.mode=b.dataset.m;$('#vMode').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});draw()});
$('#ftBody').addEventListener('click',function(e){var r=e.target.closest('tr[data-k]');if(r)go(+r.dataset.k,true)});
$('#ftBody').addEventListener('keydown',function(e){var r=e.target.closest('tr[data-k]');if(r&&e.key==='Enter')go(+r.dataset.k,true)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeDec();$('#ov').hidden=true}});
})();
