(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var TW=640,TH=768,PINK=[212,160,192],GOLD=[232,205,124],LIL=[183,166,238];
function rgb(c,a){return'rgba('+c[0]+','+c[1]+','+c[2]+','+(a===undefined?1:a)+')'}
function mixc(a,b,m){return[a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m].map(Math.round)}
var sd=11;function rr(){sd=(sd*16807)%2147483647;return sd/2147483647}
function bg(g){var q=g.createLinearGradient(0,0,TW,TH);q.addColorStop(0,'#2b1e35');q.addColorStop(1,'#150e1b');g.fillStyle=q;g.fillRect(0,0,TW,TH);}
function rrect(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}

/* 01 — a halftone sun made of dots: the "foundation" */
function drawEdu(g,t){
  bg(g);var cell=22,cx=TW/2,cy=TH*.46,Rr=TW*.37,x,y;
  for(y=cell/2;y<TH;y+=cell)for(x=cell/2;x<TW;x+=cell){
    var dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),s=Math.max(0,1-d/Rr),wv=.5+.5*Math.sin(d*.05-t*1.3),
        r=d<Rr?cell*.5*Math.pow(s,.55)*(.72+.28*wv):cell*.075*Math.max(0,1-(d-Rr)/200);
    if(r<.4)continue;g.fillStyle=rgb(mixc(PINK,GOLD,.5+.5*Math.sin(Math.atan2(dy,dx)+d*.012+t*.3)),.95);g.beginPath();g.arc(x,y,r,0,7);g.fill();
  }
  g.strokeStyle='rgba(232,205,124,.5)';g.lineWidth=1.2;g.beginPath();g.ellipse(cx,cy,Rr*1.2,Rr*.34,-.35,0,7);g.stroke();
  g.fillStyle='#f0dc9a';g.font='34px "DM Serif Display",Georgia,serif';g.textAlign='center';g.fillText('✦',TW*.82,TH*.12);
}

/* 02 — a LiDAR scan of a room with a person detected in it */
var PTS=[],BOX=[];
(function(){
  var Vx=TW*.5,Vy=TH*.36,i,j;
  function P(x,y,s,k){PTS.push({x:x+(rr()-.5)*2.4,y:y+(rr()-.5)*2.4,s:s,k:k});}
  function L(x1,y1,x2,y2,n,k,s){for(var q=0;q<=n;q++){var u=q/n;P(x1+(x2-x1)*u,y1+(y2-y1)*u,s,k);}}
  for(i=1;i<=28;i++){var d=Math.pow(i/28,1.7)*.98+.02,y=Vy+(TH-Vy)*d;for(var u=-1;u<=1.001;u+=.055){var x=Vx+u*d*TW*.78;if(x>-4&&x<TW+4)P(x,y,.8+1.5*d,0);}}
  var wl=Vx-TW*.2,wr=Vx+TW*.2,wt=Vy-TH*.22,wb=Vy+8;
  for(var wy=wt;wy<wb;wy+=16)for(var wx=wl;wx<=wr;wx+=16)P(wx,wy,.9,0);
  for(var sx=0;sx<wl;sx+=15){var f=sx/wl,top=Vy-TH*.44+(wt-(Vy-TH*.44))*f,dd=(Vx-sx)/(TW*.78),bot=Vy+(TH-Vy)*Math.min(1,dd);for(var sy=top;sy<bot;sy+=19)if(rr()>.25){P(sx,sy,1,0);P(TW-sx,sy,1,0);}}
  var cxp=Vx+TW*.07,yf=Vy+(TH-Vy)*.52,ph=(TH-Vy)*.82,a,r;
  for(i=0;i<70;i++){a=rr()*6.283;r=Math.sqrt(rr())*ph*.06;P(cxp+Math.cos(a)*r,yf-ph*.9+Math.sin(a)*r*1.15,1.5,1);}
  for(i=0;i<170;i++)P(cxp+(rr()-.5)*ph*.26,yf-ph*.83+rr()*ph*.33,1.5,1);
  L(cxp-ph*.14,yf-ph*.8,cxp-ph*.17,yf-ph*.46,22,1,1.5);L(cxp+ph*.14,yf-ph*.8,cxp+ph*.17,yf-ph*.46,22,1,1.5);
  L(cxp-ph*.05,yf-ph*.5,cxp-ph*.07,yf,34,1,1.5);L(cxp+ph*.05,yf-ph*.5,cxp+ph*.07,yf,34,1,1.5);
  BOX.push({x:cxp-ph*.22,y:yf-ph*1.0,w:ph*.44,h:ph*1.04,t:'person',c:GOLD});
  var bx=Vx-TW*.27,by=Vy+(TH-Vy)*.4,bw=ph*.24,bh=ph*.17,o=14;
  L(bx,by,bx+bw,by,16,2,1.6);L(bx,by,bx,by+bh,12,2,1.6);L(bx+bw,by,bx+bw,by+bh,12,2,1.6);L(bx,by+bh,bx+bw,by+bh,16,2,1.6);
  L(bx+o,by-o,bx+bw+o,by-o,16,2,1.6);L(bx+bw+o,by-o,bx+bw+o,by+bh-o,12,2,1.6);L(bx,by,bx+o,by-o,4,2,1.6);L(bx+bw,by,bx+bw+o,by-o,4,2,1.6);L(bx+bw,by+bh,bx+bw+o,by+bh-o,4,2,1.6);
  BOX.push({x:bx-8,y:by-o-8,w:bw+o+16,h:bh+o+16,t:'object',c:PINK});
})();
function drawLidar(g,t,p){
  bg(g);var sw=((t*.32)%1.25-.12)*TW,col=[LIL,GOLD,PINK];
  PTS.forEach(function(q){var b=Math.max(0,1-Math.abs(q.x-sw)/60),c=b>.05?mixc(col[q.k],[255,246,214],b*.8):col[q.k];g.fillStyle=rgb(c,Math.min(1,(q.k?.85:.4)+b));g.fillRect(q.x,q.y,q.s*(1+b*.6),q.s*(1+b*.6));});
  g.fillStyle='rgba(255,236,170,.22)';g.fillRect(sw-1,TH*.2,2,TH*.8);
  var al=Math.max(0,Math.min(1,(p-.8)/.2));
  if(al>0){g.globalAlpha=al;BOX.forEach(function(b){g.strokeStyle=rgb(b.c);g.lineWidth=2;var L=22;
    [[b.x,b.y,1,1],[b.x+b.w,b.y,-1,1],[b.x,b.y+b.h,1,-1],[b.x+b.w,b.y+b.h,-1,-1]].forEach(function(c){g.beginPath();g.moveTo(c[0],c[1]+c[3]*L);g.lineTo(c[0],c[1]);g.lineTo(c[0]+c[2]*L,c[1]);g.stroke();});
    g.font='600 13px "DM Sans",sans-serif';var w=g.measureText(b.t).width+18;g.fillStyle=rgb(b.c);rrect(g,b.x,b.y-26,w,22,5);g.fill();g.fillStyle='#2a1d33';g.textAlign='left';g.fillText(b.t,b.x+9,b.y-10);});g.globalAlpha=1;}
}

/* 03 — the casting platform's interface */
var PAL=[PINK,LIL,GOLD,[232,170,160]];
function drawUI(g,t){
  bg(g);g.fillStyle='rgba(255,255,255,.09)';rrect(g,36,34,TW-72,46,23);g.fill();
  g.strokeStyle=rgb(GOLD);g.lineWidth=2;g.beginPath();g.arc(66,56,7,0,7);g.moveTo(71,61);g.lineTo(78,68);g.stroke();
  g.fillStyle='rgba(255,255,255,.32)';rrect(g,92,52,160,9,4);g.fill();
  var cx=36;[70,84,64,92].forEach(function(w,i){if(i===0){g.fillStyle=rgb(GOLD,.9);rrect(g,cx,96,w,28,14);g.fill();}else{g.strokeStyle='rgba(246,233,240,.3)';g.lineWidth=1;rrect(g,cx,96,w,28,14);g.stroke();}cx+=w+10;});
  var T=1.5,hl=Math.floor(t/T)%9,fr=(t/T)%1,cw=177,ch=192,pos=function(k){return[36+(k%3)*(cw+14),146+Math.floor(k/3)*(ch+12)]};
  for(var k=0;k<9;k++){
    var p=pos(k),x=p[0],lift=k===hl?-6*Math.min(1,fr*5):0,y=p[1]+lift,c=PAL[k%4];
    g.save();if(k===hl){g.shadowColor='rgba(232,205,124,.55)';g.shadowBlur=24;}
    var q=g.createLinearGradient(x,y,x,y+ch);q.addColorStop(0,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,.04)');g.fillStyle=q;rrect(g,x,y,cw,ch,18);g.fill();g.restore();
    g.strokeStyle=k===hl?rgb(GOLD):'rgba(246,233,240,.16)';g.lineWidth=k===hl?2:1;rrect(g,x,y,cw,ch,18);g.stroke();
    g.save();rrect(g,x,y,cw,ch,18);g.clip();
    var ag=g.createRadialGradient(x+cw/2-10,y+62,4,x+cw/2,y+72,42);ag.addColorStop(0,rgb(mixc(c,[255,255,255],.35)));ag.addColorStop(1,rgb(c,.9));
    g.fillStyle=ag;g.beginPath();g.arc(x+cw/2,y+70,34,0,7);g.fill();g.fillStyle=rgb(c,.55);g.beginPath();g.ellipse(x+cw/2,y+150,62,52,0,0,7);g.fill();g.restore();
    g.fillStyle='rgba(246,233,240,.6)';rrect(g,x+34,y+ch-34,110,9,4);g.fill();g.fillStyle='rgba(246,233,240,.28)';rrect(g,x+54,y+ch-18,70,6,3);g.fill();
    g.fillStyle=k===hl?rgb(GOLD):'rgba(246,233,240,.35)';g.font='15px system-ui,sans-serif';g.textAlign='center';g.fillText('✦',x+cw-20,y+26);
  }
  var a=pos((hl+8)%9),b=pos(hl),e=fr<.35?1-Math.pow(1-fr/.35,3):1,mx=a[0]+(b[0]-a[0])*e+118,my=a[1]+(b[1]-a[1])*e+120;
  g.fillStyle='#fff';g.strokeStyle='#2a1d33';g.lineWidth=1.5;g.beginPath();g.moveTo(mx,my);g.lineTo(mx,my+22);g.lineTo(mx+6,my+17);g.lineTo(mx+11,my+27);g.lineTo(mx+15,my+25);g.lineTo(mx+10,my+15);g.lineTo(mx+17,my+14);g.closePath();g.fill();g.stroke();
}

/* denoising: coarse blocks + grain at the start, sharp at the end */
var sm=document.createElement('canvas'),smc=sm.getContext('2d'),nz=document.createElement('canvas');nz.width=nz.height=256;
(function(){var n=nz.getContext('2d'),im=n.createImageData(256,256),pal=[[212,160,192],[232,205,124],[183,166,238],[60,40,70],[245,230,240]];
  for(var i=0;i<65536;i++){var c=pal[(Math.random()*5)|0];im.data[i*4]=c[0];im.data[i*4+1]=c[1];im.data[i*4+2]=c[2];im.data[i*4+3]=Math.random()<.6?255:90;}n.putImageData(im,0,0);})();
function paint(ch,p){
  var W=ch.w,H=ch.h,x=ch.x;if(!W)return;ch.draw(ch.g,ch.t,p);
  x.clearRect(0,0,W,H);
  if(p>=.995){x.imageSmoothingEnabled=true;x.drawImage(ch.tg,0,0,TW,TH,0,0,W,H);return;}
  var e=1-p,f=1+Math.round(e*e*46),sw=Math.max(2,Math.ceil(TW/f)),sh=Math.max(2,Math.ceil(TH/f));
  sm.width=sw;sm.height=sh;smc.imageSmoothingEnabled=true;smc.imageSmoothingQuality='high';smc.drawImage(ch.tg,0,0,sw,sh);
  x.imageSmoothingEnabled=false;x.drawImage(sm,0,0,sw,sh,0,0,W,H);
  var n=Math.pow(e,1.3)*.92;if(n>.02){if(!ch.pat)ch.pat=x.createPattern(nz,'repeat');x.save();x.globalAlpha=n;x.translate(-Math.random()*256,-Math.random()*256);x.scale(.6,.6);x.fillStyle=ch.pat;x.fillRect(0,0,(W+256)/.6,(H+256)/.6);x.restore();}
}

var CH=[drawEdu,drawLidar,drawUI].map(function(fn,i){
  var el=document.getElementById('c'+i),cv=el.querySelector('canvas'),tg=document.createElement('canvas');tg.width=TW;tg.height=TH;
  var ch={el:el,cv:cv,x:cv.getContext('2d'),tg:tg,g:tg.getContext('2d'),draw:fn,w:0,h:0,p:0,t:0,bar:el.querySelector('.experience-hud b'),lab:el.querySelector('.experience-hud span'),words:[],n:0,acc:0,stream:false};
  var ds=el.querySelector('.experience-description'),txt=ds.textContent;ds.textContent='';
  txt.split(' ').forEach(function(w,k){var s=document.createElement('span');s.className='w';s.textContent=(k?' ':'')+w;ds.appendChild(s);ch.words.push(s);});
  new ResizeObserver(function(){var d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();cv.width=r.width*d;cv.height=r.height*d;ch.x.setTransform(d,0,0,d,0,0);ch.w=r.width;ch.h=r.height;}).observe(cv);
  if(RM){ch.words.forEach(function(w){w.classList.add('v')});ch.n=ch.words.length;ch.p=1;}
  return ch;
});

/* closing: an aurora behind the note to self */
var au=document.getElementById('aur'),ac=au.getContext('2d'),AW=0,AH=0,avis=false,AG=[];
new ResizeObserver(function(){var d=Math.min(devicePixelRatio||1,2),r=au.getBoundingClientRect();au.width=r.width*d;au.height=r.height*d;ac.setTransform(d,0,0,d,0,0);AW=r.width;AH=r.height;}).observe(au);
new IntersectionObserver(function(e){avis=e[0].isIntersecting}).observe(document.getElementById('close'));
[PINK,LIL,GOLD].forEach(function(c){var q=ac.createLinearGradient(0,0,0,1);q.addColorStop(0,rgb(c,0));q.addColorStop(.35,rgb(c,.3));q.addColorStop(1,rgb(c,0));AG.push(q);});
var STARS=[];for(var s=0;s<90;s++)STARS.push([Math.random(),Math.random()*.7,Math.random()*6.28,.5+Math.random()]);
function aurora(t){
  ac.clearRect(0,0,AW,AH);ac.globalCompositeOperation='lighter';
  for(var r=0;r<3;r++){ac.fillStyle=AG[r];
    for(var x=0;x<AW;x+=5){var top=AH*(.16+.1*r)+Math.sin(x*.0042*(1+r*.3)+t*.4+r*1.7)*AH*.08+Math.sin(x*.012+t*.7+r)*AH*.018,len=AH*(.28+.14*Math.sin(x*.006+t*.3+r*2));
      ac.save();ac.transform(1,0,0,len,x,top);ac.fillRect(0,0,6,1);ac.restore();}}
  STARS.forEach(function(s){ac.fillStyle='rgba(246,233,240,'+(.2+.5*Math.abs(Math.sin(t*s[3]+s[2])))+')';ac.beginPath();ac.arc(s[0]*AW,s[1]*AH,1.1,0,7);ac.fill();});
  ac.globalCompositeOperation='source-over';
}

var last=0,T=0;
function frame(now){
  requestAnimationFrame(frame);var dt=Math.min(.05,(now-(last||now))/1000);last=now;T+=dt;var vh=innerHeight;
  CH.forEach(function(ch){
    var r=ch.cv.getBoundingClientRect();if(r.bottom<-40||r.top>vh+40)return;
    if(!RM){var raw=Math.max(0,Math.min(1,(vh*.96-r.top)/(vh*.62)));ch.p+=(raw-ch.p)*Math.min(1,dt*9);}
    var p=ch.p>.995?1:ch.p;ch.t+=dt;paint(ch,p);
    var step=Math.round(p*50);ch.bar.style.width=(p*100)+'%';ch.lab.textContent=p>=1?'resolved ✦':'denoising · step '+String(step).padStart(2,'0')+'/50';
    if(p>.5)ch.stream=true;
    if(ch.stream&&ch.n<ch.words.length){ch.acc+=dt*24;while(ch.acc>=1&&ch.n<ch.words.length){ch.acc-=1;if(ch.n)ch.words[ch.n-1].classList.remove('cur');var w=ch.words[ch.n++];w.classList.add('v');if(ch.n<ch.words.length)w.classList.add('cur');}}
    else if(ch.n>=ch.words.length&&ch.words.length)ch.words[ch.words.length-1].classList.remove('cur');
  });
  if(avis)aurora(RM?2:T);
}
requestAnimationFrame(frame);
})();
