(function(){
var state={hour:14.2,weather:"cloud",auto:false};
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function mix(a,b,t){var pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16),u=clamp(t,0,1);
var r=((pa>>16)&255)+((((pb>>16)&255)-((pa>>16)&255))*u),g=((pa>>8)&255)+((((pb>>8)&255)-((pa>>8)&255))*u),bl=(pa&255)+(((pb&255)-(pa&255))*u);
return "rgb("+(r|0)+","+(g|0)+","+(bl|0)+")"}
function rgba(hex,a){var n=parseInt(hex.slice(1),16);return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+a+")"}
function nightOf(h){if(h>=7&&h<=17)return 0;if(h>17&&h<20.5)return(h-17)/3.5;if(h>=20.5||h<=4.8)return 1;return 1-(h-4.8)/2.2}
var SKY=[{h:0,t:"#070b18",l:"#24324e"},{h:5,t:"#1a2748",l:"#e0a07a"},{h:8,t:"#7eabcf",l:"#f2e2cf"},{h:12,t:"#6f97b8",l:"#e4ecee"},{h:17,t:"#c46a58",l:"#f3d7b0"},{h:20,t:"#1a2044",l:"#6a4a58"},{h:24,t:"#070b18",l:"#24324e"}];
function sky(hour,k){var h=((hour%24)+24)%24,i=0;while(i<SKY.length-1&&SKY[i+1].h<h)i++;var a=SKY[i],b=SKY[Math.min(i+1,SKY.length-1)],t=b.h===a.h?0:(h-a.h)/(b.h-a.h);return mix(a[k],b[k],t)}
function viewOf(w,h){var wide=w/h>1.05;return{w:w,h:h,shore:h*(wide?.4:.32),houseL:w*.03,houseR:w*(wide?.34:.48),deck:h*(wide?.5:.4),treeX:w*(wide?.63:.56),treeY:h*(wide?.56:.46)}}
function ellipse(ctx,x,y,rx,ry){ctx.beginPath();ctx.ellipse(x,y,Math.max(.5,rx),Math.max(.5,ry),0,0,6.2832)}
function pad(ctx,x,y,rx,ry,seed,light){ctx.fillStyle=rgba("#10261c",.35);ellipse(ctx,x,y+ry*.3,rx,ry*.7);ctx.fill();
for(var i=0;i<22;i++){var a=hash(seed+i),b=hash(seed+i+9),shade=.3+light*.5+(1-b)*.2;
ctx.fillStyle="rgba("+(24+shade*28|0)+","+(60+shade*80|0)+","+(48+shade*36|0)+",.9)";
ellipse(ctx,x+(a-.5)*rx*1.6,y+(b-.4)*ry*1.2,rx*(.22+hash(seed+i+3)*.18),ry*(.3+hash(seed+i+5)*.25));ctx.fill()}}
function pine(ctx,v,light,anim){var x=v.treeX,y=v.treeY;
ctx.strokeStyle=mix("#4a3424","#1a120e",1-light);ctx.lineWidth=Math.max(8,v.w*.012);ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+v.w*.03,y-v.h*.12,x+v.w*.02,y-v.h*.28);ctx.stroke();
[{dx:.1,dy:-.3,rx:.09,ry:.055},{dx:0,dy:-.38,rx:.07,ry:.045},{dx:-.08,dy:-.26,rx:.075,ry:.048},{dx:.05,dy:-.2,rx:.06,ry:.038},{dx:.12,dy:-.18,rx:.055,ry:.034}].forEach(function(p,i){
pad(ctx,x+v.w*p.dx+Math.sin(anim*.6+i)*4,y+v.h*p.dy,v.w*p.rx,v.h*p.ry,20+i*17,light)})}
function house(ctx,v,light,night,glow){var x0=v.houseL,x1=v.houseR,deck=v.deck,wall=deck-v.h*.16,eave=wall,ridge=wall-v.h*.14,cx=(x0+x1)/2;
if(glow){ctx.save();ctx.globalCompositeOperation="lighter";ctx.fillStyle=rgba("#ffd18a",.35*night);
ellipse(ctx,x0+40,eave,50,40);ctx.fill();ellipse(ctx,x1-40,eave,50,40);ctx.fill();ctx.restore();return}
ctx.strokeStyle=mix("#6b4a30","#2a1c12",1-light);ctx.lineWidth=7;
[x0+18,cx,x1-22].forEach(function(px){ctx.beginPath();ctx.moveTo(px,deck);ctx.lineTo(px-6,deck+v.h*.18);ctx.stroke()});
ctx.fillStyle=mix("#e2c39a","#8a6848",1-light);ctx.fillRect(x0+8,wall,x1-x0-16,deck-wall);
ctx.fillStyle=rgba("#f6e2b0",.4+night*.5);ctx.fillRect(x0+28,wall+14,(x1-x0)*.26,deck-wall-28);ctx.fillRect(cx,wall+14,(x1-x0)*.26,deck-wall-28);
ctx.strokeStyle="#3a2a1c";ctx.strokeRect(x0+28,wall+14,(x1-x0)*.26,deck-wall-28);ctx.strokeRect(cx,wall+14,(x1-x0)*.26,deck-wall-28);
ctx.fillStyle=mix("#4a5360","#1a2026",1-light*.3);
ctx.beginPath();ctx.moveTo(x0-14,eave+8);ctx.quadraticCurveTo(cx,ridge,x1+14,eave+8);ctx.lineTo(x1+4,eave+18);ctx.quadraticCurveTo(cx,ridge+10,x0-4,eave+18);ctx.closePath();ctx.fill();
ctx.fillStyle=mix("#f7f3ea","#ffbf70",night);ctx.fillRect(x0+32,eave+6,14,22);ctx.fillRect(x1-50,eave+6,14,22);
ctx.fillStyle="#a3202c";ctx.fillRect(x0+54,deck-36,16,36);ctx.fillStyle="#2a1814";ctx.beginPath();ctx.arc(x0+62,deck-44,6,0,6.28);ctx.fill()}
function island(ctx,v,light){var x=v.treeX,y=v.treeY,rx=v.w*.15,ry=v.h*.07;
ctx.fillStyle=mix("#f2efe8","#8a8680",1-light);ellipse(ctx,x,y,rx,ry);ctx.fill();
ctx.fillStyle=mix("#6d5a3e","#2a2418",1-light*.4);ellipse(ctx,x,y,rx*.76,ry*.68);ctx.fill();
ctx.fillStyle=mix("#3e6a40","#1a3324",1-light*.3);ellipse(ctx,x-rx*.1,y,rx*.45,ry*.32);ctx.fill()}
var canvas=document.getElementById("garden"),ctx=canvas.getContext("2d");
var fish=[],rain=[],snow=[],ripples=[],anim=0,view=viewOf(1,1),last=performance.now();
for(var i=0;i<8;i++)fish.push({x:.2+hash(i)* .65,y:.68+hash(i+3)*.22,a:hash(i+5)*6,v:.04+hash(i+8)*.03,kind:i%4,ph:hash(i+2)*8,sz:.8+hash(i+4)*.5});
for(i=0;i<120;i++)rain.push({x:hash(i+1),y:hash(i+2),v:.5+hash(i+3)*.6,s:12+hash(i+4)*12});
for(i=0;i<70;i++)snow.push({x:hash(i+8),y:hash(i+9),v:.04+hash(i)*.05,s:1.4+hash(i+6)*2});
function resize(){var d=Math.min(2,devicePixelRatio||1),w=canvas.clientWidth,h=canvas.clientHeight;canvas.width=Math.max(1,w*d);canvas.height=Math.max(1,h*d);ctx.setTransform(d,0,0,d,0,0);view=viewOf(w,h)}
function paint(){var w=view.w,h=view.h,hour=((state.hour%24)+24)%24,night=nightOf(hour),light=1-night*.82,weather=state.weather,gray=weather==="clear"?0:.45;
var g=ctx.createLinearGradient(0,0,0,view.shore);g.addColorStop(0,mix(sky(hour,"t"),"#8ea0ae",gray));g.addColorStop(1,mix(sky(hour,"l"),"#d5ddd8",gray*.4));
ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
if(night<.85){ctx.fillStyle=rgba("#fff6d8",.9*light);ctx.beginPath();ctx.arc(w*.7,h*.12,26,0,6.28);ctx.fill()}
if(night>.3){ctx.fillStyle=rgba("#f4f0e4",night);ctx.beginPath();ctx.arc(w*.8,h*.11,15,0,6.28);ctx.fill()}
ctx.fillStyle=mix("#2f6d74","#102830",1-light*.25);ctx.fillRect(0,view.shore-h*.08,w,h*.09);
var pond=ctx.createLinearGradient(0,view.shore,0,h);pond.addColorStop(0,mix("#1e534c","#0c2428",1-light));pond.addColorStop(1,"#07181c");
ctx.fillStyle=pond;ctx.fillRect(0,view.shore,w,h);
ctx.save();ctx.beginPath();ctx.rect(0,view.shore,w,h);ctx.clip();ctx.translate(0,view.shore);ctx.scale(1,-.42);ctx.translate(0,-view.shore);ctx.globalAlpha=.3;
pine(ctx,view,light,anim);house(ctx,view,light,night,false);ctx.restore();
island(ctx,view,light);pine(ctx,view,light,anim);house(ctx,view,light,night,false);
fish.forEach(function(f){ctx.save();ctx.translate(f.x*w,f.y*h);ctx.rotate(f.a);var s=(16+f.sz*14)*(w/1100);
ctx.fillStyle=["#f4f1ea","#e07a2f","#1c1c1c","#f0c14a"][f.kind];ellipse(ctx,0,0,s,s*.36);ctx.fill();
ctx.fillStyle=["#d24a3a","#fff","#eee","#fff6d0"][f.kind];ellipse(ctx,s*.2,0,s*.25,s*.14);ctx.fill();ctx.restore()});
ripples.forEach(function(r){var t=r.age/r.life;ctx.strokeStyle=rgba("#e7fff6",(1-t)*.4);ellipse(ctx,r.x,r.y,10+t*34,(10+t*34)*.36);ctx.stroke()});
if(night>.05){ctx.fillStyle=rgba("#06101c",.5*night);ctx.fillRect(0,0,w,h);house(ctx,view,light,night,true)}
if(weather==="rain"){ctx.strokeStyle=rgba("#d5e7f2",.45);rain.forEach(function(d){ctx.beginPath();ctx.moveTo(d.x*w,d.y*h);ctx.lineTo(d.x*w+3,d.y*h+d.s);ctx.stroke()})}
if(weather==="snow"){ctx.fillStyle="#f7fbff";snow.forEach(function(d){ctx.beginPath();ctx.arc(d.x*w,d.y*h,d.s,0,6.28);ctx.fill()})}
if(weather==="mist"){ctx.fillStyle=rgba("#e7eef0",.28);ctx.fillRect(0,view.shore-30,w,100)}}
function frame(now){var dt=Math.min(.05,(now-last)/1000);last=now;anim+=dt;
if(state.auto){state.hour=(state.hour+dt*.11)%24;ui()}
fish.forEach(function(f){f.a+=Math.sin(anim+f.ph)*dt*.5;f.x+=Math.cos(f.a)*f.v*dt;f.y+=Math.sin(f.a)*f.v*.4*dt;
var ix=(f.x*view.w-view.treeX)/(view.w*.16),iy=(f.y*view.h-view.treeY)/(view.h*.07);
if(ix*ix+iy*iy<1.1)f.a+=dt*2;if(f.x<.05||f.x>.95)f.a+=3.14;if(f.y<.64)f.y=.64;if(f.y>.93)f.y=.93});
if(state.weather==="rain")rain.forEach(function(d){d.y+=d.v*dt;if(d.y>1.05){d.y=-.05;d.x=hash(anim+d.v)}});
if(state.weather==="snow")snow.forEach(function(d){d.y+=d.v*dt;if(d.y>1.05)d.y=-.05});
for(var r=ripples.length-1;r>=0;r--){ripples[r].age+=dt;if(ripples[r].age>ripples[r].life)ripples.splice(r,1)}
paint();requestAnimationFrame(frame)}
canvas.addEventListener("pointerdown",function(ev){var b=canvas.getBoundingClientRect();if(ev.clientY-b.top<view.shore)return;ripples.push({x:ev.clientX-b.left,y:ev.clientY-b.top,age:0,life:1.6})});
addEventListener("resize",resize);resize();requestAnimationFrame(frame);
var names=[["clear","Ясно"],["cloud","Облака"],["rain","Дождь"],["snow","Снег"],["mist","Туман"]];
var cap=document.getElementById("caption"),clk=document.getElementById("clock"),hourEl=document.getElementById("hour"),flow=document.getElementById("flow"),box=document.getElementById("weathers");
function clock(h){h=((h%24)+24)%24;return String(h|0).padStart(2,"0")+":"+String((h%1*60)|0).padStart(2,"0")}
function line(h,w){h=((h%24)+24)%24;var s=h<5?"Ночь. Карпы ходят под фонарями.":h<8?"Рассвет ложится на воду.":h<16?"День у моря.":h<20?"Закат греет павильон.":"Фонари зажглись.";
return s+(w==="rain"?" Идёт дождь.":w==="snow"?" Идёт снег.":w==="mist"?" Туман.":w==="cloud"?" Облака.":"")}
function ui(){clk.textContent=clock(state.hour);cap.textContent=line(state.hour,state.weather);hourEl.value=state.hour;flow.textContent=state.auto?"День идёт":"Пустить день";flow.dataset.on=String(state.auto);
for(var i=0;i<box.children.length;i++)box.children[i].dataset.on=String(box.children[i].dataset.id===state.weather)}
names.forEach(function(n){var b=document.createElement("button");b.type="button";b.dataset.id=n[0];b.textContent=n[1];b.onclick=function(){state.weather=n[0];ui()};box.appendChild(b)});
flow.onclick=function(){state.auto=!state.auto;ui()};
hourEl.oninput=function(){state.hour=+hourEl.value;state.auto=false;ui()};
ui();
})();
