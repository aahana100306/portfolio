/* ABOUT SECTION — INTERACTIVE LOGIC / PROJECTS / DESIGN ANIMATION */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(id){return document.getElementById(id)};
var sec=$('about'),cv=$('aboutCanvas'),stage=$('aboutStage'),sl=$('aboutMix'),cap=$('aboutCaption');
if(!sec||!cv||!stage||!sl||!cap)return;
var c=cv.getContext('2d');if(!c)return;
var W=0,H=0,CX=0,CY=0,S=0,g=6,P=[],TA=[],TP=[],TD=[],NB=[],CL=[];
var hoverMode=null,sticky=null,lastMode='a',touched=false,vis=false,t=0,aiA=0,prA=0,last=0,v=.55;
var mouse={x:-999,y:-999};
var CAP={a:'A little space for big ideas',ai:'AI & machine learning: every point is a node, and neighbours link.',projects:'Building real-world projects: AeroCadastra, LidarWorldMapper, Masked Flipper.',design:'Design-minded development: the golden-ratio spiral.'};
var NAMES=['AeroCadastra','LidarWorldMapper','Masked Flipper'];
function rn(){return Math.random()+Math.random()+Math.random()-1.5}

function build(){
  if(S<40)return;
  var sw=Math.ceil(S*1.1),o=document.createElement('canvas');o.width=o.height=sw;var x=o.getContext('2d');
  x.font=Math.round(S)+'px "DM Serif Display",Georgia,serif';x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle='#fff';x.fillText('A',sw/2,sw*.82);
  var d=x.getImageData(0,0,sw,sw).data;g=Math.max(4,Math.round(S/70));
  var T=[],key={},xx,yy,i;
  for(yy=0;yy<sw;yy+=g)for(xx=0;xx<sw;xx+=g)if(d[(yy*sw+xx)*4+3]>128){key[xx+','+yy]=T.length;T.push([xx-sw/2,yy-sw/2,xx,yy]);}
  var N=T.length;
  TA=T.map(function(p){return[p[0],p[1]]});
  NB=T.map(function(p){var r=[];[[g,0],[0,g],[g,g]].forEach(function(dd){var k=key[(p[2]+dd[0])+','+(p[3]+dd[1])];if(k!==undefined)r.push(k)});return r});
  while(P.length<N)P.push({x:CX+(Math.random()-.5)*S,y:CY+(Math.random()-.5)*S,vx:0,vy:0,k:Math.random(),gx:rn(),gy:rn()});
  P.length=N;
  var cs=[[-.3,-.2],[.3,-.12],[-.02,.3]];
  CL=cs.map(function(q,i){return{n:NAMES[i],x:q[0]*S,y:q[1]*S}});
  TP=P.map(function(p,i){var q=CL[i%3];return[q.x+p.gx*S*.07,q.y+p.gy*S*.07]});
  TD=P.map(function(p,i){var r=Math.sqrt((i+.5)/N)*S*.5,a=i*2.39996;return[Math.cos(a)*r,Math.sin(a)*r]});
}
function size(){
  var r=sec.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0);
  var s=stage.getBoundingClientRect();CX=s.left-r.left+s.width/2;CY=s.top-r.top+s.height/2-s.height*.06;S=Math.min(s.width*.8,s.height*.66);build();
}
addEventListener('resize',size);
if('ResizeObserver' in window){new ResizeObserver(size).observe(sec);}
size();
new MutationObserver(function(){if(vis)step(0);}).observe(document.body,{attributes:true,attributeFilter:['data-theme']});
if(document.fonts&&document.fonts.load)document.fonts.load('100px "DM Serif Display"').then(size);
new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(sec);

sec.addEventListener('pointermove',function(e){var r=sec.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;});
sec.addEventListener('pointerleave',function(){mouse.x=mouse.y=-999;});
sl.addEventListener('input',function(){touched=true;});
sec.querySelectorAll('.about-animation-pillars button').forEach(function(b){
  var m=b.getAttribute('data-p');
  b.addEventListener('mouseenter',function(){hoverMode=m});b.addEventListener('focus',function(){hoverMode=m});
  b.addEventListener('mouseleave',function(){hoverMode=null});b.addEventListener('blur',function(){hoverMode=null});
  b.addEventListener('click',function(){sticky=sticky===m?null:m;sec.querySelectorAll('.about-animation-pillars button').forEach(function(x){x.setAttribute('aria-pressed',String(x.getAttribute('data-p')===sticky))});});
});

function step(dt){
  var mode=hoverMode||sticky||'a';
  if(mode!==lastMode){lastMode=mode;sec.setAttribute('data-mode',mode);cap.textContent=CAP[mode];}
  if(!RM)t+=dt;
  if(!touched&&!RM){v=.5+.45*Math.sin(t*.5);sl.value=Math.round(v*100);}else v=sl.value/100;
  aiA+=((mode==='ai'?1:0)-aiA)*.08;prA+=((mode==='projects'?1:0)-prA)*.08;
  var T=mode==='projects'?TP:mode==='design'?TD:TA,amp=28*v,i,p;
  for(i=0;i<P.length;i++){
    p=P[i];var q=T[i]||[0,0],qx=Math.round(q[0]/g)*g,qy=Math.round(q[1]/g)*g;
    var tx=CX+qx+(q[0]-qx)*v,ty=CY+qy+(q[1]-qy)*v;
    tx+=Math.sin(t*.8+p.k*31+ty*.015)*amp+p.gx*amp*.5;ty+=Math.cos(t*.7+p.k*17+tx*.015)*amp+p.gy*amp*.5;
    p.vx+=(tx-p.x)*.05;p.vy+=(ty-p.y)*.05;
    var dx=p.x-mouse.x,dy=p.y-mouse.y,dd=Math.hypot(dx,dy);
    if(dd<100){var f=(100-dd)/100*2.4;p.vx+=dx/(dd||1)*f;p.vy+=dy/(dd||1)*f;}
    p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;
  }
  c.clearRect(0,0,W,H);
  if(aiA>.02){
    c.strokeStyle='rgba(212,160,192,'+(.3*aiA)+')';c.lineWidth=.8;c.beginPath();var lim=(g*3.4)*(g*3.4);
    for(i=0;i<P.length;i++)(NB[i]||[]).forEach(function(j){var a=P[i],b=P[j],dx=a.x-b.x,dy=a.y-b.y;if(dx*dx+dy*dy<lim){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);}});
    c.stroke();
  }
  var sq=v<.4,base=g*(sq?.6:.3);
  for(i=0;i<P.length;i++){
    p=P[i];var sp=Math.min(1,Math.hypot(p.vx,p.vy)/4),wv=Math.max(0,Math.sin(t*2.4-(p.x+p.y)*.03)-.6)/.4*aiA,m=Math.min(1,sp*.7+wv+v*.35*p.k);
    c.fillStyle='rgb('+Math.round(212+5*m)+','+Math.round(160+24*m)+','+Math.round(192-86*m)+')';
    var r=base+wv*2;
    if(sq)c.fillRect(p.x-r/2,p.y-r/2,r,r);else{c.beginPath();c.arc(p.x,p.y,r,0,7);c.fill();}
  }
  if(prA>.05){c.font='600 14px "DM Sans",sans-serif';c.textAlign='center';var labelInk=document.body.dataset.theme==='dark'?'246,233,240':'89,68,81';c.fillStyle='rgba('+labelInk+','+prA+')';
    CL.forEach(function(q){c.fillText(q.n,CX+q.x,CY+q.y-S*.16);});}
}
(function loop(n){
  var dt=Math.min(.05,(n-(last||n))/1000);last=n;
  if(vis)step(dt);else last=0;
  requestAnimationFrame(loop);
})(performance.now());
})();
