
// ===== CANVAS ENGINE =====
const cv=document.getElementById('canvas');
const ctx=cv.getContext('2d');
let W,H,time=0,sceneIdx=0,phase='logo',netAlpha=0;

function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight;buildNodes()}
window.addEventListener('resize',resize);

// Particles
const pts=[];
class P{
  reset(){
    this.x=Math.random()*W;this.y=Math.random()*H;
    this.vx=(Math.random()-.5)*.25;this.vy=(Math.random()-.5)*.25;
    this.life=.4+Math.random()*.6;this.decay=.002+Math.random()*.004;
    this.r=Math.random()*1.2+.3;this.teal=Math.random()>.6
  }
  constructor(){this.reset()}
  tick(){this.x+=this.vx;this.y+=this.vy;this.life-=this.decay;
    if(this.life<=0||this.x<0||this.x>W||this.y<0||this.y>H)this.reset()}
  draw(){
    const a=Math.min(this.life,1)*.4;
    ctx.beginPath();ctx.arc(this.x,this.y,this.r,0,Math.PI*2);
    ctx.fillStyle=this.teal?`rgba(1,175,138,${a})`:`rgba(255,255,255,${a*.25})`;
    ctx.fill()
  }
}
for(let i=0;i<180;i++)pts.push(new P());

// Network
let nodes=[];
function buildNodes(){
  nodes=[];
  const cx=W*.5,cy=H*.5,mn=Math.min(W,H);
  // Center
  nodes.push({x:cx,y:cy,vx:0,vy:0,r:10,p:0,main:true});
  // Ring 1 — 6 nodes
  for(let i=0;i<6;i++){
    const a=(i/6)*Math.PI*2,d=mn*.19;
    nodes.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:0,vy:0,r:4+Math.random()*2,p:Math.random()*Math.PI*2,main:false})
  }
  // Ring 2 — 10 nodes
  for(let i=0;i<10;i++){
    const a=(i/10)*Math.PI*2,d=mn*.33;
    nodes.push({x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d,vx:0,vy:0,r:2.5+Math.random()*2,p:Math.random()*Math.PI*2,main:false})
  }
}
resize();

// Streams
const streams=[];
for(let i=0;i<16;i++)streams.push({f:0,t:Math.floor(Math.random()*7)+1,pos:Math.random(),spd:.007+Math.random()*.013});
function tickStreams(){
  streams.forEach(s=>{
    s.pos+=s.spd;
    if(s.pos>=1){s.f=s.t;s.t=Math.floor(Math.random()*nodes.length);s.pos=0}
  })
}

function drawNet(a){
  if(!nodes.length)return;
  const cen=nodes[0];
  // Connections from center
  for(let i=1;i<nodes.length;i++){
    ctx.beginPath();ctx.moveTo(cen.x,cen.y);ctx.lineTo(nodes[i].x,nodes[i].y);
    ctx.strokeStyle=`rgba(1,175,138,${a*.065})`;ctx.lineWidth=.8;ctx.stroke()
  }
  // Ring adjacency
  for(let i=1;i<nodes.length;i++){
    for(let j=i+1;j<nodes.length;j++){
      const dx=nodes[i].x-nodes[j].x,dy=nodes[i].y-nodes[j].y;
      if(dx*dx+dy*dy<220*220){
        ctx.beginPath();ctx.moveTo(nodes[i].x,nodes[i].y);ctx.lineTo(nodes[j].x,nodes[j].y);
        ctx.strokeStyle=`rgba(1,175,138,${a*.025})`;ctx.lineWidth=.5;ctx.stroke()
      }
    }
  }
  // Update + draw nodes
  nodes.forEach(n=>{
    n.p+=.016;
    if(!n.main){
      n.vx+=(Math.random()-.5)*.3;n.vy+=(Math.random()-.5)*.3;
      n.vx*=.94;n.vy*=.94;n.x+=n.vx;n.y+=n.vy
    }
    const pr=n.r+Math.sin(n.p)*1.5;
    // Glow
    const g=ctx.createRadialGradient(n.x,n.y,0,n.x,n.y,pr*4);
    g.addColorStop(0,`rgba(1,175,138,${a*(n.main?.3:.18)})`);
    g.addColorStop(1,'transparent');
    ctx.beginPath();ctx.arc(n.x,n.y,pr*4,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
    // Dot
    ctx.beginPath();ctx.arc(n.x,n.y,pr,0,Math.PI*2);
    ctx.fillStyle=`rgba(1,175,138,${a*(n.main?.9:.75)})`;ctx.fill();
    // Center ring decoration
    if(n.main){
      ctx.beginPath();ctx.arc(n.x,n.y,pr*2.5,0,Math.PI*2);
      ctx.strokeStyle=`rgba(1,175,138,${a*.3})`;ctx.lineWidth=1;
      ctx.setLineDash([4,6]);ctx.stroke();ctx.setLineDash([])
    }
  });
  // Streams
  streams.forEach(s=>{
    if(s.f>=nodes.length||s.t>=nodes.length)return;
    const A=nodes[s.f],B=nodes[s.t];
    const x=A.x+(B.x-A.x)*s.pos,y=A.y+(B.y-A.y)*s.pos;
    ctx.beginPath();ctx.arc(x,y,2.5,0,Math.PI*2);
    ctx.fillStyle=`rgba(1,175,138,${a*.95})`;ctx.fill();
    for(let i=1;i<=7;i++){
      const tp=Math.max(0,s.pos-s.spd*i*2.5);
      const tx=A.x+(B.x-A.x)*tp,ty=A.y+(B.y-A.y)*tp;
      ctx.beginPath();ctx.arc(tx,ty,2.5-i*.3,0,Math.PI*2);
      ctx.fillStyle=`rgba(1,175,138,${a*.5/i})`;ctx.fill()
    }
  })
}

function drawWaves(a){
  for(let w=0;w<4;w++){
    const amp=12+w*8,freq=.0042-w*.0004,ph=time*(.26+w*.07)+w;
    ctx.beginPath();
    for(let x=0;x<=W;x+=5){
      const y=H*.5+Math.sin(x*freq+ph)*amp+Math.cos(x*freq*.4+ph*1.3)*amp*.45;
      x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)
    }
    ctx.strokeStyle=`rgba(1,175,138,${a*(.07-w*.014)})`;
    ctx.lineWidth=1.2-w*.25;ctx.stroke()
  }
}

function drawFragmented(a){
  for(let i=0;i<24;i++){
    const x=W*(.07+(i/24)*.86),y=H*.3+Math.sin(i*1.4+time*.28)*H*.12;
    ctx.beginPath();ctx.arc(x,y,3+Math.sin(time+i)*1.5,0,Math.PI*2);
    ctx.fillStyle=`rgba(46,63,73,${a*.4})`;ctx.fill();
    if(i>0&&i%3!==0){
      const px=W*(.07+((i-1)/24)*.86),py=H*.3+Math.sin((i-1)*1.4+time*.28)*H*.12;
      ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);
      ctx.strokeStyle=`rgba(46,63,73,${a*.12})`;ctx.lineWidth=1;ctx.stroke()
    }
  }
}

// Main render loop
function frame(){
  ctx.clearRect(0,0,W,H);
  // Background
  const bg=ctx.createRadialGradient(W/2,H*.4,0,W/2,H*.5,Math.max(W,H)*.75);
  bg.addColorStop(0,'rgba(15,28,38,1)');
  bg.addColorStop(.6,'rgba(10,20,28,1)');
  bg.addColorStop(1,'rgba(6,12,16,1)');
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);

  // Teal ambient glow at center
  if(phase!=='logo'||sceneIdx>0){
    const tg=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.min(W,H)*.45);
    tg.addColorStop(0,`rgba(1,175,138,${.04*(netAlpha)})`);
    tg.addColorStop(1,'transparent');
    ctx.fillStyle=tg;ctx.fillRect(0,0,W,H)
  }

  pts.forEach(p=>{p.tick();p.draw()});

  if(phase==='logo'){
    const gl=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,260);
    gl.addColorStop(0,'rgba(1,175,138,.06)');gl.addColorStop(1,'transparent');
    ctx.fillStyle=gl;ctx.fillRect(0,0,W,H)
  }

  if(phase==='film'){
    netAlpha=Math.min(netAlpha+.004,sceneIdx>=3?.88:.52);
    drawWaves(netAlpha);
    if(sceneIdx===2)drawFragmented(netAlpha);
    if(sceneIdx>=2){tickStreams();drawNet(netAlpha)}
  }

  if(phase==='roles'){
    netAlpha=.42;tickStreams();drawNet(netAlpha)
  }

  time+=.016;
  requestAnimationFrame(frame)
}
frame();

// ===== SEQUENCER =====
const SCENES=['s0','s1','s2','s3','s4','scene-roles'];
const DURS=[2600,3600,3600,3600,3600,Infinity];
const TOTAL=4*3600;
let idx=0,timer=null;

function activate(i){
  SCENES.forEach((id,j)=>{const el=document.getElementById(id);if(el)el.classList.toggle('active',j===i)});
  [0,1,2,3,4].forEach(j=>{const d=document.getElementById('d'+j);if(d)d.classList.toggle('on',j===i-1)});
  sceneIdx=i;
  phase=i===0?'logo':i<5?'film':'roles';
  if(i>=2){sceneIdx=i}
  if(i>=1)document.getElementById('logo-top').style.opacity='1';
  idx=i
}

function next(){
  if(idx>=SCENES.length-1)return;
  activate(idx+1);
  if(DURS[idx]!==Infinity)timer=setTimeout(next,DURS[idx])
}

function goRoles(){
  clearTimeout(timer);
  SCENES.forEach(id=>{const el=document.getElementById(id);if(el)el.classList.remove('active')});
  activate(SCENES.length-1);
  document.getElementById('skip-btn').style.display='none';
  document.getElementById('dots').style.display='none';
  document.getElementById('progress-bar').style.width='100%'
}

function animProg(t0){
  const p=Math.min((Date.now()-t0)/TOTAL*100,100);
  document.getElementById('progress-bar').style.width=p+'%';
  if(p<100)requestAnimationFrame(()=>animProg(t0))
}

setTimeout(()=>{
  document.getElementById('limg').classList.add('show');
  document.getElementById('ltag').classList.add('show');
  setTimeout(()=>{
    next();
    const t0=Date.now();animProg(t0);
    let acc=DURS[1];
    for(let i=2;i<SCENES.length-1;i++){const ci=i;setTimeout(()=>activate(ci),acc);acc+=DURS[i]}
    setTimeout(goRoles,acc)
  },DURS[0])
},400);

document.getElementById('stage').addEventListener('click',e=>{
  if(e.target.closest('.role-card')||e.target.closest('#skip-btn'))return;
  if(phase==='roles')return;
  clearTimeout(timer);
  if(idx<SCENES.length-2)next();else goRoles()
});

// ===== CURSOR =====
const cur=document.getElementById('cursor'),ring=document.getElementById('cursor-ring');
let mx=-100,my=-100,rx=-100,ry=-100;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY});
(function moveCur(){
  cur.style.left=mx+'px';cur.style.top=my+'px';
  rx+=(mx-rx)*.12;ry+=(my-ry)*.12;
  ring.style.left=rx+'px';ring.style.top=ry+'px';
  requestAnimationFrame(moveCur)
})();
document.querySelectorAll('.role-card').forEach(c=>{
  c.addEventListener('mouseenter',()=>{cur.style.width='14px';cur.style.height='14px';ring.style.width='52px';ring.style.height='52px'});
  c.addEventListener('mouseleave',()=>{cur.style.width='8px';cur.style.height='8px';ring.style.width='32px';ring.style.height='32px'})
});
