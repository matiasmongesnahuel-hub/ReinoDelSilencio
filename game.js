(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=960,H=540,ground=448;
const keys={},touch={left:false,right:false,jump:false,attack:false,dash:false};
let started=false,paused=false,health=3,relics=0,frame=0,shake=0,muted=true;
const player={x:105,y:350,w:28,h:48,vx:0,vy:0,face:1,onGround:false,jumps:0,dash:0,attack:0,invuln:0};
const platforms=[{x:0,y:ground,w:960,h:92},{x:260,y:380,w:115,h:15},{x:440,y:325,w:120,h:15},{x:635,y:375,w:135,h:15},{x:805,y:310,w:100,h:15}];
const enemies=[{x:385,y:ground-27,w:30,h:27,hp:2,alive:true,dir:-1,home:385},{x:700,y:ground-31,w:35,h:31,hp:3,alive:true,dir:1,home:700}];
const motes=Array.from({length:65},(_,i)=>({x:(i*173)%W,y:(i*97)%390,r:1+(i%3),a:.2+(i%5)*.1}));
const keysDown=e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys[k]=true;if(k==='escape'&&started){paused=!paused;document.getElementById('pause').classList.toggle('hidden',!paused)}if(k==='j'||k==='x')attack()};
const keysUp=e=>keys[e.key.toLowerCase()]=false;
window.addEventListener('keydown',keysDown);window.addEventListener('keyup',keysUp);
document.getElementById('startBtn').onclick=()=>{started=true;document.getElementById('intro').classList.add('hidden')};
document.getElementById('resumeBtn').onclick=()=>{paused=false;document.getElementById('pause').classList.add('hidden')};
document.getElementById('soundBtn').onclick=()=>{muted=!muted;document.getElementById('soundBtn').textContent=muted?'♫':'♪';};
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;const down=e=>{e.preventDefault();touch[k]=true;if(k==='attack')attack()};const up=e=>{e.preventDefault();touch[k]=false};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up)});
function attack(){if(!started||paused||player.attack>0)return;player.attack=17;enemies.forEach(e=>{if(e.alive&&Math.abs((e.x+e.w/2)-(player.x+player.w/2))<65&&Math.abs(e.y-player.y)<58&&Math.sign(e.x-player.x)===player.face){e.hp--;e.x+=player.face*18;if(e.hp<=0){e.alive=false;relics++;document.getElementById('relicCount').textContent=relics}}})}
function collide(p){for(const a of platforms){if(p.vy>=0&&p.x+p.w>a.x&&p.x<a.x+a.w&&p.y+p.h>=a.y&&p.y+p.h-p.vy<=a.y+8){p.y=a.y-p.h;p.vy=0;p.onGround=true;p.jumps=0}}}
function update(){if(!started||paused)return;frame++;const left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right,jump=keys[' ']||keys.w||keys.arrowup||touch.jump,dash=keys.shift||keys.k||touch.dash;
if(left){player.vx-=.7;player.face=-1}if(right){player.vx+=.7;player.face=1}player.vx*=.82;player.vx=Math.max(-5.2,Math.min(5.2,player.vx));
if(jump&&!player.jumpHeld&&player.jumps<2){player.vy=player.jumps===0?-12:-10;player.jumps++;player.onGround=false}player.jumpHeld=jump;
if(dash&&!player.dashHeld&&player.dash<=0){player.dash=12;player.vx=player.face*10;player.vy=0}player.dashHeld=dash;
if((keys.j||keys.x||touch.attack)&&player.attack<=0)attack();
if(player.dash>0)player.dash--;else player.vy=Math.min(13,player.vy+.58);
player.x+=player.vx;player.y+=player.vy;player.onGround=false;collide(player);player.x=Math.max(0,Math.min(W-player.w,player.x));
if(player.y>H+80){player.x=100;player.y=300;player.vy=0;health=Math.max(1,health-1);document.getElementById('health').textContent='♥ '.repeat(health).trim()}
if(player.attack>0)player.attack--;if(player.invuln>0)player.invuln--;
enemies.forEach(e=>{if(!e.alive)return;e.x+=e.dir*.65;if(Math.abs(e.x-e.home)>48)e.dir*=-1;if(player.invuln===0&&Math.abs(player.x-e.x)<30&&Math.abs(player.y-e.y)<36){health=Math.max(0,health-1);player.invuln=75;player.vx=player.x<e.x?-6:6;player.vy=-5;document.getElementById('health').textContent='♥ '.repeat(health).trim()||'—';if(health===0){health=3;player.x=105;player.y=300;document.getElementById('health').textContent='♥ ♥ ♥'}}});
if(player.x>W-65){player.x=80;player.y=300;enemies.forEach(e=>{e.alive=true;e.hp=2})}
}
function bg(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101f31');g.addColorStop(.58,'#182b37');g.addColorStop(1,'#0a111b');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
ctx.fillStyle='#0c1826';for(let i=0;i<8;i++){let x=i*150-35;ctx.beginPath();ctx.moveTo(x,ground);ctx.lineTo(x+65,115+(i%3)*35);ctx.lineTo(x+135,ground);ctx.fill()}
ctx.fillStyle='#203442';for(let i=0;i<11;i++){let x=i*105-30;ctx.fillRect(x,230+(i%4)*23,13,ground-230);ctx.beginPath();ctx.moveTo(x-45,250+(i%4)*23);ctx.lineTo(x+7,115+(i%3)*22);ctx.lineTo(x+60,250+(i%4)*23);ctx.fill()}
motes.forEach((m,i)=>{ctx.globalAlpha=m.a*(.65+.35*Math.sin(frame*.025+i));ctx.fillStyle='#c6d9d6';ctx.beginPath();ctx.arc(m.x,((m.y-frame*.22)%420+420)%420,m.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
}
function drawPlatform(p){ctx.fillStyle='#17252b';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.fillStyle='#52615b';ctx.fillRect(p.x,p.y,p.w,3);ctx.fillStyle='#30443f';for(let x=p.x+12;x<p.x+p.w;x+=29)ctx.fillRect(x,p.y+7,2,5)}
function drawHero(){
 const x=player.x,y=player.y;
 const run=Math.abs(player.vx)>.65&&player.onGround&&player.attack<=0&&player.dash<=0;
 const airborne=!player.onGround,attacking=player.attack>0,dashing=player.dash>0;
 const t=frame,cycle=t*.32,step=Math.sin(cycle),step2=Math.sin(cycle+Math.PI);
 const speed=Math.min(1,Math.abs(player.vx)/4.5);
 const attackProgress=attacking?1-player.attack/17:0;
 const rising=airborne&&player.vy<0,falling=airborne&&player.vy>=0;
 const idleBreath=!run&&!airborne&&!attacking?Math.sin(t*.09):0;
 const bob=run?Math.abs(step)*2.8:idleBreath*1.2;
 const lean=run?Math.max(-.16,Math.min(.16,player.vx*.035)):airborne?(rising?-.12:.1):0;
 const capeFlutter=Math.sin(t*.2)*2.5+Math.sin(t*.11)*1.5;
 ctx.save();
 if(player.invuln>0&&Math.floor(t/5)%2)ctx.globalAlpha=.4;
 ctx.translate(x+player.w/2,y+player.h/2+bob);
 if(player.face<0)ctx.scale(-1,1);
 if(dashing)ctx.scale(1.12,.88);
 ctx.rotate(lean);
 // Sombra móvil bajo los pies.
 ctx.save();ctx.globalAlpha=airborne?.18:.3;ctx.fillStyle='#02070c';
 ctx.beginPath();ctx.ellipse(0,29+(airborne?Math.min(10,Math.abs(player.vy)):0),airborne?9:13,3,0,0,Math.PI*2);ctx.fill();ctx.restore();
 // Capa en dos puntas, con retraso según la velocidad.
 const trail=run?-Math.sign(player.vx)*speed*5:airborne?(rising?5:-4):0;
 const flutter=capeFlutter*(run?1.5:1);
 ctx.fillStyle='#080d16';ctx.beginPath();
 ctx.moveTo(-8,-9);ctx.quadraticCurveTo(-19,-5+flutter,-17+trail,8);
 ctx.quadraticCurveTo(-22+trail,18+flutter,-25+trail,26+(airborne?-8:0));
 ctx.quadraticCurveTo(-13+trail,22+flutter,-8,17);
 ctx.quadraticCurveTo(-5+trail,27+flutter,4+trail*.4,27+(airborne?-5:0));
 ctx.quadraticCurveTo(1,12,-1,-7);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#263744';ctx.lineWidth=1.4;ctx.beginPath();
 ctx.moveTo(-9,-1);ctx.quadraticCurveTo(-17,10+flutter,-21+trail,22);ctx.stroke();
 ctx.beginPath();ctx.moveTo(-3,5);ctx.quadraticCurveTo(-7,17+flutter,1+trail*.4,24);ctx.stroke();
 // Piernas: zancada completa al correr y pose recogida en el aire.
 ctx.lineCap='round';ctx.lineJoin='round';
 const legA=run?step*9:(airborne?(rising?-5:4):0);
 const legB=run?step2*9:(airborne?(rising?5:-3):0);
 ctx.strokeStyle='#111923';ctx.lineWidth=5;
 ctx.beginPath();ctx.moveTo(-4,12);ctx.quadraticCurveTo(-7+legA*.45,18,-7+legA,23+(airborne?-3:0));ctx.stroke();
 ctx.beginPath();ctx.moveTo(4,12);ctx.quadraticCurveTo(7+legB*.45,18,7+legB,23+(airborne?-3:0));ctx.stroke();
 ctx.fillStyle='#34434b';
 ctx.beginPath();ctx.ellipse(-9+legA,24+(airborne?-3:0),5,2.5,0,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.ellipse(8+legB,24+(airborne?-3:0),5,2.5,0,0,Math.PI*2);ctx.fill();
 // Torso con balanceo independiente.
 ctx.save();ctx.rotate(run?step*.055:(airborne?(rising?-.08:.06):idleBreath*.025));
 ctx.fillStyle='#17232d';ctx.beginPath();ctx.ellipse(0,5,10,13+(run?Math.abs(step)*.7:0),0,0,Math.PI*2);ctx.fill();
 // Brazo trasero que acompaña la carrera.
 ctx.strokeStyle='#202e39';ctx.lineWidth=4;
 const rearArm=run?-step*5:(airborne?7:2);
 ctx.beginPath();ctx.moveTo(-7,-1);ctx.quadraticCurveTo(-12+rearArm*.4,5,-9+rearArm,11);ctx.stroke();
 // Brazo de la espada: anticipa, corta y recupera.
 let armAngle=run?step*.38:(airborne?(rising?-.45:.25):idleBreath*.04);
 if(attacking)armAngle=-.9+Math.sin(attackProgress*Math.PI)*1.5;
 if(dashing)armAngle=-.6;
 ctx.save();ctx.translate(7,-1);ctx.rotate(armAngle);
 ctx.strokeStyle='#253744';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(5,8);ctx.stroke();
 ctx.strokeStyle='#a98f63';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(4,7);ctx.lineTo(11,2);ctx.stroke();
 ctx.strokeStyle='#cbd4d3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(10,3);ctx.lineTo(31,-15);ctx.stroke();
 ctx.strokeStyle='#f0ffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(12,2);ctx.lineTo(29,-14);ctx.stroke();
 ctx.restore();
 ctx.restore();
 // Cabeza y máscara: pequeño giro según el movimiento.
 ctx.save();ctx.translate(0,-16+(rising?-1:0));ctx.rotate(run?-step*.045:(airborne?(rising?-.07:.08):idleBreath*.025));
 ctx.fillStyle='#d9dedc';ctx.beginPath();
 ctx.moveTo(-12,-3);ctx.quadraticCurveTo(-16,-17,-4,-21);
 ctx.quadraticCurveTo(12,-25,13,-9);ctx.lineTo(9,2);ctx.lineTo(-10,2);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#aab8b8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-10,-13);ctx.quadraticCurveTo(0,-19,11,-13);ctx.stroke();
 ctx.fillStyle='#6ed8ef';ctx.shadowColor='#65dfff';ctx.shadowBlur=12;
 ctx.fillRect(-8,-12,5,3);ctx.fillRect(4,-12,5,3);ctx.shadowBlur=0;
 ctx.restore();
 // Estela curva y destello de impacto durante el corte.
 if(attacking){
   const impact=Math.sin(Math.min(1,attackProgress)*Math.PI);
   ctx.save();ctx.globalAlpha=.18+.78*impact;ctx.strokeStyle='#b9f4ff';
   ctx.shadowColor='#74dfff';ctx.shadowBlur=18;ctx.lineWidth=4;
   ctx.beginPath();ctx.arc(8,0,39,-1.55+attackProgress*.35,.1+attackProgress*.65);ctx.stroke();
   ctx.strokeStyle='#f1ffff';ctx.lineWidth=1.5;ctx.beginPath();
   ctx.arc(8,0,44,-1.45+attackProgress*.35,.02+attackProgress*.65);ctx.stroke();
   ctx.restore();
 }
 if(dashing){ctx.save();ctx.globalAlpha=.38;ctx.fillStyle='#8deaff';ctx.shadowColor='#8deaff';ctx.shadowBlur=15;
 ctx.beginPath();ctx.ellipse(-18,4,20,9,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 ctx.restore();
}
function drawEnemy(e){if(!e.alive)return;ctx.fillStyle='#4c625e';ctx.beginPath();ctx.ellipse(e.x+e.w/2,e.y+17,16,13,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#9ed8ce';ctx.fillRect(e.x+8,e.y+11,4,3);ctx.fillRect(e.x+20,e.y+11,4,3);ctx.fillStyle='#17252a';ctx.fillRect(e.x+4,e.y+24,7,5);ctx.fillRect(e.x+23,e.y+24,7,5)}
function draw(){bg();platforms.forEach(drawPlatform);ctx.fillStyle='#263a3b';ctx.fillRect(0,ground+4,W,5);enemies.forEach(drawEnemy);drawHero();
ctx.fillStyle='#a5b4b2';ctx.font='12px Manrope';ctx.fillText('BOSQUE OLVIDADO',28,510);ctx.fillStyle='#70838b';ctx.font='10px Manrope';ctx.fillText('← EXPLORA · DERROTA A LAS CRIATURAS · ENCUENTRA EL CAMINO',28,526);
if(shake>0)shake--}
function loop(){update();draw();requestAnimationFrame(loop)}loop();
})();