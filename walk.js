import {software} from './software.js'
import * as T from './three.js'
import {mergeGeometries} from './utils.js'
const $=id=>document.getElementById(id),S=new T.Scene,C=new T.PerspectiveCamera(65,1,.06,400),R=!($('world').getContext('webgl2',{antialias:true})||$('world').getContext('webgl',{antialias:true}))?software($('world')):new T.WebGLRenderer({canvas:$('world'),antialias:true}),P=Math.PI,L=new T.TextureLoader
function resize(){C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?82:65;C.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
let sky=L.load('sky.jpg');sky.colorSpace=T.SRGBColorSpace;sky.mapping=T.EquirectangularReflectionMapping;S.background=sky;S.fog=new T.FogExp2(0x917e9a,.007)
S.add(new T.HemisphereLight(0xffede4,0x777baf,1.28))
let sun=new T.DirectionalLight(0xffbc81,2.05);sun.position.set(-40,28,9);S.add(sun)
const mat=c=>new T.MeshLambertMaterial({color:c}),lit=c=>new T.MeshBasicMaterial({color:c}),stone=mat(0x91847c),sand=mat(0xc4ad91),dark=mat(0x343041),iron=mat(0x241e26),gold=mat(0xd39a4a),warm=lit(0xffd786),white=lit(0xfff5c3),red=mat(0x841e31),green=mat(0x103c38)
let textures={}
for(let name of ['wall','slate','wood','road']){
 let map=L.load(name+'.jpg');map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;textures[name]=new T.MeshLambertMaterial({map})
}
let {wall,slate,wood,road}=textures
const fixed=new T.Group;S.add(fixed)
function obj(g,m,x,y,z,parent=fixed){let a=new T.Mesh(g,m);parent.add(a);a.position.set(x,y,z);return a}
function group(x,y,z,parent=S){let a=new T.Group;parent.add(a);a.position.set(x,y,z);return a}
function box(x,y,z,w,h,d,m=wall,parent){
 let g=new T.BoxGeometry(w,h,d),u=g.attributes.uv
 if(m.map){let b=m===wood?2:m===road?7:6;for(let i=0;i<24;i++)u.setXY(i,u.getX(i)*(i<8?d:w)/b,u.getY(i)*(i>=8&&i<16?d:h)/b)}
 return obj(g,m,x,y,z,parent)
}
function cyl(x,y,z,r,h,m=wall,t=r,parent,n=16){
 let g=new T.CylinderGeometry(t,r,h,n),u=g.attributes.uv
 if(m.map)for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(1,Math.round(r*P/3)),u.getY(i)*h/6)
 return obj(g,m,x,y,z,parent)
}
function ball(x,y,z,a,b,c,m,parent){let o=obj(new T.SphereGeometry(1,10,8),m,x,y,z,parent);o.scale.set(a,b,c);return o}
function canvas(size,paint){let c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let halo=canvas(128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);['#fff','#ffad4890','#ff92232a','#ff740000'].forEach((c,i)=>a.addColorStop([0,.12,.45,1][i],c));g.fillStyle=a;g.fillRect(0,0,128,128)})
let glowMat=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
function glow(x,y,z,k,parent=S){let a=new T.Sprite(glowMat);parent.add(a);a.position.set(x,y,z);a.scale.set(k,k,1);return a}
function light(x,y,z,k=9,d=7,color=0xff8b34){let a=new T.PointLight(color,k,d);a.position.set(x,y,z);S.add(a);return a}
let windows=[0,1].map(on=>new T.MeshBasicMaterial({map:canvas(256,g=>{
 g.beginPath();g.moveTo(4,255);g.lineTo(4,98);g.quadraticCurveTo(5,44,128,2);g.quadraticCurveTo(251,44,252,98);g.lineTo(252,255);g.closePath();g.fillStyle='#231f29';g.fill();g.clip()
 for(let i=0;i<3;i++)for(let j=0;j<13;j++){g.fillStyle=on?['#ffe499','#ffbb52','#ffcf73'][Math.floor(Math.random()*3)]:'#403949';g.fillRect(21+i*74,24+j*17,65,15)}
 g.strokeStyle='#2b2224';g.lineWidth=9;g.beginPath();g.arc(128,70,38,0,P*2);g.stroke();g.fillStyle='#2b2224';g.fillRect(0,110,256,6)
}),alphaTest:.5}))
function win(x,y,z,w,h,a=0,on=Math.random()>.26){obj(new T.PlaneGeometry(w,h),windows[+on],x,y,z).rotation.y=a}
function tower(x,z,r,h,roof){
 cyl(x,h/2-5,z,r,h+10)
 for(let y of [1,h-.3,h-1.1,h*.54])cyl(x,y,z,r*1.05,.36,stone)
 cyl(x,h+roof/2,z,r*1.16,roof,slate,.06);cyl(x,h+roof+.65,z,.085,1.4,iron,.02);ball(x,h+roof,z,.19,.22,.19,gold)
 let n=Math.max(7,Math.round(r*3.5))
 for(let i=0;i<n;i++){let a=i*2*P/n,dx=Math.sin(a),dz=Math.cos(a)
 for(let y=3;y<h-1.7;y+=3.6)win(x+dx*(r+.03),y,z+dz*(r+.03),.78,2.1,a)
 if(i%3===0&&r>2.8){let u=x+dx*r,v=z+dz*r;cyl(u,h-1,v,.63,4.5,wall);cyl(u,h+3.2,v,.79,4,slate,.01)}
 }}
function wing(x,z,w,h,d){
 box(x,h/2-4,z,w,h+8,d)
 for(let s of [-1,1])box(x,h+d*.28,z+s*d*.25,w+.7,.4,d*.84,slate).rotation.x=s*.9
 for(let u=x-w/2+1.5;u<x+w/2;u+=3){
 for(let y=3;y<h-1;y+=4)win(u,y,z+d/2+.03,1.15,2.9)
 box(u-1.3,h/2,z+d/2,.45,h,.7)}
 for(let y of [h,h-1,5])box(x,y,z,w+.5,.35,d+.5,stone)}
wing(-23,-23,30,17,10);wing(24,-24,33,19,11)
tower(-12,-27,5.5,31,19);tower(-25,-23,3,21,10);tower(-33,-25,4,18,12)
tower(9,-26,4.1,25,12);tower(20,-28,4.7,30,10);tower(28,-21,3,23,11);tower(37,-28,3,17,9)
for(let i=0;i<8;i++)tower(-25+i*7,-38-Math.random()*13,2+Math.random()*2,18+Math.random()*14,9)
for(let s of [-1,1]){
 wing(s*21,-10,14,10,19)
 tower(s*15,1,2.4,13,8);tower(s*28,-2,3.4,15,8)
 for(let i=0;i<30;i++){let x=s*(31+Math.random()*18),z=-Math.random()*39;let o=obj(new T.DodecahedronGeometry(1),mat(0x454052),x,-10,z);o.scale.set(4+Math.random()*6,8+Math.random()*5,8);o.rotation.z=Math.random()*.65}
}
box(0,-1,6,30,2,12,road);box(0,-1,33.5,9,2,43,road)
box(0,-1,-10,42,2,20,road)
let water=obj(new T.PlaneGeometry(450,450),mat(0x465677),0,-16,0);water.rotation.x=-P/2
for(let s of [-1,1]){
 box(s*4.25,.49,33.5,.55,.98,43);box(s*4.25,1,33.5,.72,.13,43,stone)
 box(s*14.7,.6,6,.6,1.2,12);box(s*9.6,.6,12,10.8,1.2,.6)
 for(let z=12;z<56;z+=8){
 let x=s*4.2;box(x,.73,z,1,1.5,1);box(x,1.5,z,1.21,.17,1.21,sand)
 cyl(x,1.83,z,.25,.55,iron,.12);cyl(x,2.1,z,.38,.18,iron,.31);cyl(x,2.51,z,.26,.68,white,.34,S,6)
 for(let a=0;a<6;a++)cyl(x+.3*Math.cos(a*P/3),2.5,z+.3*Math.sin(a*P/3),.029,.78,iron)
 cyl(x,3,z,.5,.38,iron,.1);cyl(x,3.31,z,.1,.4,gold,0);glow(x,2.5,z+.05,3.8)
 if(z===36||z===12)light(x-s*.55,2.6,z,16)
 }
}

const targets=[],doors=[],blocks=[]
function action(x,z,label,run){let a={x,z,label,run};targets.push(a);return a}
for(let s of [-1,1]){
 box(s*7.95,7,0,12.1,14,.68)
 box(s*7.95,7,-20,12.1,14,.68)
 box(s*7,6,-4, .55,12,8)
 box(s*7,6,-16,.55,12,8)
 box(s*7,8,-10,.55,8,4)
 box(s*21,5,-10,.6,10,20)
 box(s*17.5,5,-20,7,10,.6)
 box(s*17.5,5,0,7,10,.6)
 box(s*14,9,-10,14,.5,20,wood)
 box(s*3.6,17,-10,10,.52,21,slate).rotation.z=-s*.77
 tower(s*6.8,.2,1.23,15,7)
 for(let x of [3.45,5.15]){
 win(x*s,8,.39,1.26,6.6,0,true)
 box((x+.77)*s,6,.5,.26,12,.6,stone)
 }
 for(let z=-2;z>=-19;z-=4){
 win(6.69*s,6,z,2,6,-s*P/2,true)
 box(6.55*s,5,z-1.8,.55,10,.55,stone)
 box(s*5.85,11,z,7,.36,.4,wood).rotation.z=s*1
 }
 for(let z of [-4,-15]){
 box(3.65*s, .83,z,2,.18,7.6,wood);blocks.push([3.65*s,z,1.5,4])
 for(let a of [-1,1]){
 box(3.65*s+a*1.25,.48,z,.4,.16,7.6,wood)
 for(let b of [-3,3])box(3.65*s+a*.78,.4,z+b,.18,.8,.18,wood)
 for(let b=-3;b<4;b++){cyl(3.65*s+a*.61,.96,z+b,.25,.045,sand);cyl(3.65*s+a*.28,1.12,z+b,.06,.36,gold,.125)}
 }
 }
}
box(0,9,0,4,10,.68);box(0,7,-20,4,14,.68);box(0,14,-10,14,.35,20,dark)
let gable=new T.Shape();gable.moveTo(-7,0);gable.lineTo(7,0);gable.lineTo(0,6.3);gable.closePath()
let face=new T.ShapeGeometry(gable),uv=face.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/6);obj(face,wall,0,14,.36)
for(let i=0;i<16;i++){let a=i*P/8;box(1.18*Math.cos(a),16.35+1.18*Math.sin(a),.48,.2,.52,.19,sand).rotation.z=a}
cyl(0,16.35,.44,1.12,.12,warm,1.12).rotation.x=P/2
for(let i=0;i<6;i++)box(0,16.35,.56,.083,2.2,.08,iron).rotation.z=i*P/6
for(let x=-2;x<=2;x++)win(x,10-Math.abs(x)*.62,.42,.88,8-Math.abs(x)*1.3,0,true)
for(let a of [-1,1]){
 box(a*2.25,2.27,.55,.5,4.55,.9,stone);box(a*1.12,5.22,.6,2.99,.36,.95,stone).rotation.z=-a*.67
 box(a*5.1,5.3,.98,1.48,6,.09,a>0?green:red);box(a*5.1,5.3,1.04,1.31,5.84,.04,gold);box(a*5.1,5.3,1.07,1.21,5.74,.04,a>0?green:red)
 box(a*5.1,5.6,1.12,.63,.63,.04,gold).rotation.z=.785
 light(a*2.8,2.7,1.4,19);glow(a*2.8,2.7,1.26,2);ball(a*2.8,2.7,1.15,.12,.3,.12,white)
}
box(0,.025,-9.9,3,.04,19.3,red)
for(let s of [-1,1])box(s*1.39,.05,-9.9,.045,.01,19.3,gold)
function door(x,z,rot,name){
 let frame=group(x,0,z);frame.rotation.y=rot
 let d={open:false,t:0,parts:[]};doors.push(d)
 for(let s of [-1,1]){
 let panel=group(1.92*s,0,0,frame);d.parts.push(panel)
 box(-.96*s,2,0,1.92,4,.18,wood,panel)
 for(let y of [.3,1,3,3.7])box(-.96*s,y,0,1.92,.095,.23,iron,panel)
 for(let a of [-1,1]){
 ball(-1.61*s,1.67,.16*a,.115,.115,.115,gold,panel)
 for(let y of [1,3])for(let i=1;i<6;i++)ball(-.32*i*s,y,.12*a,.04,.04,.04,gold,panel)
 }}
 action(x,z,()=>name+(d.open?' 문 닫기':' 문 열기'),()=>{if(d.open&&Math.hypot(C.position.x-x,C.position.z-z)<1.25)return say('문에서 한 걸음 물러나세요');d.open=!d.open;note(110,.5)})
}
door(0,0,0,'대연회장');door(-7,-10,P/2,'도서관');door(7,-10,-P/2,'마법약 교실')
for(let i=-2;i<=2;i++)win(i*1.18,7.25,-19.61,1.14,9-Math.abs(i)*1.45,P,true)
for(let s of [-1,1]){
 box(s*4.5,7,-19.45,1.8,8,.12,gold)
 box(s*4.5,7,-19.34,1.65,7.83,.13,s<0?red:green)
 box(s*4.5,7,-19.22,.84,.84,.08,gold).rotation.z=.785
}
let flames=[]
for(let i=0;i<65;i++){let x=Math.random()*11-5.5,y=3.4+Math.random()*6,z=-1-Math.random()*18,g=group(x,y,z);cyl(0,0,0,.052,.49,sand,.052,g,8);ball(0,.34,0,.057,.14,.057,white,g);glow(0,.34,0,.84,g);flames.push(g)}
light(0,4,-5,46,12);light(0,4,-15,45,11)
const books=[red,green,wood,mat(0x334271),mat(0x744432)]
for(let x=-19;x<-8;x+=3)for(let z of [-1,-19]){
 box(x,3,z,3,6,.72,wood)
 for(let y=.5;y<6;y+=.7){
 box(x,y,z,3,.1,1.2,wood)
 for(let j=-7;j<=7;j++)box(x+j*.19,y+.29,z+(z<-10?.4:-.4),.17,.38+Math.random()*.2,.25,books[Math.floor(Math.random()*5)])
 }}
for(let x of [-14,14]){box(x,.96,-10,3,.2,2,wood);blocks.push([x,-10,1.5,1]);for(let s of [-1,1])for(let t of [-1,1])box(x+1.3*s,.44,-10+.8*t,.17,.9,.17,wood)}
light(-14,3,-10,44,12);let potion=light(14,2.5,-10,30,11,0x48fdd8)
for(let z of [-2,-18]){box(14,1,z,11,2,1,wood);for(let j=0;j<22;j++){let x=9+j*.47,m=lit([0x61d6ca,0xa07afd,0xfd9d57][j%3]);ball(x,2.2,z,.14,.2,.14,m);cyl(x,2.43,z,.07,.2,m)}}
ball(14,1.55,-10,.78,.64,.78,iron);cyl(14,1.98,-10,.73,.12,iron);let brew=lit(0x66ffe2);cyl(14,2.06,-10,.65,.02,brew)
action(14,-10,()=> '마법약 젓기',()=>{let c=brew.color.getHex()===0x66ffe2?0xc863ff:0x66ffe2;potion.color.setHex(c);brew.color.setHex(c);say('마법약의 색이 바뀌었다');note(620)})
let page=group(-14,1.18,-10);box(0,0,0,1.4,.1,1,red,page);for(let s of [-1,1])box(.34*s,.1,0,.65,.12,.94,sand,page).rotation.z=s*.16
let read=false;action(-14,-10,()=>read?'책 내려놓기':'마법서 펼치기',()=>{read=!read;if(read)say('“빛이 필요할 땐, 루모스.”');note(760)})
let snowy=mat(0xe6d9c1),catfur=mat(0x57454a),pets=[]
function pet(x,y,z,owl){
 let g=group(x,y,z),m=owl?snowy:catfur
 ball(0,.42,0,.34,.48,.32,m,g);ball(0,.92,0,.39,.34,.34,m,g)
 for(let s of [-1,1]){
 ball(s*.16,.96,.29,.125,.13,.07,gold,g);ball(s*.16,.96,.334,.085,.098,.05,iron,g);ball(s*.16-.025,1,.38,.025,.025,.018,white,g)
 ball(.15*s,.08,.14,.115,.075,.17,owl?gold:m,g)
 if(!owl)cyl(.24*s,1.2,0,.16,.39,m,0,g,4)
 else ball(s*.3,.47,-.04,.135,.41,.24,stone,g)
 }
 cyl(0,.82,.34,.014,.17,gold,.08,g,5)
 if(!owl)ball(.36,.43,-.23,.08,.5,.08,m,g).rotation.z=-.55
 let a={g,y,t:0,owl};pets.push(a)
 action(x,z,()=>owl?'부엉이에게 인사하기':'고양이 쓰다듬기',()=>{a.t=1;say(owl?'부엉이가 날아올랐다!':'고양이가 가르랑거린다');note(owl?440:280,.4)})
}
pet(-3.74,1.07,33,true);pet(2.5,0,6,false);pet(-17,0,-6,false)
let chest=group(0,.68,-17);box(0,.34,-17,1.7,.68,1,wood);box(0,.14,.5,1.72,.28,1,wood,chest);box(0,.12,1.04,.24,.29,.1,gold,chest);let treasure=glow(0,.83,-16.5,2);treasure.visible=false
action(0,-16.5,()=>treasure.visible?'상자 닫기':'보물 상자 열기',()=>{treasure.visible=!treasure.visible;note(880);if(treasure.visible)say('금빛 별가루를 발견했다')});blocks.push([0,-16.5,.85,.5])
let batches=new Map()
fixed.updateMatrixWorld(true)
for(let o of fixed.children){let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.applyMatrix4(o.matrixWorld);let id=o.material.id+'_'+Math.floor(o.position.z/12)+'_'+Math.floor(o.position.x/14);if(!batches.has(id))batches.set(id,[o.material,[]]);batches.get(id)[1].push(g)}
S.remove(fixed);for(let [m,gs] of batches.values())S.add(new T.Mesh(mergeGeometries(gs),m));fixed.clear();batches.clear()

let yaw=0,pitch=.19,keys={},drag,joy=[0,0],focus,clock=0,last=0,ac,timer
C.rotation.order='YXZ';C.position.set(0,1.78,41)
function say(t){$('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2400)}
function note(f,d=.7){if(!ac||ac.state!='running')return;let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;o.connect(v).connect(ac.destination);v.gain.value=.08;v.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}
$('sound').onclick=async()=>{if(!ac)ac=new AudioContext();else if(ac.state==='running')await ac.suspend();else await ac.resume();let on=ac.state==='running';$('wave').setAttribute('d',on?'M16 9q3 3 0 6m3-9q6 6 0 12':'M17 10l5 5m0-5-5 5');$('sound').ariaLabel=on?'소리 끄기':'소리 켜기';note(520)}
let guide=$('guide'),w=$('world'),stick=$('stick'),promptBtn=$('prompt')
$('help').onclick=()=>{document.exitPointerLock?.();guide.showModal();keys={}}
$('back').onclick=()=>guide.close()
$('reset').onclick=()=>{C.position.set(0,1.78,41);yaw=0;pitch=.19;guide.close()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('이 브라우저에서는 전체 화면을 지원하지 않아요')}}
function use(){if(focus)focus.run()}
promptBtn.onclick=use
onkeydown=e=>{if(guide.open)return;keys[e.code]=1;if(e.code==='KeyE'&&!e.repeat)use();if(e.code==='KeyH')$('help').click()}
onkeyup=e=>keys[e.code]=0;onblur=()=>{keys={};joy=[0,0];drag=null}
function look(dx,dy){yaw-=dx*.004;pitch=T.MathUtils.clamp(pitch-dy*.004,-1.35,1.36)}
w.onpointerdown=e=>{if(document.pointerLockElement){use();return}w.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId,d:0}}
w.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||document.pointerLockElement)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=Math.abs(dx)+Math.abs(dy);look(dx,dy);drag.x=e.clientX;drag.y=e.clientY}
document.onmousemove=e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)}
w.onpointerup=e=>{if(drag&&drag.d<6){if(focus)use();else if(e.pointerType==='mouse')w.requestPointerLock?.()?.catch(()=>{})}drag=null}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let b=stick.getBoundingClientRect(),x=e.clientX-b.left-56,y=e.clientY-b.top-56,k=Math.max(39,Math.hypot(x,y));joy=[x/k,-y/k];stick.firstChild.style.transform='translate('+joy[0]*38+'px,'+(-joy[1]*38)+'px)'}
stick.onlostpointercapture=()=>{joy=[0,0];stick.firstChild.style.transform=''}
function free(x,z){
 let a=Math.abs(x)
 if(z>54.5||z< -19.35)return false
 if(z>11.4)return a<3.56&&!(Math.abs(z-33)<.55&&x<-3.13)
 if(z>1)return a<13.4&&!(Math.abs(a-6.8)<1.6&&z<1.8)
 if(z>-.72)return a<1.54&&doors[0].t>.78
 if(a>20.35||z< -18.1&&a>7||z> -1.9&&a>7)return false
 if(Math.abs(a-7)<.74)return Math.abs(z+10)<1.54&&doors[x<0?1:2].t>.78
 return !blocks.some(([u,v,b,h])=>Math.abs(x-u)<b+.28&&Math.abs(z-v)<h+.28)
}
const map=$('map').getContext('2d'),comp=$('compass').getContext('2d')
function hud(x,z){
 $('place').textContent=z>12?'고가교':z>0?'안뜰':x<-7?'도서관':x>7?'마법약 교실':'대연회장'
 map.clearRect(0,0,360,360);map.save();map.translate(180,180)
 map.scale(5,5);map.translate(-x,-z)
 map.lineWidth=.38;map.strokeStyle='#d4b77d';map.fillStyle='#665c54'
 for(let a of [[-4.5,12,9,43],[-15,0,30,12],[-7,-20,14,20],[-21,-20,14,20],[7,-20,14,20]]){
 map.fillRect(...a);map.strokeRect(...a)}
 map.fillStyle='#d4b77d'
 for(let s of [-1,1]){for(let b=12;b<56;b+=8)map.fillRect(s*4.5-.6,b-.6,1.2,1.2)
 for(let a of [7,15]){map.beginPath();map.arc(a*s,0,2,0,7);map.fill();map.stroke()}}
 for(let a of targets){map.fillStyle='#ffdb82';map.beginPath();map.arc(a.x,a.z,.82,0,7);map.fill()}
 map.restore();map.save();map.translate(180,180)
 for(let i=0;i<72;i++){map.rotate(P/36);map.fillStyle='#e6c98e';map.fillRect(-.8,163,1.6,i%3?4:9)}
 map.textAlign='center';map.font='bold 26px Georgia';map.fillText('N',0,-134)
 map.rotate(-yaw);map.beginPath();map.moveTo(0,-20);map.lineTo(13,16);map.lineTo(0,10);map.lineTo(-13,16);map.closePath();map.fillStyle='#fff1be';map.shadowBlur=9;map.shadowColor='#100f19';map.fill();map.restore()
 let g=comp;g.clearRect(0,0,660,108);g.textAlign='center';g.shadowColor='#000';g.shadowBlur=5
 let deg=-yaw*180/P
 for(let i=Math.floor(deg/5)-10;i<deg/5+11;i++){
 let X=330+(5*i-deg)*6;g.globalAlpha=Math.min(1,(330-Math.abs(X-330))/100);g.fillStyle='#f9e3b4';g.fillRect(X,60,2,i%3?6:14)
 if(i%9===0){g.font='27px Georgia';g.fillText(['N','NE','E','SE','S','SW','W','NW'][(i/9%8+8)%8],X,44)}}
 g.globalAlpha=1;g.fillText('◆',330,99)
}
let hudTime=0
function frame(ms){
 let dt=Math.min(.35,(ms-last)/1000);last=ms;let t=ms/1000,p=C.position
 if(!guide.open){
 let down=k=>keys[k]||0,f=down('KeyW')-down('KeyS')+joy[1]+down('ArrowUp')-down('ArrowDown'),b=down('KeyD')-down('KeyA')+joy[0]
 yaw+=(down('ArrowLeft')-down('ArrowRight'))*dt*1.9
 let k=dt*(down('ShiftLeft')?7:4.3)/Math.max(1,Math.hypot(f,b)),dx=k*(b*Math.cos(yaw)-f*Math.sin(yaw)),dz=-k*(f*Math.cos(yaw)+b*Math.sin(yaw))
 let steps=Math.ceil(Math.hypot(dx,dz)/.14);for(let j=0;j<steps;j++){if(free(p.x+dx/steps,p.z))p.x+=dx/steps;if(free(p.x,p.z+dz/steps))p.z+=dz/steps}
 clock+=Math.hypot(dx,dz);p.y=1.78+.035*Math.sin(clock*2.6);C.rotation.set(pitch,yaw,0,'YXZ')
 }
 focus=targets.find(a=>{let u=a.x-p.x,v=a.z-p.z,d=Math.hypot(u,v);return d<3.65&&(d<1.2||(-u*Math.sin(yaw)-v*Math.cos(yaw))>.58*d)})
 let label=focus?'E　'+focus.label():''
 if(promptBtn.textContent!==label)promptBtn.textContent=label
 for(let d of doors){d.t=T.MathUtils.clamp(d.t+dt*(d.open?1.5:-1.5),0,1);d.parts.forEach((v,i)=>v.rotation.y=(i?-1:1)*d.t*P/2)}
 for(let a of pets){a.t=Math.max(0,a.t-dt*.52);a.g.position.y=a.y+Math.sin(a.t*P)*(a.owl?2.9:.15);a.g.rotation.y=Math.atan2(p.x-a.g.position.x,p.z-a.g.position.z)+a.t*P*2;a.g.rotation.z=.06*Math.sin(t*2)}
 flames.forEach((g,i)=>g.position.y+=dt*.13*Math.sin(i+t))
 page.position.y+=((read?2.1+.13*Math.sin(t*2):1.18)-page.position.y)*Math.min(1,dt*5);page.rotation.y=read?t:0
 chest.rotation.x+=((treasure.visible?-1.35:0)-chest.rotation.x)*Math.min(1,dt*6)
 if(ms>hudTime){hud(p.x,p.z);hudTime=ms+40}
 R.render(S,C);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
