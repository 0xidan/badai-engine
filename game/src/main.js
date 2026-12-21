// BADAI ENGINE entry: keyboard flight, staged screenshot scenes, autopilot test hook.
import { newFlight, step, autopilot } from "./flight.js";
import { draw } from "./render.js";
const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
const W=canvas.width,H=canvas.height;
const params=new URLSearchParams(location.search);
const shot=params.get("shot");
let sortie=Number(params.get("sortie")||0)%24;
let flight=newFlight(sortie);
let mode=shot==="title"?"title":"play";
const keys={};
addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key==="Enter"){
    if(mode==="title") mode="play";
    else if(flight.state!=="flying"){ sortie=(sortie+1)%24; flight=newFlight(sortie); }
  }
  if(e.key.toLowerCase()==="r") flight=newFlight(sortie);
  if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
});
addEventListener("keyup",e=>{ keys[e.key.toLowerCase()]=false; });
function input(){
  return { left:keys.arrowleft||keys.a, right:keys.arrowright||keys.d,
    up:keys.arrowup||keys.w, down:keys.arrowdown||keys.s,
    throttle:keys.shift, boost:keys[" "] };
}
// Staged scenes for screenshots: real simulation steps, seeded by sortie.
if(shot){
  const steps=shot==="cover"?520:shot==="approach"?980:shot==="landed"?2600:60;
  for(let i=0;i<steps && flight.state==="flying";i++) step(flight,autopilot(flight),1/30);
  if(shot==="cover"){ flight.storm=Math.max(flight.storm,58); flight.boost=64; }
  if(shot==="approach"){ flight.message="Runway Senja ahead — storm at "+Math.round(flight.storm); }
  draw(ctx,flight,W,H,mode);
  document.title="BADAI ENGINE "+shot+" "+flight.state+" score "+flight.score;
} else {
  let last=performance.now();
  function frame(now){
    const dt=Math.min(0.05,(now-last)/1000); last=now;
    if(mode==="play") step(flight,input(),dt);
    draw(ctx,flight,W,H,mode);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
window.__badai={get flight(){return flight;}, step, autopilot, newFlight};
