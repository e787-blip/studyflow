<title>Picture Find It</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Instrument+Serif&display=swap">
<style>
/* One column: mode, question, picture, answer. StudyFlow's paper, ink and blue. */
:root{--bg:#f3f5fa;--card:#fff;--ink:#1a1d2e;--muted:#5b6275;--line:#dfe3ee;--paper:#f7f9fe;--blue:#3567e0;--good:#157347;--bad:#b3261e;
--ease-out:cubic-bezier(0.23,1,0.32,1);--ease-in-out:cubic-bezier(0.77,0,0.175,1)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#0c0f17;--card:#151a27;--ink:#eef1f8;--muted:#a3abc0;--line:#2a3145;--good:#6fd39b;--bad:#ff9b92;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#0c0f17;--card:#151a27;--ink:#eef1f8;--muted:#a3abc0;--line:#2a3145;--good:#6fd39b;--bad:#ff9b92;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{background:var(--bg);color:var(--ink);font:16px/1.5 "DM Sans",system-ui,sans-serif;padding-block:12px 40px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
main{max-width:460px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
h1{font:400 30px/1.15 "Instrument Serif",Georgia,serif;margin:0;text-wrap:balance}
.muted{color:var(--muted);font-size:14px;margin:0}
.seg{display:grid;grid-template-columns:1fr 1fr 1fr;position:relative;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:3px}
.thumb{position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px)/3);border-radius:9px;background:#3567e0;transition:transform 200ms var(--ease-in-out)}
.seg.learn .thumb{transform:translateX(100%)}
.seg.find .thumb{transform:translateX(200%)}
.bar{height:4px;background:var(--line);border-radius:4px;overflow:hidden}
.bar i{display:block;height:100%;width:100%;background:var(--blue);transform-origin:left;transform:scaleX(0);transition:transform 250ms var(--ease-out)}
.ask{height:92px;overflow:visible}
h1.long{font-size:23px}   /* a long name keeps its size of box, so the picture never jumps under a finger */
.stage{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:6px}
.stage svg{display:block;width:100%;height:auto;max-height:50vh;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.stage [data-part]{cursor:pointer;outline:none}
.stage [data-part]:focus-visible{opacity:.6}
.say{min-height:50px;margin:0;font-weight:500}
.say.good{color:var(--good)}.say.bad{color:var(--bad)}
.row{display:flex;flex-wrap:wrap;gap:8px}
button{height:48px;padding:0 20px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:600 15px "DM Sans",system-ui,sans-serif;cursor:pointer;transition:scale 150ms var(--ease-out)}
button:active{scale:.97}
button:disabled{opacity:.4;cursor:default}
button.primary{background:#3567e0;border-color:#3567e0;color:#fff}
button.chip{height:40px;border-radius:999px;font-weight:500;padding:0 14px}
.seg button{position:relative;border:0;background:none;height:40px;transition:color 200ms ease,scale 150ms var(--ease-out)}
.seg button[aria-pressed="true"]{color:#fff}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px}

.picker{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
.picker button{height:auto;padding:4px 2px;border-radius:10px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11px;font-weight:600;position:relative;min-width:0}
.picker button[aria-pressed="true"]{border-color:var(--blue);box-shadow:0 0 0 1.5px var(--blue) inset}
.picker img{width:100%;height:52px;object-fit:contain;border-radius:6px;background:#f7f9fe}
.badge{position:absolute;top:-5px;right:-3px;min-width:20px;height:20px;border-radius:10px;background:#3567e0;color:#fff;font:700 11px/20px "DM Sans",sans-serif;padding:0 5px}
.review{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:var(--card);border:1.5px solid var(--blue);border-radius:12px;padding:10px 12px;font-weight:600}
.review button{height:40px;border-radius:10px}
details{font-size:14px;color:var(--muted)}
summary{cursor:pointer;padding:6px 0}

/* Everything a player needs fits on one phone screen: question, picture, answer, button. */
main{gap:8px}
body{padding-block:8px 32px}
.picker img{height:38px}
.picker button{padding:3px 1px;gap:0;font-size:9.5px;white-space:nowrap}
.seg button{height:36px}
.ask{height:74px}
h1{font-size:27px}
h1.long{font-size:20px}
.ask .muted{font-size:13px}
.stage svg{max-height:max(280px,calc(100vh - 392px))}
.say{min-height:46px;font-size:15px;line-height:1.45}
.review{flex-wrap:nowrap;padding:5px 6px 5px 12px;font-size:14px}
.review button{height:34px;padding:0 14px;flex:none}

/* Motion. Only transform and opacity, and nothing moves while the student is just looking. */
#veil{opacity:0;transition:opacity 200ms var(--ease-out)}
#veil.on{opacity:1}
.lock,.shake,.ring,.pop{transform-box:fill-box;transform-origin:center}
.lock{animation:lock 220ms var(--ease-out) both}              /* the outline closes onto the part */
.shake{animation:shake 260ms var(--ease-out)}                 /* "no" */
.ring{animation:ring 800ms var(--ease-out) both;opacity:0}    /* "it is over here" */
.pop{animation:pop 180ms var(--ease-out) both}                /* the name tag */
@keyframes lock{from{opacity:0;transform:scale(1.09)}}
@keyframes shake{20%{transform:translateX(-6px)}45%{transform:translateX(5px)}70%{transform:translateX(-2px)}}
@keyframes ring{0%{opacity:0;transform:scale(2.4)}40%{opacity:1;transform:scale(1)}75%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1)}}
@keyframes pop{from{opacity:0;transform:translateY(6px) scale(.95)}}
@keyframes fade{from{opacity:0}}
/* Keyboard answers do not animate. */
.still *{animation:none!important}
.still .ring{display:none}
@media (prefers-reduced-motion:reduce){
  .lock,.shake,.pop{animation:fade 200ms ease both}
  .ring{display:none}
  .thumb,.bar i{transition:none}
}
</style>
<main>
<div class="review" id="review" hidden><span id="reviewText"></span><button class="primary" id="reviewGo">Review now</button></div>
<div class="picker" id="picker" role="group" aria-label="Picture"></div>
<div class="seg" id="seg" role="group" aria-label="Mode"><i class="thumb" aria-hidden="true"></i><button id="mWatch" aria-pressed="true">Watch</button><button id="mLearn" aria-pressed="false">Learn</button><button id="mFind" aria-pressed="false">Find it</button></div>
<div class="bar" aria-hidden="true"><i id="fill"></i></div>
<div class="ask" id="ask" aria-live="polite">
  <p class="muted" id="step"></p>
  <h1 id="q"></h1>
</div>
<div class="stage">
<svg id="art" role="group"><g id="parts"></g><g id="flow" pointer-events="none"></g><g id="veil" pointer-events="none"></g><g id="marks" pointer-events="none"></g></svg>
</div>
<p class="say" id="say" aria-live="polite"></p>
<div class="row" id="acts"></div>
<p class="muted" id="note"></p>
<details><summary>Test tools</summary>
<p id="waiting"></p>
<div class="row"><button id="nextDay">Pretend it is the next day</button><button id="forget">Forget my progress</button></div>
<p>Your progress is saved only in this browser. No expert has checked these drawings or facts.</p>
</details>
</main>
<script>
var PICS=__PICS__;
var P,NAMES={},FACTS={},ASK=[],SMALL={};
/* "Tap Mars", "Tap a disc", otherwise "Tap the ..." */
var ART={mercury:'',venus:'',earth:'',mars:'',jupiter:'',saturn:'',uranus:'',neptune:'',mito:'a ',lysosome:'a ',disc:'a '};
function the(k){return(ART[k]===undefined?'the ':ART[k])+NAMES[k][0]}
var NS='http://www.w3.org/2000/svg';
var art=document.getElementById('art'),marks=document.getElementById('marks'),veil=document.getElementById('veil');
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)');
var mode='watch',allSeen={},seen={},reviewing=false,keyboard=false,queue=[],total=0,done=0,first=0,missed=[],asked=[],target=null,open=false,timer,again=false;
function $(id){return document.getElementById(id)}
function full(k){var n=NAMES[k];return n[0]+(n[1]?' ('+n[1]+')':'')}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function btn(label,primary,fn,cls){var b=document.createElement('button');b.textContent=label;b.className=(primary?'primary ':'')+(cls||'');b.onclick=function(e){keyboard=e.detail===0;fn()};return b}
function bar(x){$('fill').style.transform='scaleX('+x+')'}
function fit(){$('q').className=$('q').textContent.length>26?'long':''}
function say(text,cls){$('say').textContent=text;$('say').className='say'+(cls?' '+cls:'')}
/* New words rise in, so a new question is not missed. */
function rise(el){
  if(keyboard||!el.animate)return;
  var from=reduce&&reduce.matches?{opacity:0}:{opacity:0,transform:'translateY(6px)'};
  el.animate([from,{opacity:1,transform:'none'}],{duration:200,easing:'cubic-bezier(0.23,1,0.32,1)'});
}
function clearMarks(){marks.textContent='';veil.setAttribute('class','')}
function still(){marks.setAttribute('class',keyboard?'still':'');veil.style.transition=keyboard?'none':''}
function groups(part){return art.querySelectorAll('#parts [data-part="'+part+'"]')}
function rectOf(node,group){
  var r=node.getBBox(),m=group.transform.baseVal.consolidate();
  if(!m)return r;
  var xs=[],ys=[];
  [[r.x,r.y],[r.x+r.width,r.y],[r.x,r.y+r.height],[r.x+r.width,r.y+r.height]].forEach(function(q){var t=m.matrix;xs.push(t.a*q[0]+t.c*q[1]+t.e);ys.push(t.b*q[0]+t.d*q[1]+t.f)});
  var x=Math.min.apply(null,xs),y=Math.min.apply(null,ys);
  return{x:x,y:y,width:Math.max.apply(null,xs)-x,height:Math.max.apply(null,ys)-y};
}
function box(part){
  var a=1e9,b=1e9,c=-1e9,d=-1e9,list=groups(part);
  /* a part that comes in several pieces is pointed at on its first piece */
  var one=P.multi.indexOf(part)>=0;
  Array.prototype.some.call(list,function(g){
    var r=rectOf(one?g.querySelector(':scope > circle, :scope > ellipse, :scope > path, :scope > rect'):g,g);
    a=Math.min(a,r.x);b=Math.min(b,r.y);c=Math.max(c,r.x+r.width);d=Math.max(d,r.y+r.height);return one;
  });
  return{x:a,y:b,w:c-a,h:d-b,cx:(a+c)/2,cy:(b+d)/2};
}
function el(name,attrs,parent){var e=document.createElementNS(NS,name);for(var k in attrs)e.setAttribute(k,attrs[k]);(parent||marks).appendChild(e);return e}
/* An outline drawn over a part. A copy of its shapes, so it works in every browser. */
function outline(part,color,cls,delay){
  var g=el('g',{'class':cls||'','data-outline':part});if(delay)g.style.animationDelay=delay+'ms';
  /* overlapping circles (a cloud, a bush): a wider line with the part laid back on top shows only the outside edge */
  var puffs=Array.prototype.some.call(groups(part),function(src){return src.querySelectorAll(':scope > circle:not([pointer-events]):not([data-skip]):not([fill-opacity="0"])').length>2});
  [['#ffffff',puffs?15:8],[color,puffs?9:4.5]].forEach(function(s){
    groups(part).forEach(function(src){
      var into=el('g',src.getAttribute('transform')?{transform:src.getAttribute('transform')}:{},g);
      Array.prototype.forEach.call(src.children,function(n){
        if(n.getAttribute('pointer-events')==='none'||n.getAttribute('data-skip'))return;
        if(part==='trachea'&&n.nodeName==='rect')return;   /* outline the tube; thick lines swallow its small rings */
        var c=n.cloneNode(false);c.setAttribute('fill','none');c.setAttribute('stroke',s[0]);c.setAttribute('stroke-width',s[1]);c.setAttribute('stroke-linejoin','round');c.removeAttribute('stroke-dasharray');c.removeAttribute('opacity');into.appendChild(c);
      });
    });
  });
  if(puffs)groups(part).forEach(function(src){var cover=src.cloneNode(true);['data-part','tabindex','role','aria-label','style'].forEach(function(a){cover.removeAttribute(a)});g.appendChild(cover)});
}
/* A circle that closes on a small part, so it can be found. */
function ring(part,color,delay){
  var b=box(part);if(Math.max(b.w,b.h)>70)return;
  var c=el('circle',{cx:b.cx,cy:b.cy,r:Math.max(b.w,b.h)/2+10,fill:'none',stroke:color,'stroke-width':3,'class':'ring'});c.style.animationDelay=(delay||0)+'ms';
}
function tag(part,color,delay,here){
  var b=box(part),at=el('g',{}),g=el('g',{'class':'pop'},at);g.style.animationDelay=(delay||0)+'ms';
  var t=el('text',{'text-anchor':'middle','font-family':'DM Sans, system-ui, sans-serif','font-size':15,'font-weight':700,fill:'#1a1d2e'},g);
  t.textContent=cap(NAMES[part][0]);
  var w=t.getComputedTextLength()+18;
  var v=P.vb,spot=here||P.at[part];
  var x=spot?spot[0]:b.cx,y=spot?spot[1]:(b.h>100?b.cy:b.y-18);
  x=Math.max(v[0]+w/2+4,Math.min(v[0]+v[2]-w/2-4,x));
  if(y<v[1]+18)y=b.y+b.h+20;
  y=Math.max(v[1]+18,Math.min(v[1]+v[3]-16,y));
  var r=el('rect',{x:-w/2,y:-14,width:w,height:25,rx:8,fill:'#ffffff',stroke:color,'stroke-width':2},g);g.insertBefore(r,t);
  t.setAttribute('y',4);
  at.setAttribute('transform','translate('+x+' '+y+')');
}
/* Learn: everything else dims and the tapped part stays bright. */
function spotlight(part){
  marks.textContent='';
  var whole=P.noclone.indexOf(part)>=0;      /* a background part would hide what sits on it */
  veil.setAttribute('class',whole?'':'on');
  if(!whole)groups(part).forEach(function(src){var c=src.cloneNode(true);['data-part','tabindex','role','aria-label'].forEach(function(a){c.removeAttribute(a)});marks.appendChild(c)});
  outline(part,'#3567e0','lock');
  if(part==='trachea')groups(part).forEach(function(src){src.querySelectorAll('rect').forEach(function(r){marks.appendChild(r.cloneNode(false))})});
  tag(part,'#3567e0',60);
}
/* ---- Watch: the picture moves, one step at a time. Nothing moves in Learn or Find it. ---- */
var flow=document.getElementById('flow'),stepAt=0,playing=false,clock=0,lastT=null,raf=0,movers=[],turns=[],undo=[],playBtn=null;
function stopFlow(){
  cancelAnimationFrame(raf);raf=0;playing=false;flow.textContent='';
  undo.forEach(function(f){f()});undo=[];movers=[];turns=[];
}
function hideStill(g){g.style.opacity='0';undo.push(function(){g.style.opacity=''})}
function draw(t){
  movers.forEach(function(m){
    var sp=m.spec,u=(((t/sp.dur+m.off)%1)+1)%1,pt=m.path.getPointAtLength(u*m.len),x=pt.x,y=pt.y,k=1,o=1;
    if(sp.wobble)x+=Math.sin(u*Math.PI*4+m.off*6)*sp.wobble;
    if(sp.grow)k=sp.grow[0]+(sp.grow[1]-sp.grow[0])*u;
    var f=sp.fade===undefined?.15:sp.fade;if(f)o=Math.max(0,Math.min(1,u/f,(1-u)/f));
    if(sp.behind&&y<sp.behind[1]&&Math.hypot(x-sp.behind[0],y-sp.behind[1])<sp.behind[2])o=0;
    if(m.home){x-=m.home[0];y-=m.home[1]}
    m.g.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')'+(k!==1?' scale('+k.toFixed(2)+')':''));
    m.g.setAttribute('opacity',o.toFixed(2));
  });
  var e=Math.min(1,t/.8);e=e<.5?4*e*e*e:1-Math.pow(2-2*e,3)/2;
  turns.forEach(function(q){q.g.setAttribute('transform','rotate('+(q.t.deg*e).toFixed(1)+' '+q.t.at[0]+' '+q.t.at[1]+')')});
}
function frame(now){
  if(lastT!==null)clock+=Math.min(.05,(now-lastT)/1000);
  lastT=now;draw(clock);raf=requestAnimationFrame(frame);
}
function play(on){
  playing=on;cancelAnimationFrame(raf);lastT=null;
  if(on)raf=requestAnimationFrame(frame);
  if(playBtn)playBtn.textContent=on?'Pause':'Play';
}
function startStep(i){
  stopFlow();clearMarks();still();stepAt=i;clock=0;
  var st=P.steps[i],n=P.steps.length;
  function track(d){var p=el('path',{d:d,fill:'none',stroke:'none'},flow);return{p:p,len:p.getTotalLength()}}
  (st.hide||[]).forEach(function(k){groups(k).forEach(hideStill)});
  (st.clone||[]).forEach(function(cl){
    var src=groups(cl.part)[cl.index||0],t=track(cl.path),wrap=el('g',{},flow),copy=src.cloneNode(true);
    ['data-part','tabindex','role','aria-label','style'].forEach(function(a){copy.removeAttribute(a)});
    wrap.appendChild(copy);hideStill(src);
    movers.push({g:wrap,path:t.p,len:t.len,spec:{dur:cl.dur,fade:.08},off:cl.phase||0,home:cl.home});
  });
  st.emit.forEach(function(em){
    var t=track(em.path);
    for(var k=0;k<em.n;k++){
      var g=el('g',{},flow);g.innerHTML=em.shape;
      movers.push({g:g,path:t.p,len:t.len,spec:em,off:k/em.n+(em.phase||0),home:null});
    }
  });
  (st.turn||[]).forEach(function(tn){groups(tn.part).forEach(function(g){turns.push({g:g,t:tn});undo.push(function(){g.removeAttribute('transform')})})});
  $('step').textContent='Step '+(i+1)+' of '+n;$('q').textContent=st.name;fit();say(st.text);bar((i+1)/n);
  if(st.tag)tag(st.tag,'#3567e0',150,st.tagAt);   /* beside the action, not on top of it */
  var acts=$('acts');acts.textContent='';
  var back=btn('Back',false,function(){startStep(stepAt-1)});back.disabled=i===0;acts.appendChild(back);
  playBtn=btn('Pause',false,function(){play(!playing)});acts.appendChild(playBtn);
  var next=i<n-1?btn('Next step',true,function(){startStep(stepAt+1)}):btn('Learn the parts',true,function(){setMode('learn')});
  acts.appendChild(next);if(keyboard)next.focus({preventScroll:true});
  rise($('ask'));rise($('say'));
  /* With reduced motion the step is shown as a still frame, and Play is there for anyone who wants it. */
  var calm=reduce&&reduce.matches;
  draw(calm?1.3:0);play(!calm);
}
function segTo(m){
  $('seg').className='seg'+(m==='watch'?'':' '+m);
  $('mWatch').setAttribute('aria-pressed',m==='watch');$('mLearn').setAttribute('aria-pressed',m==='learn');$('mFind').setAttribute('aria-pressed',m==='find');
}
function explore(part){
  if(!part)return;
  seen[part]=true;still();spotlight(part);
  var n=Object.keys(seen).length,all=Object.keys(NAMES).length;
  $('step').textContent=n+' of '+all+' parts explored';
  $('q').textContent=cap(full(part));fit();say(FACTS[part]);bar(n/all);rise($('ask'));rise($('say'));
}
function setMode(m){
  stopFlow();mode=m;reviewing=false;clearTimeout(timer);clearMarks();still();open=false;
  segTo(m);
  if(m==='watch'){open=false;startStep(0)}
  else if(m==='learn'){
    var n=Object.keys(seen).length,all=Object.keys(NAMES).length;
    $('step').textContent=n?n+' of '+all+' parts explored':'Start here';
    $('q').textContent='Tap any part';say('You will see its name and what it does.');bar(n/all);
    $('acts').textContent='';$('acts').appendChild(btn('I am ready to play',true,function(){setMode('find')}));
    rise($('ask'));
  }else start(ASK);
  banner();
}
function start(list){
  clearTimeout(timer);stopFlow();mode='find';segTo('find');
  queue=shuffle(list.slice()).map(function(k){return{k:k,retry:false}});
  total=list.length;done=0;first=0;missed=[];asked=list.slice();next();banner();
}
function next(){
  clearTimeout(timer);clearMarks();still();$('acts').textContent='';say('');
  if(!queue.length)return finish();
  var item=queue.shift();target=item.k;again=item.retry;open=true;
  $('step').textContent=again?'You missed this one before. Try again.':(reviewing?'Review: ':'')+done+' of '+total+' done';
  $('q').textContent='Tap '+(ART[target]===undefined?'the ':ART[target])+full(target);fit();
  bar(done/total);rise($('ask'));
}
function partAt(x,y){var e=document.elementFromPoint(x,y);var g=e&&e.closest&&e.closest('#parts [data-part]');return g?g.getAttribute('data-part'):null}
function around(x,y,max,test){
  for(var r=4;r<=max;r+=3)for(var a=0;a<8;a++){var p=partAt(x+r*Math.cos(a*Math.PI/4),y+r*Math.sin(a*Math.PI/4));if(p&&test(p))return p}
  return null;
}
function right(part){return part===target||!!(P.accepts[target]&&P.accepts[target][part])}
function answer(part,x,y){
  if(!open)return;
  var ok=part&&right(part);
  if(!ok&&x!==undefined&&SMALL[target]&&around(x,y,11,function(p){return p===target})){ok=true;part=target}
  if(!part){say('That spot is not a part. Tap one of the shapes.');return}
  open=false;clearMarks();still();
  if(!again)schedule(target,ok);          /* only a first try counts */
  if(ok){
    done++;if(!again)first++;
    outline(target,'#157347','lock');tag(target,'#157347',80);
    say(part!==target?P.accepts[target][part]:'Yes, you found '+the(target)+'.','good');bar(done/total);
    timer=setTimeout(next,window.FAST?0:1400);
  }else{
    if(!again){missed.push(target);queue.splice(Math.min(2,queue.length),0,{k:target,retry:true})}else done++;
    /* red shakes first, then the eye is led to the right place */
    outline(part,'#b3261e','shake');outline(target,'#3567e0','lock',280);ring(target,'#3567e0',280);tag(target,'#3567e0',420);
    say('Not quite. Red is what you tapped: '+the(part)+'. Blue shows '+the(target)+'.','bad');
    var b=btn('Got it',true,next);$('acts').appendChild(b);b.focus({preventScroll:true});
  }
  rise($('say'));
}
function finish(){
  open=false;target=null;bar(1);$('step').textContent=reviewing?'Review finished':'Finished';
  $('q').textContent=first+' of '+total+' on the first try';
  /* the round's parts light up one after another: green found first time, blue to practice */
  asked.forEach(function(k,i){outline(k,missed.indexOf(k)<0?'#157347':'#3567e0','lock',i*70)});
  say(missed.length?'Green parts you knew. The '+(missed.length===1?'one you missed comes':missed.length+' you missed come')+' back tomorrow. Tap a name to see it.':'You found every part on the first try.');
  rise($('ask'));
  var acts=$('acts');
  missed.forEach(function(k){acts.appendChild(btn(cap(NAMES[k][0]),false,function(){clearMarks();still();spotlight(k);say(cap(full(k))+': '+FACTS[k]);rise($('say'))},'chip'))});
  var row=document.createElement('div');row.className='row';row.style.width='100%';
  if(missed.length){var m=missed.slice();row.appendChild(btn('Practice what I missed',true,function(){reviewing=false;start(m)}))}
  row.appendChild(btn('Play again',!missed.length,function(){reviewing=false;start(ASK)}));
  acts.appendChild(row);
  banner();
}
art.addEventListener('click',function(e){
  keyboard=false;
  var g=e.target.closest('#parts [data-part]'),part=g?g.getAttribute('data-part'):null;
  if(mode==='watch'){play(!playing);return}
  if(mode==='learn'){
    /* the part under the finger wins; a near miss only helps when nothing is under it */
    if(!part)part=around(e.clientX,e.clientY,11,function(p){return SMALL[p]});
    explore(part);
  }else answer(part,e.clientX,e.clientY);
});
/* Keyboard: every part can be reached with Tab. The label gives no name away. */
art.addEventListener('keydown',function(e){
  if(e.key!=='Enter'&&e.key!==' ')return;
  var g=e.target.closest('#parts [data-part]');if(!g||mode==='watch')return;
  e.preventDefault();keyboard=true;var p=g.getAttribute('data-part');
  if(mode==='learn')explore(p);else answer(p);
});
$('mLearn').onclick=function(e){keyboard=e.detail===0;if(mode!=='learn')setMode('learn')};
$('mFind').onclick=function(e){keyboard=e.detail===0;if(mode!=='find')setMode('find')};
/* ---- Step 3: what you miss comes back on another day ----
   Miss it: back tomorrow. Get it right on a review day: back in 3 days, then 7, then it is learned. */
var KEY='picture-find-it-v1',GAP=[1,3,7],S={due:{},offset:0};
try{var old=JSON.parse(localStorage.getItem(KEY));if(old&&old.due)S=old}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function today(){return Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000)+S.offset}
function schedule(part,ok){
  var k=P.id+':'+part,r=S.due[k];
  if(!ok)S.due[k]={box:0,at:today()+1};
  else if(r&&r.at<=today()){r.box++;if(r.box>=GAP.length)delete S.due[k];else r.at=today()+GAP[r.box]}
  save();
}
function dueFor(pic){return pic.parts.map(function(a){return a[0]}).filter(function(p){var r=S.due[pic.id+':'+p];return r&&r.at<=today()})}
function banner(){
  var n=0;PICS.forEach(function(pic,i){
    var d=dueFor(pic).length;n+=d;
    var b=$('picker').children[i],old=b.querySelector('.badge');if(old)b.removeChild(old);
    if(d){var s=document.createElement('span');s.className='badge';s.textContent=d;s.setAttribute('aria-label',d+' to review');b.appendChild(s)}
  });
  $('review').hidden=!n||open;
  $('reviewText').textContent=n===1?'1 part is ready to review':n+' parts are ready to review';
  var all=Object.keys(S.due).length;
  $('waiting').textContent=all?all+(all===1?' part is':' parts are')+' on your review list.':'Your review list is empty.';
}
function review(){
  var i=PICS.indexOf(P);
  if(!dueFor(P).length)for(i=0;i<PICS.length&&!dueFor(PICS[i]).length;i++);
  if(i>=PICS.length)return;
  mount(i);reviewing=true;start(dueFor(P));
  $('q').scrollIntoView&&$('picker').scrollIntoView({block:'nearest'});
}
function mount(i){
  clearTimeout(timer);stopFlow();P=PICS[i];NAMES={};FACTS={};SMALL={};open=false;reviewing=false;
  P.parts.forEach(function(a){NAMES[a[0]]=a[2]?[a[1],a[2]]:[a[1]];FACTS[a[0]]=a[3]});
  P.small.forEach(function(k){SMALL[k]=1});ASK=P.ask;
  seen=allSeen[P.id]=allSeen[P.id]||{};
  art.setAttribute('viewBox',P.vb.join(' '));art.setAttribute('aria-label',P.note);
  marks.textContent='';veil.setAttribute('class','');
  $('parts').innerHTML=P.art;veil.innerHTML=P.veil;$('note').textContent=P.note;
  art.querySelectorAll('#parts [data-part]').forEach(function(g,n){
    g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label','Spot '+(n+1));
  });
  Array.prototype.forEach.call($('picker').children,function(b,n){b.setAttribute('aria-pressed',n===i)});
}
PICS.forEach(function(pic,i){
  var b=document.createElement('button'),img=document.createElement('img'),t=document.createElement('span');
  img.alt='';img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+pic.vb[2]+'" height="'+pic.vb[3]+'" viewBox="'+pic.vb.join(' ')+'">'+pic.art+'</svg>');
  t.textContent=pic.short;b.appendChild(img);b.appendChild(t);
  b.onclick=function(e){keyboard=e.detail===0;mount(i);setMode('watch')};
  $('picker').appendChild(b);
});
$('reviewGo').onclick=function(e){keyboard=e.detail===0;review()};
$('nextDay').onclick=function(){S.offset++;save();banner()};
$('forget').onclick=function(){S={due:{},offset:0};save();banner()};
$('mWatch').onclick=function(e){keyboard=e.detail===0;if(mode!=='watch')setMode('watch')};
mount(0);setMode('watch');
</script>
