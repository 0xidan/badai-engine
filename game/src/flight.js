// Flight simulation: the storm is your engine. Inside a squall you climb
// for free and charge boost; outside it, climbing burns fuel. Every ring
// threaded raises the storm meter, so the runway gets harder to reach.
import { SORTIES, ringCourse } from "./content.js";
export function newFlight(sortie=0){
  const s=SORTIES[sortie];
  return { sortie, x:0,y:240,z:0, vx:0,vy:0,vz:-95, heading:0, pitch:0, roll:0,
    speed:95, fuel:s.fuel, hull:100, storm:s.storm, boost:0, score:0, time:0,
    rings:ringCourse(sortie), next:0, state:"flying", grade:"", message:"Thread the gold rings. Climb inside the squall.",
    squalls:[{x:-350,z:-1400,r:520},{x:420,z:-3000,r:620},{x:-200,z:-4700,r:700}] };
}
export function inSquall(f){ return f.squalls.some(q=>Math.hypot(f.x-q.x,f.z-q.z)<q.r); }
export function step(f,keys,dt){
  if(f.state!=="flying") return f;
  f.time+=dt;
  const turn=(keys.left?-1:0)+(keys.right?1:0);
  const climb=(keys.up?1:0)+(keys.down?-1:0);
  f.roll += ((turn*0.75)-f.roll)*Math.min(1,dt*5);
  f.pitch += ((climb*0.5)-f.pitch)*Math.min(1,dt*4);
  f.heading += ((turn*0.38)-f.heading)*Math.min(1,dt*3);
  const squall=inSquall(f);
  if(keys.throttle && f.fuel>0){ f.speed=Math.min(185,f.speed+38*dt); f.fuel-=2.4*dt; }
  else f.speed=Math.max(58,f.speed-7*dt);
  if(keys.boost && f.boost>0){ f.speed=Math.min(230,f.speed+70*dt); f.boost-=22*dt; }
  // Signature mechanic: squall lift is free, clear-air climb costs fuel.
  let lift = climb*46;
  if(squall){ lift += 34; f.boost=Math.min(100,f.boost+16*dt); f.message="SQUALL LIFT — free climb, boost charging"; }
  else if(climb>0 && f.fuel>0){ f.fuel-=3.2*dt; }
  else if(climb>0){ lift*=0.25; f.message="No fuel — find a squall or glide"; }
  f.vy += (lift - f.vy)*Math.min(1,dt*2.2);
  f.y += f.vy*dt;
  f.x += Math.sin(f.heading)*f.speed*dt + turn*85*dt;
  f.z -= Math.cos(f.heading)*f.speed*dt;
  f.storm=Math.min(100,f.storm+dt*0.55);
  if(f.storm>72){ f.x += Math.sin(f.time*2.1)*26*dt; f.hull-=dt*0.7; }
  const ring=f.rings[f.next];
  if(ring && Math.abs(f.z-ring.z)<46){
    if(Math.hypot(f.x-ring.x,f.y-ring.y)<ring.r){
      ring.taken=true; f.next++; f.score+=250+Math.round(f.speed); f.storm=Math.min(100,f.storm+4);
      f.message=f.next>=f.rings.length?"All rings threaded — land on Runway Senja":"Ring threaded — storm rises";
    }
  }
  if(ring && f.z<ring.z-46 && !ring.taken){ f.next++; f.score=Math.max(0,f.score-120); f.message="Ring missed — the ledger remembers"; }
  // Runway Senja at z=-6800, x=0.
  if(f.z<-6650 && f.next>=f.rings.length){
    const centred=Math.abs(f.x)<150, gentle=Math.abs(f.vy)<28, slow=f.speed<150;
    f.state="landed";
    f.grade=centred&&gentle&&slow?"BUTTER":centred&&slow?"FIRM":centred?"HARD":"CRASH";
    f.score+= f.grade==="BUTTER"?1500:f.grade==="FIRM"?900:f.grade==="HARD"?350:0;
    f.score+=Math.round(f.fuel*8+f.hull*5);
  }
  if(f.y<26){ f.y=26; f.hull-=18*dt; if(f.hull<=0){f.state="crashed";f.grade="CRASH";} }
  if(f.y>720) f.y=720;
  if(f.hull<=0 && f.state==="flying"){ f.state="crashed"; f.grade="CRASH"; }
  return f;
}
export function autopilot(f){
  const ring=f.rings[f.next];
  const tx=ring?ring.x:0, ty=ring?ring.y:120;
  return { left:f.x>tx+40, right:f.x<tx-40, up:f.y<ty-25, down:f.y>ty+35,
    throttle:f.speed<130, boost:f.boost>60 };
}
