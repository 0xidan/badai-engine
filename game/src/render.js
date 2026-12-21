// Canvas renderer: chase view over a storm archipelago, lit cockpit dash,
// gold target rings, runway ahead, altitude/speed/heading HUD.
import { ISLANDS, SORTIES, WEATHER, CARGO } from "./content.js";
import { inSquall } from "./flight.js";
function project(f,x,y,z,W,H){
  const dz=f.z-z; if(dz<20) return null;
  const s=620/dz;
  return { x:W/2+(x-f.x)*s, y:H*0.58-(y-f.y)*s, s, dz };
}
export function draw(ctx,f,W,H,mode="play"){
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,"#1d2b53"); sky.addColorStop(.45,"#7e2553"); sky.addColorStop(.72,"#ff7b54"); sky.addColorStop(1,"#ffd166");
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  ctx.fillStyle="#fff3b0"; ctx.beginPath(); ctx.arc(W*0.72,H*0.34,54,0,7); ctx.fill();
  ctx.fillStyle="rgba(24,28,58,.88)";
  for(let i=0;i<9;i++){ const cx=((i*271-f.z*0.12)%(W+320))-160, cy=44+(i%3)*52;
    ctx.beginPath(); ctx.ellipse(cx,cy,150,34,0,0,7); ctx.ellipse(cx+80,cy+12,110,28,0,0,7); ctx.fill(); }
  const sea=ctx.createLinearGradient(0,H*0.58,0,H);
  sea.addColorStop(0,"#146c7e"); sea.addColorStop(1,"#07304a");
  ctx.fillStyle=sea; ctx.fillRect(0,H*0.58,W,H*0.42);
  ctx.strokeStyle="rgba(255,255,255,.28)"; ctx.lineWidth=2;
  for(let i=0;i<14;i++){ const y=H*0.6+((i*47-f.z*0.35)%(H*0.36)); ctx.beginPath();
    ctx.moveTo(0,y); for(let x=0;x<=W;x+=80) ctx.lineTo(x,y+Math.sin(x*0.02+i)*4); ctx.stroke(); }
  const sorted=[...ISLANDS].sort((a,b)=>a[2]-b[2]);
  for(const [name,x,z,r,h] of sorted){
    const p=project(f,x,0,z,W,H); if(!p||p.dz>5200) continue;
    const w=r*p.s, top=p.y-h*p.s;
    ctx.fillStyle="#0d4d3a"; ctx.beginPath();
    ctx.moveTo(p.x-w,p.y); ctx.lineTo(p.x-w*0.35,top); ctx.lineTo(p.x+w*0.2,top-h*p.s*0.35);
    ctx.lineTo(p.x+w,p.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle="#f4d35e"; ctx.fillRect(p.x-3,top-16*p.s-8,6,16*p.s+8);
    if(p.dz<2600){ ctx.fillStyle="#fff"; ctx.font=`bold ${Math.max(11,15*p.s)}px system-ui`;
      ctx.textAlign="center"; ctx.fillText(name,p.x,p.y+18); }
  }
  for(const q of f.squalls){ const p=project(f,q.x,330,q.z,W,H); if(!p) continue;
    const w=q.r*p.s; const g=ctx.createLinearGradient(p.x-w,0,p.x+w,0);
    g.addColorStop(0,"rgba(120,200,255,0)"); g.addColorStop(.5,"rgba(160,225,255,.38)"); g.addColorStop(1,"rgba(120,200,255,0)");
    ctx.fillStyle=g; ctx.fillRect(p.x-w,H*0.08,w*2,H*0.55);
    ctx.fillStyle="#dff6ff"; ctx.font="bold 15px system-ui"; ctx.textAlign="center";
    ctx.fillText("SQUALL — FREE LIFT",p.x,H*0.14); }
  const rw=project(f,0,10,-6800,W,H);
  if(rw){ const w=260*rw.s; ctx.fillStyle="#263238"; ctx.beginPath();
    ctx.moveTo(rw.x-w*0.25,rw.y); ctx.lineTo(rw.x+w*0.25,rw.y);
    ctx.lineTo(rw.x+w,rw.y+120*rw.s); ctx.lineTo(rw.x-w,rw.y+120*rw.s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle="#ffd166"; ctx.lineWidth=4; ctx.stroke();
    ctx.fillStyle="#fff"; ctx.font="bold 16px system-ui"; ctx.textAlign="center";
    ctx.fillText("RUNWAY SENJA",rw.x,rw.y-12); }
  f.rings.forEach((ring,i)=>{ const p=project(f,ring.x,ring.y,ring.z,W,H); if(!p) return;
    const r=ring.r*p.s; ctx.lineWidth=Math.max(3,9*p.s);
    ctx.strokeStyle=ring.taken?"rgba(120,255,170,.5)":i===f.next?"#ffd60a":"rgba(255,214,10,.55)";
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,7); ctx.stroke();
    if(i===f.next){ ctx.fillStyle="#fff"; ctx.font="bold 16px system-ui"; ctx.textAlign="center";
      ctx.fillText(`RING ${i+1}/${f.rings.length}`,p.x,p.y-r-12); } });
  if(f.storm>55){ ctx.strokeStyle="rgba(220,240,255,.55)"; ctx.lineWidth=2;
    for(let i=0;i<70;i++){ const x=(i*173+f.time*620)%W, y=(i*97+f.time*900)%H;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-8,y+24); ctx.stroke(); } }
  drawPlane(ctx,f,W,H);
  drawDash(ctx,f,W,H);
  drawHud(ctx,f,W,H,mode);
}
function drawPlane(ctx,f,W,H){
  const x=W/2, y=H*0.66+Math.sin(f.time*3)*4;
  ctx.save(); ctx.translate(x,y); ctx.rotate(f.roll*0.32);
  ctx.fillStyle="#f8f4e3"; ctx.beginPath(); ctx.ellipse(0,0,34,95,0,0,7); ctx.fill();
  ctx.fillStyle="#d90429"; ctx.beginPath(); ctx.moveTo(-190,28); ctx.lineTo(190,28); ctx.lineTo(150,58); ctx.lineTo(-150,58); ctx.closePath(); ctx.fill();
  ctx.fillStyle="#14213d"; ctx.beginPath(); ctx.ellipse(0,-34,20,34,0,0,7); ctx.fill();
  ctx.fillStyle="#ffd60a"; ctx.fillRect(-58,78,116,18);
  ctx.strokeStyle="rgba(255,255,255,.75)"; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-190,40); ctx.lineTo(-330,96); ctx.moveTo(190,40); ctx.lineTo(330,96); ctx.stroke();
  ctx.restore();
}
function gauge(ctx,x,y,r,label,value,max,color){
  ctx.fillStyle="#101827"; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
  ctx.strokeStyle=color; ctx.lineWidth=5; ctx.beginPath();
  ctx.arc(x,y,r-4,-2.35,-2.35+4.7*Math.max(0,Math.min(1,value/max))); ctx.stroke();
  ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.font="bold 17px system-ui";
  ctx.fillText(Math.round(value),x,y+2);
  ctx.font="bold 11px system-ui"; ctx.fillStyle="#ffd166"; ctx.fillText(label,x,y+r+15);
}
function drawDash(ctx,f,W,H){
  ctx.fillStyle="rgba(8,12,24,.94)"; ctx.beginPath();
  ctx.moveTo(0,H); ctx.lineTo(0,H-118); ctx.quadraticCurveTo(W/2,H-178,W,H-118); ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
  gauge(ctx,W*0.30,H-62,42,"ALT m",f.y,720,"#4cc9f0");
  gauge(ctx,W*0.42,H-62,42,"SPD kt",f.speed,230,"#ffd60a");
  gauge(ctx,W*0.58,H-62,42,"FUEL",f.fuel,100,"#80ed99");
  gauge(ctx,W*0.70,H-62,42,"HULL",f.hull,100,"#ff7b54");
  const hdg=((f.heading*180/Math.PI)%360+360)%360;
  ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.font="bold 20px system-ui";
  ctx.fillText(`HDG ${String(Math.round(hdg)).padStart(3,"0")}°`,W/2,H-92);
  ctx.font="bold 13px system-ui"; ctx.fillStyle=inSquall(f)?"#8ef6ff":"#ffd166";
  ctx.fillText(inSquall(f)?"● SQUALL LIFT":"○ CLEAR AIR",W/2,H-66);
  bar(ctx,W*0.78,H-96,190,16,"STORM",f.storm,"#ef476f");
  bar(ctx,W*0.78,H-62,190,16,"BOOST",f.boost,"#4cc9f0");
}
function bar(ctx,x,y,w,h,label,v,color){
  ctx.fillStyle="#263238"; ctx.fillRect(x,y,w,h);
  ctx.fillStyle=color; ctx.fillRect(x,y,w*Math.max(0,Math.min(100,v))/100,h);
  ctx.fillStyle="#fff"; ctx.font="bold 11px system-ui"; ctx.textAlign="left";
  ctx.fillText(`${label} ${Math.round(v)}`,x+6,y+12);
}
function drawHud(ctx,f,W,H,mode){
  const s=SORTIES[f.sortie];
  ctx.fillStyle="rgba(8,12,24,.82)"; ctx.fillRect(18,18,470,118);
  ctx.fillStyle="#ffd60a"; ctx.textAlign="left"; ctx.font="900 30px system-ui";
  ctx.fillText("BADAI ENGINE",36,54);
  ctx.fillStyle="#fff"; ctx.font="bold 16px system-ui";
  ctx.fillText(`Sortie ${s.id}/24 · ${s.name} · cargo: ${CARGO[f.sortie%CARGO.length]}`,36,82);
  ctx.fillText(`Rings ${f.next}/${f.rings.length} · Score ${f.score} · ${WEATHER[Math.min(7,Math.floor(f.storm/14))]}`,36,108);
  ctx.fillStyle="rgba(8,12,24,.82)"; ctx.fillRect(W-330,18,312,92);
  ctx.fillStyle="#fff"; ctx.font="bold 16px system-ui";
  ctx.fillText(`ALT ${Math.round(f.y)} m   SPD ${Math.round(f.speed)} kt`,W-312,50);
  ctx.fillText(`HDG ${String(Math.round(((f.heading*180/Math.PI)%360+360)%360)).padStart(3,"0")}°   TIME ${f.time.toFixed(0)}s / par ${s.par}s`,W-312,78);
  ctx.fillStyle="#ffd166"; ctx.font="bold 15px system-ui"; ctx.textAlign="center";
  ctx.fillText(f.message,W/2,34);
  ctx.fillStyle="rgba(8,12,24,.78)"; ctx.fillRect(W-196,H-330,178,178);
  ctx.strokeStyle="#4cc9f0"; ctx.strokeRect(W-196,H-330,178,178);
  for(const [,x,z] of ISLANDS){ ctx.fillStyle="#80ed99";
    ctx.beginPath(); ctx.arc(W-107+x/28,H-241+(z+3400)/42,4,0,7); ctx.fill(); }
  ctx.fillStyle="#ffd60a"; ctx.beginPath();
  ctx.arc(W-107+f.x/28,H-241+(f.z+3400)/42,6,0,7); ctx.fill();
  ctx.fillStyle="#fff"; ctx.font="bold 11px system-ui"; ctx.fillText("CHART",W-107,H-338);
  if(mode==="title"){
    ctx.fillStyle="rgba(5,8,18,.62)"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#ffd60a"; ctx.font="900 76px system-ui"; ctx.fillText("BADAI ENGINE",W/2,H*0.34);
    ctx.fillStyle="#fff"; ctx.font="bold 25px system-ui";
    ctx.fillText("The storm is your engine: climb inside the squall, glide out ahead of it.",W/2,H*0.42);
    ctx.font="20px system-ui";
    ctx.fillText("24 sorties · 36 rings · 12 islands · 8 refits · 24 medals · graded landings",W/2,H*0.49);
    ctx.fillText("Arrows fly · Shift throttle · Space boost · Enter start",W/2,H*0.56);
  }
  if(f.state!=="flying"){
    ctx.fillStyle="rgba(5,8,18,.66)"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="#ffd60a"; ctx.font="900 64px system-ui";
    ctx.fillText(f.state==="landed"?`${f.grade} LANDING`:"CRASHED",W/2,H*0.38);
    ctx.fillStyle="#fff"; ctx.font="bold 26px system-ui";
    ctx.fillText(`Score ${f.score} · Rings ${f.next}/${f.rings.length} · Fuel ${Math.round(f.fuel)} · Hull ${Math.round(f.hull)}`,W/2,H*0.47);
    ctx.font="20px system-ui"; ctx.fillText("Enter: next sortie · R: retry",W/2,H*0.54);
  }
}
