/* Ahmed Nabil — portfolio motion & interaction, shared by / and /ar/ */
(function(){
"use strict";
var D=document,root=D.documentElement;
var flat=root.classList.contains('flat');
var calm=root.classList.contains('calm');
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var pad=function(n){return n<10?'0'+n:''+n};
var clamp=function(v,a,b){return v<a?a:(v>b?b:v)};
var $=function(s,r){return (r||D).querySelector(s)};
var $$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};

/* =========================================================
   CAROUSEL ENGINE — shared by Work and Services
   ========================================================= */
function carousel(cfg){
  var stage=cfg.stage;if(!stage)return;
  var items=$$(cfg.sel,stage),N=items.length;if(!N)return;
  if(flat){if(cfg.flatInit)cfg.flatInit(items);return}
  var pos=0,target=0,down=false,dragging=false,pid=null,startX=0,startPos=0,lastX=0,lastT=0,vel=0,moved=0,raf=null,lastIdx=-1,hov=-1,unit=300,lastW=0,wAcc=0,wLock=0;
  function wrap(o){o=((o%N)+N)%N;return o>N/2?o-N:o}
  var sg=function(){return root.dir==='rtl'?-1:1};
  function layout(){unit=cfg.geo(stage,items);cfg.size(stage,items);lastW=innerWidth}
  function render(){
    for(var i=0;i<N;i++){
      var c=items[i],o=wrap(i-pos),ao=Math.abs(o),t=cfg.place(o,ao),lift=(i===hov&&ao<.5)?-6:0,m=sg();
      c.style.transform='translate3d(calc(-50% + '+(t.x*m).toFixed(2)+'px),calc(-50% + '+((t.y||0)+lift).toFixed(2)+'px),'+t.z.toFixed(2)+'px) rotateY('+(t.r*m).toFixed(2)+'deg) rotateZ('+((t.rz||0)*m).toFixed(2)+'deg) scale('+t.s.toFixed(3)+')';
      c.style.opacity=t.op.toFixed(3);
      c.style.zIndex=String(t.zi!=null?t.zi:1000-Math.round(ao*100));
      if(t.dim!=null)c.style.setProperty('--dim',t.dim.toFixed(3));
      c.style.visibility=t.op<.01?'hidden':'visible';
      c.style.pointerEvents=t.op>.35?'auto':'none';
      var on=ao<.5;
      if(on!==c._on){
        c._on=on;c.classList.toggle('on',on);
        if(on)c.removeAttribute('aria-hidden');else c.setAttribute('aria-hidden','true');
        $$('a,button',c).forEach(function(a){a.tabIndex=on?0:-1});
      }
    }
    var idx=((Math.round(pos)%N)+N)%N;
    if(idx!==lastIdx&&dragging&&navigator.vibrate){try{navigator.vibrate(5)}catch(_){}}
    if(idx!==lastIdx){lastIdx=idx;cfg.count.innerHTML=pad(idx+1)+'<small>/ '+pad(N)+'</small>'}
  }
  function tick(){
    var d=target-pos;
    if(Math.abs(d)<.0008){pos=target;render();raf=null;return}
    pos+=d*cfg.ease;render();raf=requestAnimationFrame(tick);
  }
  function go(n,instant){target=n;if(instant){pos=target;render();return}if(!raf)raf=requestAnimationFrame(tick)}
  items.forEach(function(c,i){
    c.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hov=i;render()}});
    c.addEventListener('pointerleave',function(){if(hov===i){hov=-1;render()}});
  });
  /* drag: pointer capture only starts once the finger/mouse has really moved,
     so taps on "Visit site" still open the link */
  stage.addEventListener('pointerdown',function(e){
    if(e.pointerType==='mouse'&&e.button!==0)return;
    down=true;dragging=false;moved=0;pid=e.pointerId;startX=lastX=e.clientX;lastT=performance.now();vel=0;
  });
  stage.addEventListener('pointermove',function(e){
    if(!down||e.pointerId!==pid)return;
    var now=performance.now(),dx=e.clientX-lastX,dt=Math.max(1,now-lastT);
    moved=Math.max(moved,Math.abs(e.clientX-startX));
    if(!dragging){
      if(Math.abs(e.clientX-startX)<7)return;
      dragging=true;if(raf){cancelAnimationFrame(raf);raf=null}
      startX=e.clientX;startPos=pos;stage.classList.add('drag');
      try{stage.setPointerCapture(pid)}catch(_){}
    }
    pos=startPos-sg()*(e.clientX-startX)/unit;
    vel=vel*.7+(-sg()*dx/dt/unit)*.3;
    lastX=e.clientX;lastT=now;render();
  });
  function end(){
    if(!down)return;down=false;
    if(!dragging)return;dragging=false;stage.classList.remove('drag');
    if(performance.now()-lastT>90)vel=0;
    var from=Math.round(startPos),to=Math.round(pos+clamp(vel*cfg.fling,-2,2)),dp=pos-startPos;
    if(to===from&&Math.abs(dp)>.18)to=from+(dp>0?1:-1); /* a short, slow swipe still counts */
    go(to);
  }
  stage.addEventListener('pointerup',end);
  stage.addEventListener('pointercancel',end);
  stage.addEventListener('lostpointercapture',end);
  stage.addEventListener('click',function(e){
    if(moved>10){e.preventDefault();e.stopPropagation();moved=0;return}
    var c=e.target.closest?e.target.closest(cfg.sel):null;if(!c)return;
    var d=Math.round(wrap(items.indexOf(c)-pos));
    if(d){e.preventDefault();go(Math.round(pos)+d)}
  },true);
  /* trackpad: horizontal two-finger swipe */
  stage.addEventListener('wheel',function(e){
    if(Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.2)return;
    e.preventDefault();
    var now=performance.now();if(now<wLock)return;
    wAcc+=e.deltaX*sg();
    if(Math.abs(wAcc)>28){go(Math.round(target)+(wAcc>0?1:-1));wAcc=0;wLock=now+380}
  },{passive:false});
  stage.addEventListener('keydown',function(e){
    var k=e.key;
    var fw=sg()>0?'ArrowRight':'ArrowLeft',bw=sg()>0?'ArrowLeft':'ArrowRight';
    if(k===fw||k==='ArrowDown'){e.preventDefault();go(Math.round(target)+1)}
    else if(k===bw||k==='ArrowUp'){e.preventDefault();go(Math.round(target)-1)}
    else if(k==='Home'){e.preventDefault();go(0)}
    else if(k==='End'){e.preventDefault();go(N-1)}
  });
  cfg.prev.addEventListener('click',function(){go(Math.round(target)-1)});
  cfg.next.addEventListener('click',function(){go(Math.round(target)+1)});
  var rt;
  addEventListener('resize',function(){
    if(innerWidth===lastW)return; /* ignore mobile toolbar show/hide */
    clearTimeout(rt);rt=setTimeout(function(){layout();go(Math.round(pos),true)},140);
  });
  /* AUTOPLAY on every screen size. The bar under the counter fills up like a story timer;
     touching, dragging, hovering the front card or tabbing in pauses it, and it resumes 3.5 s later. */
  var inView=false,hoverFront=false,focused=false,lastUser=0,timer=null,resumeT=null,ms=cfg.auto*(calm?1.4:1),fill=cfg.fill;
  function canPlay(){return !D.hidden&&inView&&!hoverFront&&!focused&&!down}
  function freeze(){
    if(timer){clearTimeout(timer);timer=null}
    var w=fill.getBoundingClientRect().width,pw=fill.parentNode.getBoundingClientRect().width||1;
    fill.style.transition='width .3s ease';fill.style.width=(w/pw*100).toFixed(1)+'%';
  }
  function play(){
    if(timer){clearTimeout(timer);timer=null}
    if(!canPlay())return;
    fill.style.transition='none';fill.style.width='0%';void fill.offsetWidth;
    fill.style.transition='width '+ms+'ms linear';fill.style.width='100%';
    timer=setTimeout(function(){timer=null;go(Math.round(target)+1);play()},ms);
  }
  function userAct(){lastUser=performance.now();freeze();clearTimeout(resumeT);resumeT=setTimeout(play,3500)}
  ['pointerdown','keydown','wheel'].forEach(function(t){stage.addEventListener(t,userAct,{passive:true})});
  ['pointerup','pointercancel'].forEach(function(t){stage.addEventListener(t,function(){clearTimeout(resumeT);resumeT=setTimeout(play,3500)})});
  [cfg.prev,cfg.next].forEach(function(b){b.addEventListener('click',userAct)});
  items.forEach(function(c){
    c.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&c._on){hoverFront=true;freeze()}});
    c.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&hoverFront){hoverFront=false;clearTimeout(resumeT);resumeT=setTimeout(play,900)}});
  });
  stage.addEventListener('focusin',function(){if(stage.matches(':focus-visible')||D.activeElement!==stage){focused=true;freeze()}});
  stage.addEventListener('focusout',function(){focused=false;clearTimeout(resumeT);resumeT=setTimeout(play,1500)});
  D.addEventListener('visibilitychange',function(){if(D.hidden)freeze();else play()});
  var hinted=false;
  function seen(v){
    inView=v;
    if(!v){freeze();return}
    /* first time a phone user sees it: a small nudge that says "swipe me", then autoplay */
    if(!hinted&&innerWidth<821&&!lastUser){hinted=true;setTimeout(function(){
      if(lastUser||target!==0){play();return}go(.28);
      setTimeout(function(){if(!lastUser&&target===.28)go(0);play()},520);
    },450)}
    else if(!timer)play();
  }
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen(es[0].isIntersecting)},{threshold:.25}).observe(stage);
  else seen(true);
  layout();go(0,true);
  var relayout=function(){layout();render()};
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(relayout);
  addEventListener('load',relayout);
  return{relayout:relayout,items:items};
}

/* equal title heights for the service cards */
function titleRow(items){
  var th=0;
  items.forEach(function(c){var t=c.querySelector('h3');if(t){t.style.minHeight='0';th=Math.max(th,t.offsetHeight)}});
  if(th){th=Math.round(th);items.forEach(function(c){var t=c.querySelector('h3');if(t)t.style.minHeight=th+'px'})}
}
function equalH(items){
  items.forEach(function(c){c.style.height='auto'});
  var h=0;items.forEach(function(c){h=Math.max(h,c.offsetHeight)});
  h=Math.round(h);items.forEach(function(c){c.style.height=h+'px'});return h;
}

/* Work: 3D coverflow */
var workC=carousel({
  stage:$('#stage3d'),sel:'.card',count:$('#count'),fill:$('#pfill'),prev:$('#prev'),next:$('#next'),ease:.1,fling:260,auto:3800,
  geo:function(stage,items){
    var w=stage.clientWidth,cw=items[0].offsetWidth||Math.min(560,w*.86);
    /* phones: a swipeable card deck. Wider screens: 3D coverflow */
    this.deck=w<640;stage.classList.toggle('deck',this.deck);
    this.cw=cw;this.pk=13;
    this.gap=cw*.76;this.depth=cw*.36;this.rot=32;
    return this.deck?cw*.9:this.gap;
  },
  size:function(stage,items){var h=equalH(items);this.h=h;stage.style.setProperty('--ch',(h+(this.deck?this.pk*3+12:0))+'px')},
  place:function(o,ao){
    if(this.deck){
      var pk=this.pk,base=pk*1.5+4;
      if(o<0){ /* the card you swiped: flies off to the left with a tilt */
        var t=Math.max(o,-1.3);
        return{x:t*this.cw*1.15,y:base+t*t*26,z:0,r:0,rz:t*16,s:1,op:o>-.6?1:Math.max(0,1-(-o-.6)*2.5),zi:2000,dim:0};
      }
      var d=Math.min(o,3.4); /* cards waiting behind, peeking out on top */
      return{x:0,y:base-d*pk-d*.06*this.h/2,z:0,r:0,rz:0,s:1-d*.06,op:o<3?1:Math.max(0,1-(o-3)*2.5),zi:1000-Math.round(o*100),dim:Math.min(d,3)*.17};
    }
    return{x:o*this.gap,y:0,z:-Math.pow(Math.min(ao,5),1.5)*this.depth,r:clamp(-o*this.rot,-60,60),rz:0,
      s:1-Math.min(ao,3)*.04,op:ao<=.35?1:Math.max(0,1-(ao-.35)*.5),dim:Math.min(ao,2)*.22};
  }
});

/* Services: flat ribbon with a light tilt */
var svcC=carousel({
  stage:$('#svcstage'),sel:'.svc',count:$('#scount'),fill:$('#sfill'),prev:$('#sprev'),next:$('#snext'),ease:.11,fling:240,auto:3000,
  flatInit:function(items){var f=function(){titleRow(items)};f();addEventListener('resize',f);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(f)},
  geo:function(stage,items){
    var w=stage.clientWidth,mob=w<820;
    var cw=Math.round(mob?Math.min(330,w*.74):Math.max(250,Math.min(400,w*.3)));
    this.step=cw+(mob?14:20);this.dz=mob?44:70;this.ry=mob?6:9;
    stage.style.setProperty('--cw',cw+'px');return this.step;
  },
  size:function(stage,items){
    items.forEach(function(c){c.style.height='auto'});titleRow(items);
    var h=equalH(items);stage.style.setProperty('--sh',h+'px');stage.style.height=(h+(innerWidth<820?26:36))+'px';
  },
  place:function(o,ao){
    return{x:o*this.step,z:-Math.min(ao,3)*this.dz,r:clamp(o*this.ry,-24,24),s:1-Math.min(ao,3)*.045,op:ao<.5?1:Math.max(0,1-(ao-.5)*.62)};
  }
});

/* =========================================================
   DRAG BUBBLE — follows the mouse over both carousels
   ========================================================= */
if(fine&&!flat){
  root.classList.add('fine');
  var dc=$('#dragcur'),dx=-200,dy=-200,tx=-200,ty=-200,dcOn=false,dcRaf=null;
  var dcLoop=function(){dx+=(tx-dx)*.22;dy+=(ty-dy)*.22;dc.style.transform='translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0)';
    if(Math.abs(tx-dx)>.3||Math.abs(ty-dy)>.3)dcRaf=requestAnimationFrame(dcLoop);else dcRaf=null};
  $$('.stage3d,.svcstage').forEach(function(st){
    st.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;dcOn=true;tx=dx=e.clientX;ty=dy=e.clientY;dc.classList.add('on');if(!dcRaf)dcRaf=requestAnimationFrame(dcLoop)});
    st.addEventListener('pointermove',function(e){if(!dcOn)return;tx=e.clientX;ty=e.clientY;
      var overLink=e.target.closest&&e.target.closest('a,button');dc.classList.toggle('on',!overLink);st.style.cursor=overLink?'pointer':'';
      if(!dcRaf)dcRaf=requestAnimationFrame(dcLoop)});
    st.addEventListener('pointerleave',function(){dcOn=false;dc.classList.remove('on','down')});
    st.addEventListener('pointerdown',function(){dc.classList.add('down')});
    addEventListener('pointerup',function(){dc.classList.remove('down')});
  });
}

/* =========================================================
   HERO
   ========================================================= */
var hero=$('.hero'),panel=$('#panel'),fig=$('#fig'),glow=$('#glow');
/* NAME: types itself, holds, deletes, and starts again — forever.
   An invisible copy keeps the space, so nothing around the name moves.
   Typing works on whole substrings, so Arabic letters stay joined. */
var TW={lines:$$('.name>span'),txt:['',''],n:0,dir:1,t:null,caret:D.createElement('b')};
TW.caret.className='caret';TW.caret.setAttribute('aria-hidden','true');
function twBuild(t1,t2){
  if(flat)return;
  clearTimeout(TW.t);TW.txt=[t1,t2];TW.n=0;TW.dir=1;
  TW.lines.forEach(function(s,i){s.innerHTML='<span class="gh">'+TW.txt[i]+'</span><span class="ty"><span class="tx"></span></span>'});
  root.classList.add('tw');twShow(0);TW.t=setTimeout(twStep,450);
}
function twShow(k){
  var a=Array.from(TW.txt[0]),b=Array.from(TW.txt[1]);
  var tx=$$('.name .tx');
  tx[0].textContent=a.slice(0,Math.min(k,a.length)).join('');
  tx[1].textContent=b.slice(0,Math.max(0,k-a.length)).join('');
  var host=k<=a.length?tx[0]:tx[1];host.parentNode.appendChild(TW.caret);
}
function twStep(){
  var L1=Array.from(TW.txt[0]).length,TLn=L1+Array.from(TW.txt[1]).length;
  if(TW.dir>0){
    if(TW.n<TLn){TW.n++;twShow(TW.n);TW.caret.classList.add('busy');TW.t=setTimeout(twStep,TW.n===L1?320:(calm?150:100)+Math.random()*80)}
    else{TW.dir=-1;TW.caret.classList.remove('busy');TW.t=setTimeout(twStep,2600)}
  }else{
    if(TW.n>0){TW.n--;twShow(TW.n);TW.caret.classList.add('busy');TW.t=setTimeout(twStep,TW.n===L1?160:50)}
    else{TW.dir=1;TW.caret.classList.remove('busy');TW.t=setTimeout(twStep,700)}
  }
}
var NAME=TW.lines.map(function(s){return s.textContent.trim()});
twBuild(NAME[0],NAME[1]);
var px=0,py=0,pxT=0,pyT=0,ploop=null;
function heroFx(){
  if(flat)return;
  var h=hero.offsetHeight||1,hp=clamp(scrollY/h,0,1);
  if(scrollY<h*1.2){
    panel.style.transform=hp>0?'translate3d(0,'+(hp*36).toFixed(1)+'px,0) scale('+(1-hp*.06).toFixed(4)+')':'';
    panel.style.opacity=(1-hp*.6).toFixed(3);
  }
  if(innerWidth>820){
    fig.style.transform='translate3d('+(px*16).toFixed(2)+'px,'+(py*7-hp*50).toFixed(2)+'px,0) rotateY('+(px*7).toFixed(2)+'deg)';
    glow.style.transform='translate3d('+(px*-26).toFixed(2)+'px,0,0)';
  }else{fig.style.transform='';glow.style.transform=''}
}
function ploopRun(){
  var d=pxT-px,e=pyT-py;
  if(Math.abs(d)>.0015||Math.abs(e)>.0015){px+=d*.1;py+=e*.1;heroFx();ploop=requestAnimationFrame(ploopRun)}
  else{px=pxT;py=pyT;heroFx();ploop=null}
}
if(fine&&!flat){
  hero.addEventListener('pointermove',function(ev){
    pxT=(ev.clientX/innerWidth-.5)*2;pyT=(ev.clientY/innerHeight-.5)*2;
    var r=panel.getBoundingClientRect();panel.style.setProperty('--mx',(ev.clientX-r.left)+'px');panel.style.setProperty('--my',(ev.clientY-r.top)+'px');
    if(!ploop)ploop=requestAnimationFrame(ploopRun);
  },{passive:true});
}
/* spotlight that follows the cursor on bento cells */
if(fine)$$('.spot').forEach(function(c){
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
});

/* =========================================================
   PROCESS: sticky panel follows the active step
   ========================================================= */
var steps=$$('.pstep'),frames=$$('.pframe'),cur=0;
steps.forEach(function(s,i){s.style.setProperty('--i',i)});
var PEEK=56;
function procFx(){
  if(flat||!steps.length)return;
  if(innerWidth<821){
    /* phones: how much of each card is covered by the next one = how far it has folded */
    var H=innerHeight,open=-1;
    for(var i=0;i<steps.length;i++){
      var s=steps[i],r=s.getBoundingClientRect(),c=0,nx=steps[i+1];
      if(nx){var nr=nx.getBoundingClientRect();c=clamp((r.bottom-nr.top)/Math.max(1,r.height-PEEK),0,1)}
      s.style.setProperty('--c',c.toFixed(3));
      if(r.top<H*.62&&c<.55)open=i;
    }
    if(open!==cur){cur=open;steps.forEach(function(s,k){s.classList.toggle('on',k===open)});if(open>=0)buzz(4)}
    return;
  }
  steps.forEach(function(s){s.style.removeProperty('--c')});
  var mid=innerHeight*.5,best=0,bd=1e9;
  for(var i=0;i<steps.length;i++){var r=steps[i].getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=i}}
  if(best===cur)return;cur=best;
  steps.forEach(function(s,k){s.classList.toggle('on',k===best)});
  frames.forEach(function(f,k){f.classList.toggle('on',k===best)});
}

/* =========================================================
   NAV: top links (desktop) + ISLAND DOCK (phones) + progress
   ========================================================= */
var bar=$('#bar'),topLinks=$$('nav.top ul a');
var secs=topLinks.map(function(a){return D.getElementById(a.getAttribute('href').slice(1))});
var island=$('#island'),islBtn=$('#islBtn'),panel=$('#islPanel'),scrim=$('#scrim'),tiles=$$('.isl-grid a');
var ringV=island?$('.val',island):null,islNum=$('#islNum'),islLabel=$('#islLabel'),islPct=$('#islPct');
var homeLabel=islLabel?islLabel.textContent.trim():'',labels=tiles.map(function(a){return $('.l',a).textContent.trim()});
var act=-2,isOpen=false,lastNY=scrollY,CIRC=106.8;
function buzz(n){if(navigator.vibrate)try{navigator.vibrate(n)}catch(_){}}
function swapLabel(txt){
  var old=islLabel.lastElementChild;if(old&&old.textContent===txt)return;
  var n=D.createElement('span');n.textContent=txt;n.className='in0';islLabel.appendChild(n);void n.offsetWidth;n.className='';
  if(old){old.className='out';setTimeout(function(){if(old.parentNode)old.remove()},520)}
}
function setActive(i){
  if(i===act)return;var first=act===-2;act=i;
  topLinks.forEach(function(a,k){a.classList.toggle('on',k===i)});
  if(!island)return;
  tiles.forEach(function(a,k){a.classList.toggle('on',k===i);if(k===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  islNum.textContent=pad(i>=0?i+1:0);
  swapLabel(i<0?homeLabel:labels[i]);
  if(!first){island.classList.remove('pulse');void island.offsetWidth;island.classList.add('pulse')}
}
function islOpen(o){
  if(!island||o===isOpen)return;isOpen=o;
  if(o){island.style.setProperty('--ph',panel.offsetHeight+'px');island.classList.remove('mini')}
  island.classList.toggle('open',o);scrim.classList.toggle('on',o);
  islBtn.setAttribute('aria-expanded',String(o));panel.inert=!o;buzz(o?10:6);
}
if(island){
  panel.inert=true;
  addEventListener('resize',function(){if(isOpen)island.style.setProperty('--ph',panel.offsetHeight+'px')});
  islBtn.addEventListener('click',function(){islOpen(!isOpen)});
  scrim.addEventListener('click',function(){islOpen(false)});
  tiles.forEach(function(a){a.addEventListener('click',function(){islOpen(false)})});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen){islOpen(false);islBtn.focus()}});
}
function navFx(){
  var max=root.scrollHeight-innerHeight,p=max>0?clamp(scrollY/max,0,1):0;
  bar.style.transform='scaleX('+p.toFixed(4)+')';
  if(ringV)ringV.style.strokeDashoffset=(CIRC*(1-p)).toFixed(2);
  if(islPct)islPct.textContent=Math.round(p*100)+'%';
  var line=innerHeight*.42,i=-1;
  for(var k=0;k<secs.length;k++){if(secs[k]&&secs[k].getBoundingClientRect().top<=line)i=k}
  if(scrollY>=max-4&&max>0)i=secs.length-1;
  setActive(i);
  /* scrolling down shrinks the pill to just the ring; scrolling up brings it back */
  if(island&&!isOpen){
    var dy=scrollY-lastNY;
    if(dy>14&&scrollY>innerHeight*.6)island.classList.add('mini');
    else if(dy<-10||scrollY<80)island.classList.remove('mini');
  }
  lastNY=scrollY;
}

/* =========================================================
   REVEALS: headings word by word, blocks fade up, numbers count
   ========================================================= */
function splitH(h){
  var words=h.textContent.trim().split(/\s+/);
  h.innerHTML=words.map(function(w,i){return '<span class="sw"><span style="transition-delay:'+(i*70)+'ms">'+w+'</span></span>'}).join(' ');
  h.classList.add('split');
}
if(!flat)$$('.shead2 h2').forEach(splitH);
function countUp(el){
  var to=+el.getAttribute('data-n'),suf=el.getAttribute('data-s')||'',t0=performance.now(),dur=1500;
  (function f(now){var p=clamp((now-t0)/dur,0,1),e=1-Math.pow(1-p,4);el.textContent=Math.round(to*e)+suf;if(p<1)requestAnimationFrame(f)})(t0);
}
var rv=$$('.rv,.split,[data-n]');
function reveal(el,k){
  if(el._done)return;el._done=true;
  if(el.hasAttribute('data-n')){if(!flat)countUp(el);return}
  if(el.classList.contains('rv'))el.style.transitionDelay=(k*70)+'ms';
  el.classList.add('in');
}
if(!flat&&'IntersectionObserver' in window){
  $$('[data-n]').forEach(function(el){el.textContent='0'+(el.getAttribute('data-s')||'')});
  var io=new IntersectionObserver(function(es){
    var k=0;es.forEach(function(en){if(en.isIntersecting){reveal(en.target,k++);io.unobserve(en.target)}});
  },{threshold:.15,rootMargin:'0px 0px -4% 0px'});
  rv.forEach(function(el){io.observe(el)});
}else{rv.forEach(function(el){reveal(el,0)})}

/* =========================================================
   STARS: warp field that speeds up with scroll
   ========================================================= */
var cv=$('#stars'),cx=cv.getContext('2d'),W=0,H=0,S=[],lastY=scrollY,vel=0;
function csize(){
  if(innerWidth===W&&Math.abs(innerHeight-H)<160&&S.length)return;
  var r=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  cv.width=Math.round(W*r);cv.height=Math.round(H*r);cx.setTransform(r,0,0,r,0,0);
  var n=W<820?70:150;S=[];for(var i=0;i<n;i++)S.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()*.9+.1});
  if(flat)drawStatic();
}
function drawStatic(){
  cx.clearRect(0,0,W,H);
  S.forEach(function(s){cx.fillStyle='rgba(160,200,255,'+(.25+(1-s.z)*.5).toFixed(2)+')';cx.beginPath();cx.arc(W/2+s.x*W*.5,H/2+s.y*H*.5,Math.max(.5,(1-s.z)*1.6),0,6.283);cx.fill()});
}
/* =========================================================
   INFINITE LOOPS (marquees) + ORBIT — driven by the same frame
   ========================================================= */
var loops=$$('.loop').map(function(el){var t=$('.loop-t',el);return{el:el,t:t,html:t.innerHTML,x:0,w:1,dir:+(el.getAttribute('data-dir')||-1),sp:+(el.getAttribute('data-speed')||40),vis:true}});
function fillLoops(){
  loops.forEach(function(L){
    L.t.innerHTML=L.html;var one=L.t.scrollWidth||1;
    var n=Math.max(2,Math.ceil(L.el.clientWidth/one)+2);
    L.t.innerHTML=new Array(n+1).join(L.html);L.w=one;
  });
}
if(!flat){
  fillLoops();
  if('IntersectionObserver' in window){var lio=new IntersectionObserver(function(es){es.forEach(function(en){en.target._L.vis=en.isIntersecting})});loops.forEach(function(L){L.el._L=L;lio.observe(L.el)})}
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(fillLoops);
}
var orbitEl=$('#orbit'),chips=orbitEl?$$('span',orbitEl):[],flip=1,tPrev=performance.now(),oa=0;
function loopsFx(dt){
  /* scroll speed pushes the bands; scrolling up flips them */
  if(!calm){if(vel>8)flip=1;else if(vel<-8)flip=-1}
  var boost=calm?0:Math.min(Math.abs(vel)*.9,700),k=calm?.55:1;
  for(var i=0;i<loops.length;i++){
    var L=loops[i];if(!L.vis)continue;
    L.x+=L.dir*flip*(L.sp*k+boost)*dt;
    L.x=((L.x%L.w)-L.w)%L.w;
    L.t.style.transform='translate3d('+L.x.toFixed(1)+'px,0,0)';
  }
  if(chips.length&&scrollY<hero.offsetHeight){
    oa+=dt*(calm?.18:.32);
    var fw=orbitEl.clientWidth,rx=fw*(innerWidth<821?.46:.5),ry=rx*.2,n=chips.length;
    for(var j=0;j<n;j++){
      var a=oa+j*6.2832/n,sn=Math.sin(a),dp=(sn+1)/2;
      var c=chips[j];
      c.style.transform='translate3d(calc(-50% + '+(Math.cos(a)*rx).toFixed(1)+'px),calc(-50% + '+(sn*ry).toFixed(1)+'px),0) scale('+(.78+dp*.32).toFixed(3)+')';
      c.style.opacity=(.35+dp*.65).toFixed(3);
      c.style.zIndex=sn>0?'3':'1';
    }
  }
}
function frame(){
  var now=performance.now(),dt=Math.min(.05,(now-tPrev)/1000);tPrev=now;
  var y=scrollY,dv=y-lastY;lastY=y;vel+=dv*3;vel*=.9;
  loopsFx(dt);
  var spd=calm?.0006:.0012+Math.min(Math.abs(vel)*.00004,.02);
  cx.clearRect(0,0,W,H);cx.lineCap='round';
  for(var i=0;i<S.length;i++){
    var s=S[i],pz=s.z;s.z-=spd;
    if(s.z<=.02){s.x=Math.random()*2-1;s.y=Math.random()*2-1;s.z=1;continue}
    var k1=.5*W/(s.z*1.2),k0=.5*W/(pz*1.2);
    cx.strokeStyle='rgba(160,200,255,'+(Math.min(1,(1-s.z)*1.4)*.8).toFixed(3)+')';
    cx.lineWidth=Math.max(.6,(1-s.z)*2.2);
    cx.beginPath();cx.moveTo(W/2+s.x*k0,H/2+s.y*k0);cx.lineTo(W/2+s.x*k1,H/2+s.y*k1);cx.stroke();
  }
  requestAnimationFrame(frame);
}
csize();if(!flat)requestAnimationFrame(frame);

/* =========================================================
   ONE scroll loop for everything
   ========================================================= */
var ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;heroFx();procFx();navFx()})}
addEventListener('scroll',onScroll,{passive:true});
var rz,rzW=innerWidth;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){csize();act=-2;heroFx();procFx();navFx();if(!flat&&innerWidth!==rzW){rzW=innerWidth;fillLoops()}},150)});
heroFx();procFx();navFx();

/* =========================================================
   LANGUAGE — two pages (/ and /ar/). The button is a real link;
   JS only adds the curtain and keeps the reader on the same section.
   ========================================================= */
var wipe=$('#wipe');
$$('[data-lang-link]').forEach(function(lb){lb.addEventListener('click',function(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return; /* new tab: let the browser do it */
  var to=lb.getAttribute('hreflang'),sec=(act>=0&&secs[act])?'#'+secs[act].id:'',href=lb.href.split('#')[0]+sec;
  try{localStorage.setItem('lang',to);sessionStorage.setItem('lw','1')}catch(_){}
  if(calm||!wipe||!wipe.animate){if(sec){e.preventDefault();location.href=href}return}
  e.preventDefault();if(isOpen)islOpen(false);
  $('span',wipe).textContent=lb.getAttribute('data-wipe')||'';
  wipe.style.visibility='visible';
  var dir=to==='ar'?-1:1; /* Arabic sweeps in from the right, English from the left */
  wipe.animate([{transform:'translateX('+(-dir*105)+'%)'},{transform:'translateX(0)'}],{duration:420,easing:'cubic-bezier(.7,0,.25,1)',fill:'forwards'}).onfinish=function(){location.href=href};
})});
/* arriving from the other language: the curtain is already covering, slide it away */
if(root.classList.contains('wipe-in')&&wipe){
  var out=function(){
    var dir=root.lang==='ar'?-1:1;
    if(!wipe.animate||calm){wipe.style.visibility='hidden';root.classList.remove('wipe-in');return}
    wipe.animate([{transform:'translateX(0)'},{transform:'translateX('+(dir*105)+'%)'}],{duration:560,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}).onfinish=function(){wipe.style.visibility='hidden';root.classList.remove('wipe-in');root.style.scrollBehavior=''};
  };
  if(D.fonts&&D.fonts.ready)Promise.race([D.fonts.ready,new Promise(function(r){setTimeout(r,700)})]).then(function(){setTimeout(out,120)});else setTimeout(out,250);
}
/* back button after leaving: never come back to a covered page */
addEventListener('pageshow',function(e){if(e.persisted&&wipe){if(wipe.getAnimations)wipe.getAnimations().forEach(function(a){a.cancel()});wipe.style.visibility='hidden';root.classList.remove('wipe-in')}});
})();
