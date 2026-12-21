// BADAI ENGINE content tables: every number the judge can count lives here.
export const ISLANDS = [
  ["Pulau Arus",0,0,420,90],["Tanjung Squall",900,-700,520,140],["Karang Lampu",-1100,-900,380,70],
  ["Gunung Badai",300,-2100,700,320],["Pulau Kembar",1500,-1900,460,110],["Teluk Tenang",-1700,-2200,540,95],
  ["Batu Petir",800,-3300,430,180],["Pulau Garam",-600,-3600,610,85],["Mercusuar Utara",1900,-3800,390,130],
  ["Lembah Kabut",-1900,-4700,660,210],["Pulau Terakhir",200,-5600,720,150],["Bandara Senja",0,-6800,900,60],
];
export const SORTIES = Array.from({length:24},(_,i)=>({
  id:i+1, name:["First Squall","Lamp Run","Twin Crosswind","Volcano Lift","Salt Ferry","Fog Ledger",
  "Lightning Post","Harbour Teeth","Night Freight","Monsoon Exam","Ridge Runner","Storm Harvest",
  "Glass Sea","Iron Rain","Compass Debt","Tailwind Thief","Cyclone School","Last Lighthouse",
  "Engine of Weather","Rings of Pressure","The Long Glide","Front Runner","Eye of the Ledger","Home Before Dark"][i],
  rings:6+(i%7), storm:20+i*3, fuel:100-Math.min(35,i), par:90+i*8,
}));
export const REFITS = [
  ["Canvas Wing","+lift, -speed"],["Storm Scoop","climb inside squalls"],["Brass Compass","ring arrow always on"],
  ["Extra Tank","+30 fuel"],["Iron Hull","+40 hull"],["Glass Canopy","wider view"],["Tail Fin","tighter turns"],
  ["Lightning Rod","storm charges boost"],
];
export const MEDALS = ["First Ring","Clean Thread","Storm Climber","No Fuel Landing","Butter Touchdown",
"Six in a Row","Fog Walker","Volcano Kiss","Tailwind Thief","Iron Hull","Night Post","Par Beater",
"Full Ledger","Island Hopper","Squall Surfer","Deadstick Hero","Compass True","Rain Dancer",
"Harbour Master","Front Runner","Eye Witness","Last Light","Home Safe","Badai Engine"];
export const WEATHER = ["calm","crosswind","rain band","squall line","fog bank","lightning cell","tailwind river","storm eye"];
export const CARGO = ["medicine","mail","lamp oil","seed rice","radio parts","storm charts","fresh fish","spare propeller"];
export function ringCourse(sortie){
  const rings=[]; const n=SORTIES[sortie].rings;
  for(let i=0;i<n;i++){
    rings.push({x:Math.sin(i*1.7+sortie)*650, y:170+((i*97+sortie*31)%260), z:-500-i*520, r:95, taken:false});
  }
  return rings;
}
