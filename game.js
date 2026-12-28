const $=id=>document.getElementById(id), c=$('map'), g=c.getContext('2d'), W=960,H=550;
const reports=[
{x:485,y:258,name:'Bridge',label:'BRIDGE',q:'A bridge bearing is visibly displaced. What should you do?',a:['Document the finding and notify the responsible engineer.','Paint over it.','Ask the lobster to approve it.'],correct:0,remark:'Bridge finding recorded. Structural integrity: suspicious.'},
{x:774,y:100,name:'Runway',label:'RUNWAY',q:'Loose debris is present on the airfield pavement. Your next step?',a:['Pretend it is decorative gravel.','Report the FOD hazard and coordinate safe removal.','Drive straight over it.'],correct:1,remark:'FOD reported. Airfield inspection complete.'},
{x:156,y:402,name:'Drainage',label:'DRAINAGE',q:'The storm drain is blocked and water is pooling. What now?',a:['Declare an unofficial swimming pool.','Ignore it until next fiscal year.','Record the blockage and coordinate safe clearing.'],correct:2,remark:'Drainage issue documented. Flooding averted, probably.'},
{x:787,y:411,name:'Mechanical plant',label:'MECH PLANT',q:'A pump has abnormal vibration and noise. What should you do?',a:['Record symptoms and escalate for qualified assessment.','Tighten everything while it runs.','Throw a lobster at it.'],correct:0,remark:'Mechanical plant inspected. The lobster remains unharmed.'},
{x:388,y:136,name:'Second-floor stairs',label:'2F STAIRS',q:'The second-floor stairs at the CE Unit have a rust-related safety hazard. What is Troomba’s fictional Unit-approved response?',a:['Proceed to special instructions.','Mentor GS-13\'s/14\'s','Sand down rust and paint over the stairs / Put lipstick on pig.'],correct:2,remark:'Lipstick applied. The pig is now officially present.',stairs:true}

];
const chicken=[{x:230,y:146,name:'Chicken tray A',label:'CHICKEN A'},{x:730,y:146,name:'Chicken tray B',label:'CHICKEN B'},{x:230,y:414,name:'Chicken tray C',label:'CHICKEN C'},{x:730,y:414,name:'Chicken tray D',label:'CHICKEN D'}];
let mishaps=new Set(),chomp=null,eaten=0,pig=null,chaosBonus=0,levelStartBonus=0;
function addChaos(points){chaosBonus+=points;hud()}
let rounds=0,rangeHits=0,rangeAim={x:480,y:270},rangeFlash=0,rangeLast=null;
const ROUND_LIMIT=15;
let wildlife=[],wildlifePenalty=0,wildlifeWarning=0,wildlifeWarningKind=null,wildlifeSpawned=new Set();
const wildlifeLines={
 deer:'Uh, ya try not to shoot the wild life Lt.',
 turtle:'Are your parents brother and sister? I said NOT to harm the wildlife.',
 rabbit:"Impressive. You're consistently inconsistent."
};
const finalSergeantLine="Yea. We're going to say you passed because I NEVER want to deal with your mentally inept ass ever again.";
const rangeScore=()=>Math.max(0,rangeHits-wildlifePenalty);
function syncWildlife(){
  const n=rounds+1;
  for(const [kind,at,x,y,speed] of [['deer',4,112,278,205],['turtle',9,75,340,26],['rabbit',12,50,330,245]]){
    if(n>=at&&!wildlifeSpawned.has(kind)){wildlifeSpawned.add(kind);wildlife.push({kind,x,y,speed,t:0,down:false,fall:0});}
  }
}
function moveWildlife(dt){
 if(rounds<ROUND_LIMIT)syncWildlife();
 wildlifeWarning=Math.max(0,wildlifeWarning-dt);
 for(const a of wildlife){
   if(a.down){a.fall=Math.min(1,a.fall+dt/.36);continue}
   a.t+=dt;a.x+=a.speed*dt;
 }
 wildlife=wildlife.filter(a=>a.down||a.x<W+110);
}
function animalHit(point){return wildlife.find(a=>{if(a.down)return false;const bob=a.kind==='rabbit'?Math.abs(Math.sin(a.t*9))*13:a.kind==='deer'?Math.sin(a.t*11)*5:0;let x=point.x-a.x,y=point.y-a.y+bob;if(a.kind==='deer')return ((x/48)**2+((y+15)/24)**2<=1)||(((x-48)/24)**2+((y+48)/22)**2<=1);if(a.kind==='turtle')return (x/27)**2+(y/14)**2<=1||((x-26)/10)**2+((y+2)/9)**2<=1;return (x/22)**2+(y/15)**2<=1||((x-16)/12)**2+((y+14)/17)**2<=1;})}
// A non-graphic, collapsed pose: the animal remains at its ground position
// until the round ends, with no running animation or extra scoring.
function drawDownedAnimal(a){
 const t=1-(1-a.fall)**3, deer=a.kind==='deer', turtle=a.kind==='turtle';
 const ground=a.y+(deer?33:13), x=a.x;
 ellipse(x,ground,deer?64:32,5,'#24331e55');
 g.save();g.translate(x,ground-(deer?22:turtle?12:13)-(1-t)*(deer?28:12));g.rotate((1-t)*(deer?-.55:-.38));
 if(deer){
   // Folded and relaxed legs, head resting on the grass.
   L(-27,4,-40,14,'#5b3f30',7);L(-40,14,-59,18,'#795032',5);
   L(-14,5,-23,20,'#8b5937',7);L(-23,20,-48,21,'#795032',5);
   L(20,5,10,17,'#5b3f30',7);L(10,17,34,21,'#795032',5);
   L(30,4,37,14,'#8b5937',6);L(37,14,56,18,'#795032',5);
   ellipse(-8,0,45,17,'#96623a');ellipse(0,5,34,10,'#b88956');
   polygon([[20,-11],[45,1],[45,15],[20,10]],'#996740');
   ellipse(49,10,17,10,'#b68453');ellipse(62,13,11,6,'#c8ad83');ellipse(71,13,3,3,'#2d2c28');
   ellipse(35,0,6,12,'#875737',-1.20);L(47,9,54,10,'#211e1b',2);
   polygon([[-44,-2],[-60,-7],[-56,5],[-42,8]],'#9a6a45');
 }else if(turtle){
   // Shell low against the grass; legs and neck lie motionless.
   ellipse(-17,8,10,4,'#4c6742');ellipse(15,8,10,4,'#87905e');
   ellipse(22,5,17,4,'#527c4a');ellipse(32,6,10,6,'#83a16c');L(31,5,37,5,'#101b14',1.8);
   polygon([[-25,4],[-36,7],[-23,9]],'#657f50');
   ellipse(-2,-2,27,13,'#4b6038');ellipse(-3,-5,24,10,'#87904d');
   for(let j=-1;j<=1;j++)L(j*12,-14,j*12+5,4,'#56613c',2);
   L(-23,-5,21,-5,'#56613c',2);
 }else{
   ellipse(-19,8,15,4,'#716e60',-.1);ellipse(8,10,13,4,'#8c8979');
   ellipse(-6,1,24,12,'#a49b88',-.1);ellipse(-10,5,15,7,'#c4bda8');
   ellipse(15,5,13,10,'#aaa18e');ellipse(5,-3,15,4,'#8c8372',-.2);ellipse(12,-4,15,4,'#b0a28c',-.12);
   L(19,3,24,4,'#26221e',1.8);ellipse(-29,0,7,7,'#e3dbca');ellipse(27,7,3,2,'#755d59');
 }
 g.restore();
}
function drawWildlife(){
  for(const a of wildlife){
    if(a.down){drawDownedAnimal(a);continue}
    const t=a.t, bob=a.kind==='rabbit'?Math.abs(Math.sin(t*9))*13:a.kind==='deer'?Math.sin(t*11)*5:0;
    ellipse(a.x,a.y+(a.kind==='deer'?33:13),a.kind==='deer'?64:30,5,'#24331e55');
    g.save();g.translate(a.x,a.y-bob);
    if(a.kind==='deer'){
      const stride=Math.sin(t*13);
      for(let j=0;j<4;j++){let x=j<2?-27:23,phase=(j%2?1:-1)*stride,side=j%2?5:-5,hip=x+side,foot=hip+phase*22;L(hip,-4,hip+phase*10,13,j%2?'#8b5937':'#5b3f30',7);L(hip+phase*10,13,foot,33,'#795032',5);L(foot-2,32,foot+6,32,'#2c2a22',4)}
      ellipse(-5,-17,48,21,'#96623a',-.06);ellipse(8,-9,33,12,'#b88956');ellipse(-15,-24,34,11,'#a7754a');
      polygon([[19,-18],[32,-55],[49,-51],[45,-19]],'#996740');polygon([[30,-22],[43,-48],[49,-35],[41,-20]],'#c5a371');
      ellipse(46,-51,19,13,'#b68453',.18);ellipse(60,-47,13,7,'#c8ad83',.12);ellipse(70,-48,4,4,'#2d2c28');
      ellipse(36,-66,6,14,'#875737',-.65);ellipse(49,-68,5,13,'#9c6740',.38);ellipse(36,-67,2,8,'#d3a385',-.65);
      ellipse(50,-54,2.5,2.5,'#211e1b');ellipse(51,-55,1,1,'#fff5d8');polygon([[-43,-20],[-64,-36],[-60,-15],[-43,-12]],'#9a6a45');polygon([[-48,-19],[-60,-18],[-58,-11]],'#eee1c7');
    }else if(a.kind==='turtle'){
      let crawl=Math.sin(t*8)*4;for(let j=0;j<4;j++)ellipse((j<2?-16:15)+(j%2?crawl:-crawl),9+(j%2?3:0),9,5,j%2?'#87905e':'#4c6742');ellipse(22,-1,17,5,'#527c4a');ellipse(33,-3,10,8,'#83a16c');ellipse(36,-5,2,2,'#101b14');polygon([[-25,2],[-36,6],[-23,8]],'#657f50');ellipse(-2,-3,27,15,'#4b6038');ellipse(-3,-6,24,12,'#87904d');for(let j=-1;j<=1;j++){L(j*12,-16,j*12+5,5,'#56613c',2)}L(-23,-5,21,-5,'#56613c',2);
    }else{
      let kick=Math.sin(t*18)*8;ellipse(-14,9,15,5,'#716e60',-.2);ellipse(15+kick,8,11,4,'#8c8979',.18);ellipse(-4,0,22,15,'#a49b88',-.25);ellipse(-10,4,15,8,'#c4bda8');ellipse(15,-12,13,12,'#aaa18e');ellipse(12,-27,4,15,'#8c8372',-.30);ellipse(20,-28,4,15,'#b0a28c',.12);ellipse(20,-29,1.5,9,'#c69b97',.12);ellipse(24,-12,2.5,2.5,'#26221e');ellipse(-25,-4,7,7,'#e3dbca');ellipse(27,-9,3,2,'#755d59');
    }
    g.restore();
  }
}
function drawWildlifeWarning(){
 if(wildlifeWarning<=0||!wildlifeWarningKind)return;
 const x=474,y=49,w=462,lines=[],words=('“'+wildlifeLines[wildlifeWarningKind]+'”').split(' ');
 g.font='bold 17px monospace';let line='';
 for(const word of words){const next=line?line+' '+word:word;if(line&&g.measureText(next).width>w-26){lines.push(line);line=word}else line=next}
 if(line)lines.push(line);
 const h=36+lines.length*21;
 R(x+3,y+4,w,h,'#152b20a8');R(x,y,w,h,'#fff3d2');g.strokeStyle='#3d4a36';g.lineWidth=2;g.strokeRect(x,y,w,h);
 polygon([[x+w-4,y+25],[W,y+38],[x+w-4,y+52]],'#fff3d2');
 T('SGT (OFF SCREEN)',x+13,y+19,'#63704e',12,'left');
 lines.forEach((text,i)=>T(text,x+13,y+40+i*21,'#303a2a',17,'left'));
}

const rangeSpots=[[260,255],[710,225],[485,202],[335,185],[625,305],[200,315],[780,285],[490,275],[650,185],[345,300],[825,215],[185,210],[535,240],[360,225],[680,245]];
function rangeClassification(h){return h===0?'Certifiably Stupid. Collect your rubber stamp, desk jockey.':h===15?'Expert Rifle User':h>=12?'Next to Expert Rifle User':h>=9?'Subpar Rifle User':'Ultimate Tard'}
function rangeTarget(){let s=rangeSpots[Math.min(rounds,ROUND_LIMIT-1)];return {x:s[0]+Math.sin(clock*1.7+rounds)*20,y:s[1],r:42}}

let level=1,tasks=reports,pepper=0,transitionTimer=null,particles=[],stamps=0,stampAnim=0,stampMarked=false,stampPoint={x:0,y:0},stampAim=null,stampChoice=null;
const forms=[
{title:'New Boots',head:['NEW BOOTS'],details:['Quantity: one unnecessarily shiny pair.','Size: absolute unit.','Purpose: walking from desk to parking.','Condition of old boots: too much work.']},
{title:"New Uniforms (Men's small)",head:['NEW UNIFORMS',"(MEN'S SMALL)"],details:['Quantity: three extra snug uniforms.','Fit preference: optimistic.','Hair clearance: not guaranteed.','Tailoring budget: classified (fictional).']},
{title:'Safety Scissors and Circle of Paper',head:['SAFETY SCISSORS AND','CIRCLE OF PAPER'],details:['One pair of round-tip safety scissors.','One pre-cut circle. No corners allowed.','Justification: important art project.','Special benefit: +25 LT MORALE!'],boost:25},
{title:'Automated GPS System with Built-in Compass',head:['AUTOMATED GPS SYSTEM','WITH BUILT-IN COMPASS'],details:['GPS: announces which way is north.','Compass: also announces north.','Primary destination: DSGNTD PRKNG.','Redundancy: approved twice.']},
{title:'New Approval Stamps',head:['NEW APPROVAL STAMPS'],details:['Request: a stamp for every new stamp.','Ink color: aggressively red.','Reason: existing stamp has stamped too','many requests for approval stamps.']},
{title:'Denial of Leave Request',head:['DENIAL OF LEAVE REQUEST'],details:['Requested leave: someone else’s.','Reason for denial: insufficient forms.','Alternative: more paperwork!','Decision: enjoy your day at the office.'],denial:true,penalty:25},
{title:'Horsemeat Enchiladas',head:['HORSEMEAT ENCHILADAS'],details:['Chow hall special: equestrian edition.','Seasoning: removed for consistency.','Chef recommendation: no questions.','Rating: surprisingly administrative.']},
{title:'Hair-dye',head:['HAIR-DYE REQUISITION'],details:['Color: aggressive traffic-cone orange.','Quantity: approximately 18 liters.','Purpose: restore operational hair.','Visibility: exceeds all expectations.']},
{title:'Extended PT time for E9 and below; mandatory Lt coffee break',head:['EXTENDED PT FOR E9 & BELOW','MANDATORY LT COFFEE BREAK'],details:['E9 and below: extra PT for morale.','Lt duty: mandatory coffee break.','Coffee duration: until morale improves.','Fairness review: pending indefinitely.']},
{title:"Midday nap time for Lt's",head:["MIDDAY NAP TIME FOR LT'S"],details:['Time: directly after coffee break.','Equipment: tactical pillow.','Duty status: horizontal leadership.','Do not disturb: important nap in progress.']}

];
forms.push({title:"All forms are certified",head:["ALL FORMS ARE CERTIFIED"],details:["I certify that every form has a stamp.","All paperwork is officially paperworked.","Certification method: signature.","Sign below: Lt. Jackass"],signature:true});
const FORM_COUNT=forms.length;
const sergeantLines=[
"Oh god, please no....",
"Sorry, I have somewhere to be!",
"Look over there, someone enjoying life!",
"Sorry sir, the colonel has me sweeping the parking lot!",
"Jesus, look at this mongoloid fuck... I mean sorry sir, need to go!",
"Can't imagine why retention is low."
];
const chowDialogue=[
"Awesome. Let's lower this morale.",
"Can't wait to eat bland food.",
"Nothing says safe like bland food.",
"Salt is spicy.",
"Tell me your parents didn't love you enough.",
"Can't imagine why retention is low."
];
function sergeantDialogue(e){let lines=level===2?chowDialogue:sergeantLines;return {line:lines[e.phase%lines.length],italic:level===2&&e.phase%lines.length===0}}
const stampBoxes=[{x:389,y:410,choice:'approve'},{x:571,y:410,choice:'disapprove'}];
const signatureBox={x:480,y:412};
const decisionEffects=[
 [{morale:5,text:'New boots approved. Desk-to-parking patrol enhanced.'},{morale:-3,text:'Old boots remain in service.'}],
 [{chaos:3,text:'Men’s small uniforms approved. Optimistic sizing confirmed.'},{morale:3,text:'Uniform sizing crisis narrowly avoided.'}],
 [{morale:25,text:'Safety scissors and paper circle approved!'},{morale:-10,text:'Art project cancelled. LT morale damaged.'}],
 [{chaos:3,text:'GPS with redundant compass approved. North confirmed twice.'},{morale:4,text:'Redundant navigation system disapproved.'}],
 [{chaos:3,text:'New approval stamps approved using the old approval stamp.'},{morale:-5,text:'Stamp shortage escalated to the stamp committee.'}],
 [{morale:-25,chaos:2,text:'Leave request DENIED.'},{morale:10,text:'Denial disapproved. Leave request returned for review.'}],
 [{chaos:4,text:'Horsemeat enchiladas approved. Chow hall morale pending.'},{morale:5,text:'Equestrian menu cancelled.'}],
 [{morale:10,text:'Traffic-cone orange hair dye approved.'},{morale:-5,text:'Hair dye denied. Orange readiness reduced.'}],
 [{chaos:5,text:'Extended PT approved. Lt coffee break secured.'},{morale:5,text:'Extended PT disapproved. Coffee break postponed.'}],
 [{morale:10,text:'Midday nap approved. Horizontal leadership authorized.'},{morale:-15,text:'Lt nap time disapproved.'}]
];
function hitStampBox(point,box,half=76,vertical=37){return point&&Math.abs(point.x-box.x)<=half&&Math.abs(point.y-box.y)<=vertical}
function syncStampControls(){const f=forms[stamps];const card=$('mobileForm');card.hidden=level!==3||!f;if(level===3&&f){card.innerHTML='<strong>FORM '+(stamps+1)+' / '+FORM_COUNT+' · '+f.title+'</strong><ul>'+f.details.map(d=>'<li>'+d+'</li>').join('')+'</ul>';}const choices=level===3&&stamps<FORM_COUNT-1;$('formDecisions').hidden=!choices;$('inspect').hidden=choices;$('approveForm').disabled=$('disapproveForm').disabled=stampAnim>0;$('inspect').disabled=level===3&&stampAnim>0;}


const SHIFT_SECONDS=10*60;
const meterRanks=['Basic Tard','Mid Tier Tard','Champion Tard','Top Tier Tard','Door Stop'];
function meterTier(value){return value>=100?4:Math.min(3,Math.max(0,Math.floor(value/25)))}
let p,items,enemies,keys=new Set(),mode='intro',remaining=SHIFT_SECONDS,score=0,brownies=0,morale=100,last=0,clock=0,hit=0,near=null,face=1;
const R=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}, L=(x1,y1,x2,y2,color,w=1)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}, T=(s,x,y,color='#e0e4cc',size=13,align='center')=>{g.fillStyle=color;g.font='bold '+size+'px monospace';g.textAlign=align;g.fillText(s,x,y)}, dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function reset(l=1){clearTimeout(transitionTimer);if(l===1){chaosBonus=0;levelStartBonus=0}else if(level===l){chaosBonus=levelStartBonus}else{levelStartBonus=chaosBonus}level=l;tasks=l===1?reports:l===2?chicken:[];p=l===1?{x:118,y:245}:{x:480,y:285};remaining=SHIFT_SECONDS;score=0;brownies=l===1?0:100;pepper=l>=3?100:0;rounds=0;rangeHits=0;wildlife=[];wildlifePenalty=0;wildlifeWarning=0;wildlifeWarningKind=null;wildlifeSpawned.clear();rangeAim={x:480,y:270};rangeFlash=0;rangeLast=null;stamps=l===4?FORM_COUNT:0;stampAnim=0;stampMarked=false;stampAim=null;stampChoice=null;morale=l===3?75:100;hit=0;clock=0;keys.clear();particles=[];mishaps.clear();chomp=null;eaten=0;pig=null;tasks.forEach(t=>{t.done=false;t.boiled=false;t.flakes=5;t.boiling=0});items=l===1?[{x:285,y:193},{x:340,y:390},{x:665,y:280},{x:874,y:300},{x:94,y:490}]:[{x:480,y:92},{x:480,y:462},{x:103,y:280},{x:863,y:280}];enemies=l===1?[{x:265,y:285,phase:0},{x:665,y:175,phase:1},{x:660,y:465,phase:2},{x:195,y:90,phase:3},{x:887,y:355,phase:4},{x:325,y:462,phase:5}]:[{x:400,y:210,phase:0},{x:560,y:355,phase:1},{x:163,y:247,phase:2},{x:790,y:235,phase:3},{x:790,y:470,phase:4},{x:420,y:425,phase:5}];near=null;$('levelTitle').textContent=l===1?'LT. TROOMBA / CE DUTY':l===2?'LT. TROOMBA / CHOW HALL':l===3?'LT. TROOMBA / ADMIN OFFICE':'LT. TROOMBA / MIL-SIM RANGE';$('progressLabel').textContent=l===1?'TARD MAXING':l===2?'PEPPER REMOVED':l===3?'FORMS PROCESSED':'RANGE PROGRESS';$('timeLabel').textContent=l===4?'ROUNDS LEFT':'SHIFT TIMER';$('barLabel').textContent=l===4?'SCORE RATE':'MORALE';$('stationLegend').textContent=l===1?'◆ Tard Maxing report':l===2?'🍗 Chicken station':l===3?'▣ Approve or disapprove':'◎ Mil-sim targets';$('collectLabel').textContent=l===4?'QUAL. SCORE':l===3?'DOCUMENTS':'LOBSTERS';$('collectLegend').textContent=l===4?'15 rounds total':l===3?FORM_COUNT+' forms to process':'🦞 Morale boost';$('enemyLegend').textContent=l===4?'Wildlife: −1 score / +5 bonus':l===3?'Red ink approved':'⌃ Catch and chomp sergeants (E)';$('keyLegend').textContent=l===4?'Click / tap target · WASD to aim · E / Space':l===3?'Click / tap a box · 1 / 2 to stamp':'WASD / ↑ ↓ ← → · E / Space';$('inspect').textContent=l===1?'INSPECT':l===2?'COOK / SCRAPE':l===3?'STAMP FORM':'FIRE';document.body.classList.toggle('stamp-mode',l>=3);syncStampControls();hud()}
function hud(){let progress=level===1?brownies:level===2?pepper:level===3?stamps/FORM_COUNT*100:rounds/ROUND_LIMIT*100;let base=((level-1)*100+progress)/4;let boosted=base+(100-base)*(1-Math.exp(-chaosBonus/100));let cumulative=base>=100?100:Math.min(99.9,Math.round(boosted*10)/10);$('chaosValue').textContent='· +'+chaosBonus+' bonus';$('campaignValue').textContent=cumulative+'%';const tier=meterTier(cumulative),rank=$('campaignRank');if(rank.textContent!==meterRanks[tier]){rank.textContent=meterRanks[tier];rank.dataset.tier=String(tier)}$('campaignFill').style.width=cumulative+'%';$('campaignTrack').setAttribute('aria-valuenow',cumulative);$('done').textContent=(Math.round(progress*10)/10)+'%';$('time').textContent=level===4?String(ROUND_LIMIT-rounds).padStart(2,'0'):String(Math.floor(Math.ceil(remaining)/60)).padStart(2,'0')+':'+String(Math.ceil(remaining)%60).padStart(2,'0');$('lob').textContent=level===4?rangeScore()+'/'+ROUND_LIMIT:level===3?stamps+'/'+FORM_COUNT:score;let bar=level===4?(rounds?rangeScore()/rounds*100:0):morale;$('morale').textContent=Math.round(bar)+'%';$('bar').style.width=bar+'%';$('bar').style.background=level!==4&&morale<35?'#fb8068':'#a8df93';$('objective').textContent=level===4?(rounds===ROUND_LIMIT?'Range complete':"Round "+(rounds+1)+" / "+ROUND_LIMIT+" · aim at the highlighted mil-sim target"):level===3?(stamps===FORM_COUNT?'All paperwork certified':'Form '+(stamps+1)+' of '+FORM_COUNT+' · '+forms[stamps].title):progress===100?(level===1?'Tard Maxing complete':'All pepper removed'):(level===1?'Reports remaining: ':'Chicken trays remaining: ')+tasks.filter(t=>!t.done).map(t=>t.label).join(' · ')}
function msg(s,italic=false){const el=$('message');if(el.textContent!==s){el.textContent=s;el.scrollTop=0}el.style.fontStyle=italic?'italic':'normal'}
function road(x,y,w,h){R(x-3,y-3,w+6,h+6,'#96a18b');R(x,y,w,h,'#555f5d');R(x,y,w,3,'#7d8780')}
function tree(x,y){R(x-3,y,6,18,'#5c493b');R(x-14,y-12,28,23,'#284e37');R(x-9,y-18,18,30,'#386342');R(x-5,y-16,10,18,'#52794a')}
function building(x,y,w,h,label){R(x+6,y+7,w,h,'#284637');R(x,y,w,h,'#a3a58e');R(x,y,w,13,'#79816f');R(x+5,y+16,w-10,h-20,'#6e817b');for(let i=12;i<w-10;i+=25)R(x+i,y+27,15,13,'#334b45');R(x+w/2-10,y+h-21,20,21,'#263d36');T(label,x+w/2,y+9,'#e7ead9',10)}
function scene(){R(0,0,W,H,'#52764d');for(let y=0;y<H;y+=22)for(let x=0;x<W;x+=22){let n=(x*13+y*17)%19;if(n<5)R(x+4,y+5,3,2,'#6a895a');if(n===7)R(x+12,y+14,4,2,'#456743')}
R(417,0,138,H,'#395f6b');R(425,0,122,H,'#477b8a');for(let i=0;i<30;i++){let y=(i*31+clock*12)%H;R(433+(i*23)%98,y,13,2,'#6394a0')}
road(0,223,960,67);road(99,0,79,550);road(740,0,80,550);road(176,370,241,62);road(555,370,405,62);
for(let x=12;x<W;x+=42){if(x<414||x>555)R(x,255,23,3,'#d6cf99')}
for(let y=0;y<H;y+=44){if(y<218||y>291){R(137,y,3,22,'#d6cf99');R(778,y,3,22,'#d6cf99')}}
R(411,219,150,75,'#c8bb98');R(416,227,140,60,'#7d7f71');for(let i=419;i<558;i+=18){R(i,219,5,75,'#b0ac92');R(i,217,5,7,'#eae0bc');R(i,288,5,7,'#eae0bc')}L(411,216,561,216,'#ede3c3',4);L(411,296,561,296,'#ede3c3',4);
R(580,25,365,115,'#424c4d');R(580,27,365,3,'#acbdb1');R(580,136,365,3,'#acbdb1');for(let x=600;x<935;x+=50)R(x,81,26,3,'#f3f0d6');for(let i=0;i<5;i++){R(590,45+i*16,23,4,'#e4e4d4');R(914,45+i*16,23,4,'#e4e4d4')}T('09',639,75,'#dce0d5',22);T('27',884,75,'#dce0d5',22);
building(205,38,165,67,'CE UNIT');parking();drawStairs();building(595,438,125,80,'HVAC / BOILER');building(828,425,109,92,'UTILITIES');building(18,138,69,66,'HQ');
R(44,347,48,96,'#727d68');for(let y=354;y<430;y+=10)R(48,y,40,4,'#303d37');R(41,345,54,3,'#b7b5a2');
for(let [x,y] of [[33,40],[73,68],[185,165],[220,196],[340,160],[391,46],[388,495],[35,490],[230,482],[285,508],[580,190],[612,214],[901,194],[927,320],[608,326],[355,325],[576,52]])tree(x,y);
T('CIVIL ENGINEERING AREA',267,20,'#d0ddbd',12);T('STORMWATER',74,458,'#d0ddbd',10);T('EAST FLIGHTLINE',760,18,'#d0ddbd',12);T('RIVER',487,25,'#d0ddbd',11);
}
function drawStairs(){let x=374,y=55;R(x,y,30,58,'#3d5046');R(x+4,y+4,22,50,'#8e9a8c');for(let i=0;i<7;i++){R(x+4,y+6+i*7,22,3,'#b4b8a6');R(x+6+(i*7%15),y+9+i*7,5,2,'#a66d40')}for(let rail of [x+2,x+26])L(rail,y-1,rail,y+58,'#d5d6c0',2);T('2F',x+15,y-5,'#e6e6c7',10)}
function drawStar(a){let y=a.y+Math.sin(clock*3+a.x)*3,pts=[];for(let i=0;i<10;i++){let r=i%2?7:16,angle=-Math.PI/2+i*Math.PI/5;pts.push([a.x+Math.cos(angle)*r,y+Math.sin(angle)*r])}polygon(pts,'#ffdc56');g.strokeStyle='#bd7f22';g.lineWidth=2;g.stroke();T('SPECIAL INSTRUCTIONS',a.x,y+28,'#ffdc56',10)}
function drawCollectible(a){if(a.kind==='star')drawStar(a);else lobster(a)}
function stepPig(dt){if(!pig)return;let angle=clock*.7;let vx=Math.cos(angle)*23,vy=Math.sin(angle)*19;pig.x=Math.max(195,Math.min(393,pig.x+vx*dt));pig.y=Math.max(160,Math.min(210,pig.y+vy*dt));pig.dir=vx<0?-1:1}
function drawPig(){if(!pig)return;let x=pig.x,y=pig.y;ellipse(x,y+11,23,6,'#23352b66');g.save();g.translate(x,y);g.scale(pig.dir||1,1);ellipse(-3,0,19,13,'#e49b9e');ellipse(13,-3,12,11,'#f1b3b2');polygon([[8,-10],[7,-21],[17,-12]],'#dd8790');polygon([[15,-10],[22,-19],[22,-8]],'#e799a1');R(-13,6,5,9,'#e3939b');R(2,6,5,9,'#e3939b');ellipse(22,1,8,6,'#ed929b');R(20,-1,2,3,'#8a4f54');R(25,-1,2,3,'#8a4f54');R(14,-7,3,3,'#2c2826');g.strokeStyle='#c32d4a';g.lineWidth=3;g.beginPath();g.moveTo(18,5);g.quadraticCurveTo(22,10,29,5);g.stroke();g.strokeStyle='#e49b9e';g.lineWidth=2;g.beginPath();g.moveTo(-20,-3);g.quadraticCurveTo(-29,-12,-29,-3);g.quadraticCurveTo(-28,4,-23,-1);g.stroke();g.restore();T('LIPSTICK PIG',x,y-24,'#ffd5d7',10)}
function parking(){R(210,112,165,69,'#9aa18e');R(213,115,159,63,'#485a55');for(let x of [221,294,364])L(x,121,x,171,'#e4dfb7',2);L(221,121,364,121,'#e4dfb7',2);R(225,126,65,40,'#384d48');R(298,126,62,40,'#52645b');R(219,112,146,19,'#293d33');T('DSGNTD PRKNG',292,125,'#fff2b8',12);R(244,145,25,21,'#b1a784');R(246,148,21,7,'#3b504b');R(244,143,4,4,'#d3d5b6');R(265,143,4,4,'#d3d5b6');R(302,136,54,30,'#5c6c5e');L(307,158,350,140,'#ebdfae',2);L(307,140,350,158,'#ebdfae',2)}
const mishapMessages={'0-1':'Bridge painted a glorious pink.','0-2':'The lobster has certified the bridge.','1-0':'The runway is now decorative gravel.','1-2':'Great tire marks. Terrible airfield inspection.','2-0':'Unscheduled pool party: drainage edition.','2-1':'The drain has been deferred to next fiscal year.','3-1':'Cartoon pump malfunction: bolts everywhere.','3-2':'A lobster is now acting as plant supervisor.'};
function badAction(t,i){let key=reports.indexOf(t)+'-'+i;if(t.stairs){if(i===0){if(!mishaps.has(key))items.push({x:348,y:208,kind:'star'});mishaps.add(key);return 'Special instructions: a gold star has appeared.'}if(i===1){mishaps.add(key);return 'GS-13s and GS-14s have been thoroughly mentored.'}}mishaps.add(key);return mishapMessages[key]||'The inspection went spectacularly wrong.'}
function mishapTag(text,x,y){let w=text.length*7.2+14;R(x-w/2,y-12,w,18,'#332c25');T(text,x,y,'#ffcf78',11)}
function drawMishaps(){if(mishaps.has('0-1')){R(412,219,149,75,'#e190a7');R(415,228,143,59,'#cc568b');for(let x=421;x<558;x+=18){R(x,219,5,75,'#f1b5cb');R(x,217,5,7,'#f9cfdd');R(x,288,5,7,'#f9cfdd')}L(411,216,561,216,'#ffd0e2',4);L(411,296,561,296,'#ffd0e2',4);mishapTag('FRESH PAINT',486,309);R(554,302,18,15,'#b2a7a2');R(557,302,12,9,'#e178a7')}
if(mishaps.has('0-2')){g.font='38px sans-serif';g.textAlign='center';g.fillText('🦞',528,267);mishapTag('LOBSTER APPROVED',486,196)}
if(mishaps.has('1-0')){R(580,25,365,115,'#aa977b');for(let n=0;n<420;n++){let x=585+(n*37%353),y=29+(n*67%105);R(x,y,2+n%5,2+n%3,['#d2c3a6','#837c6f','#a8a299','#e1d1ad','#6c6b63'][n%5])};T('GRAVEL RUNWAY',761,73,'#fff4d4',18);mishapTag('DECORATIVE GRAVEL',763,155)}
if(mishaps.has('1-2')){for(let k=0;k<2;k++){g.strokeStyle='#3c3733';g.lineWidth=5;g.beginPath();g.moveTo(604,48+k*17);g.bezierCurveTo(715,25+k*17,763,117+k*17,925,95+k*16);g.stroke()}R(900,119,24,11,'#b9ac83');R(900,116,6,6,'#353b35');R(917,116,6,6,'#353b35');mishapTag('TIRE MARKS',884,169)}
if(mishaps.has('2-0')||mishaps.has('2-1')){let pool=mishaps.has('2-0');g.fillStyle='#418eaa';g.beginPath();g.ellipse(92,405,pool?66:50,pool?56:40,0,0,Math.PI*2);g.fill();g.strokeStyle='#80c7d5';g.lineWidth=3;g.stroke();for(let i=0;i<7;i++)L(57+i*10,380+i%3*17+Math.sin(clock*2+i)*2,75+i*10,380+i%3*17+Math.sin(clock*2+i)*2,'#a0dcdf',2);if(pool){ellipse(78,416,17,10,'#edbf57',.2);ellipse(78,416,8,4,'#418eaa');mishapTag('UNOFFICIAL POOL',91,465)}if(mishaps.has('2-1')){R(30,320,96,33,'#d4be8a');T('NEXT FY',78,340,'#59462f',12);mishapTag('DEFERRED',78,366)}}
if(mishaps.has('3-1')){for(let i=0;i<8;i++){let y=424-((clock*29+i*9)%53),x=839+Math.sin(i+clock)*18;ellipse(x,y,8+i%4,5+i%4,'#d2d4cc66')};for(let j=0;j<5;j++){let x=842+j*12,y=435+(j%2)*7;R(x,y,8,4,'#d4c9a1');R(x+2,y-3,4,10,'#acac99')};mishapTag('PUMP MELTDOWN',863,395)}
if(mishaps.has('3-2')){g.font='41px sans-serif';g.textAlign='center';g.fillText('🦞',886,455);mishapTag('LOBSTER SUPERVISOR',881,474)}
}
function chowhall(){R(0,0,W,H,'#a8afa0');for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){R(x,y,31,31,(x/32+y/32)%2?'#c4c9b6':'#a9b4a4')};R(0,0,W,42,'#43504b');R(0,H-36,W,36,'#43504b');R(0,0,22,H,'#43504b');R(W-22,0,22,H,'#43504b');R(27,48,W-54,8,'#e8e9d7');T('DINING FACILITY  /  FLAVOR ABATEMENT',W/2,27,'#f2f3de',19);T('NO PEPPER SHALL REMAIN',W/2,528,'#f2f3de',15);
for(let x of [230,730])for(let y of [146,414]){R(x-100,y-61,200,125,'#596862');R(x-95,y-56,190,112,'#8f9b93');R(x-91,y-52,182,8,'#d6d9cc');R(x-77,y+45,154,5,'#5c7065');for(let k=0;k<2;k++){R(x-92+k*170,y-40,8,78,'#374e45')}R(x-34,y-25,68,49,'#52615a');R(x-30,y-21,60,41,'#a9b7b0')}
for(let y of [100,430]){R(38,y-35,74,70,'#6e7975');R(43,y-30,64,60,'#b6c1bc');for(let x of [57,88]){g.fillStyle='#2e3c36';g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill();g.strokeStyle='#d8ded7';g.lineWidth=2;g.stroke()}}
for(let y of [100,430]){R(850,y-35,74,70,'#526860');R(856,y-29,62,58,'#9ab1ae');R(878,y-17,18,29,'#465c59');L(887,y-17,887,y-31,'#e1e6db',3)}
R(413,235,134,96,'#65776a');R(419,241,122,84,'#929f8a');T('CHOW HALL',480,260,'#34483f',13);T('LT. ONLY',480,318,'#34483f',13);}
function chickenStation(t){let x=t.x,y=t.y,col=t.done?'#4d8c4d':'#ffd66d';g.fillStyle='#e9e9db';g.beginPath();g.ellipse(x,y,38,28,0,0,Math.PI*2);g.fill();g.strokeStyle='#74847c';g.lineWidth=3;g.stroke();let color=t.boiled?'#efdfb9':'#ddad94';g.fillStyle=color;g.beginPath();g.ellipse(x-2,y+1,23,16,-.25,0,Math.PI*2);g.fill();g.strokeStyle='#ab927a';g.lineWidth=2;g.stroke();L(x+15,y+8,x+25,y+17,'#f4eddc',6);for(let i=0;i<t.flakes;i++){let dx=[-9,8,-2,10,-13][i],dy=[-8,-9,2,8,7][i];R(x+dx,y+dy,4,4,'#382c24');R(x+dx+2,y+dy-2,2,2,'#72543e')};if(t.boiling>0){for(let i=0;i<3;i++){let a=clock*6+i;L(x-16+i*16,y-12-Math.sin(a)*4,x-10+i*16,y-32-Math.cos(a)*5,'#f7f8ed',3)}}if(t.done)T('✓',x,y-3,'#2c823b',27);R(x-54,y-50,108,20,'#263930');T(t.label,x,y-36,'#ffffec',13);let label=t.done?'PEPPER FREE':t.boiling?'BOILING…':!t.boiled?'BOIL CHICKEN':t.flakes+' PEPPER LEFT';R(x-61,y+31,122,18,'#263930');T(label,x,y+44,t.done?'#b5eda5':col,11);if(!t.done){g.strokeStyle='#ffdc73';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.arc(x,y,44,0,Math.PI*2);g.stroke();g.setLineDash([])}}
function removePepper(t){if(t.boiling>0){msg('Cartoon chicken boil in progress.');return}if(!t.boiled){t.boiling=1.1;msg('Boiling the chicken (cartoon cooking time)…');return}if(t.flakes>0){t.flakes--;pepper=Math.min(100,pepper+5);for(let i=0;i<9;i++)particles.push({x:t.x,y:t.y,vx:(Math.random()-.5)*120,vy:-25-Math.random()*80,ttl:.6});msg(t.flakes?'Pepper scraped away. +5%':'Chicken inspected: offensively bland.');if(t.flakes===0)t.done=true;hud();if(pepper===100)finish(true)}}
function station(t){let col=t.done?'#b2e69e':'#ffd66d';g.fillStyle=col+'30';g.beginPath();g.arc(t.x,t.y,35,0,Math.PI*2);g.fill();g.strokeStyle=col;g.lineWidth=2;g.setLineDash([5,5]);g.beginPath();g.arc(t.x,t.y,34,0,Math.PI*2);g.stroke();g.setLineDash([]);R(t.x-12,t.y-17,24,27,'#142b22');T(t.done?'✓':'◆',t.x,t.y+3,col,21);R(t.x-t.label.length*4-8,t.y-48,t.label.length*8+16,18,'#1d3026');T(t.label,t.x,t.y-35,col,13)}
function lobster(a){let y=a.y+Math.sin(clock*4+a.x)*3;g.font='26px sans-serif';g.textAlign='center';g.fillText('🦞',a.x,y+8)}
function patrol(e){let x=e.x,y=e.y,b=Math.sin(clock*(e.flee?19:5)+e.phase)*3;g.fillStyle='#24332a80';g.beginPath();g.ellipse(x,y+15,15,5,0,0,Math.PI*2);g.fill();R(x-10,y+6,8,12+b,'#303c32');R(x+2,y+6,8,12-b,'#303c32');R(x-12,y+15+b,10,4,'#161e1b');R(x+2,y+15-b,10,4,'#161e1b');R(x-13,y-8,26,19,'#68775a');R(x-11,y-6,8,5,'#43533c');R(x+4,y+1,7,6,'#43533c');R(x-16,y-6,5,13,'#8a926d');R(x+11,y-6,5,13,'#8a926d');R(x-9,y-22,18,15,'#c08e69');R(x-13,y-25,26,7,'#53694e');R(x-7,y-17,3,3,'#252c24');R(x+4,y-17,3,3,'#252c24');L(x-4,y-11,x+4,y-11,'#604331',2);for(let i=0;i<3;i++){L(x-12,y-2+i*3,x-9,y+i*3,'#e2cb87',1);L(x-9,y+i*3,x-6,y-2+i*3,'#e2cb87',1)}T(e.flee?'! SGT':'SGT',x,y-33,e.flee?'#ffd166':'#e2e7d4',11)}
function moveSergeant(e,dt){let vx=e.x-p.x,vy=e.y-p.y,d=Math.hypot(vx,vy);let wasFlee=e.flee;e.flee=d<210;if(e.flee&&(!wasFlee||e.speechUntil===undefined)&&clock-(e.lastSpeech??-99)>3){e.speechUntil=clock+4.5;e.lastSpeech=clock;if(!e.speechBonus){e.speechBonus=true;addChaos(1)}}let angle=e.flee?Math.atan2(vy,vx):clock*.55+e.phase*2, speed=e.flee?132:25;if(d<1)angle=e.phase*2;let valid=(x,y)=>x>24&&x<W-24&&y>36&&y<H-27&&(level===2||!(x>413&&x<558)||y>232&&y<279);let candidates=[0,Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2,Math.PI*.75,-Math.PI*.75,Math.PI];for(let offset of candidates){let nx=e.x+Math.cos(angle+offset)*speed*dt,ny=e.y+Math.sin(angle+offset)*speed*dt;if(valid(nx,ny)){e.x=nx;e.y=ny;break}}if(dist(e,p)<30&&hit===0){hit=1.6;e.speechUntil=clock+4.5;e.lastSpeech=clock;let q=sergeantDialogue(e);msg('Sergeant: “'+q.line+'”',q.italic)}}
function character(){let x=p.x,y=p.y,b=keys.size?Math.sin(clock*15)*2:0;g.fillStyle='#27352b88';g.beginPath();g.ellipse(x,y+20,24,7,0,0,7);g.fill();g.save();g.translate(x,y);if(face<0)g.scale(-1,1);R(-24,-5,48,27,'#394b39');R(-20,14,17,13,'#25302a');R(3,14,17,13,'#25302a');R(-23,22+b,20,7,'#171e1b');R(3,22-b,20,7,'#171e1b');R(-30,-3,11,22,'#65765c');R(19,-3,11,22,'#65765c');R(-19,0,38,22,'#5c7054');R(-17,2,34,3,'#84927a');R(-16,8,13,6,'#384a39');R(3,8,13,6,'#384a39');R(-19,0,8,2,'#e2e7d9');R(11,0,8,2,'#e2e7d9');R(-30,13,10,8,'#c78d61');R(20,13,10,8,'#c78d61');R(-19,-34,38,31,'#ce9765');R(-22,-24,44,11,'#ce9765');R(-17,-12,34,12,'#b87850');let hair=[[-27,-37],[-32,-55],[-13,-46],[-11,-66],[1,-51],[10,-69],[17,-51],[30,-61],[27,-38],[23,-30],[-24,-30]];g.beginPath();hair.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle='#ea671f';g.fill();for(let i=0;i<5;i++)L(-17+i*8,-35,-22+i*11,-52-(i%2)*7,'#ffa244',3);
R(-15,-22,12,10,'#fff5da');R(3,-22,12,10,'#fff5da');R(-6,-20,5,7,'#20261f');R(8,-20,5,7,'#20261f');L(-18,-26,-3,-20,'#3b2921',5);L(3,-20,17,-26,'#3b2921',5);L(-8,-6,9,-8,'#542d25',3);g.fillStyle='#f8e4b3';for(let sx of [-1,1]){g.beginPath();g.moveTo(sx*12,-5);g.lineTo(sx*17,-14);g.lineTo(sx*19,-4);g.fill()}g.restore();T('LT. TROOMBA',x,y+44,'#fff0c4',10)}
function polygon(points,color){g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function ellipse(x,y,rx,ry,color,angle=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);g.fill()}
function desk(){let wall=g.createLinearGradient(0,0,0,135);wall.addColorStop(0,'#263833');wall.addColorStop(1,'#536158');R(0,0,W,155,wall);for(let x=0;x<W;x+=84)L(x,0,x,145,'#34463e',2);R(0,116,W,12,'#536a56');R(0,128,W,9,'#0d2118');let wood=g.createLinearGradient(0,120,0,550);wood.addColorStop(0,'#615b4b');wood.addColorStop(.5,'#8b7555');wood.addColorStop(1,'#5d4b36');polygon([[0,130],[960,130],[960,550],[0,550]],wood);
for(let i=0;i<28;i++){let y=150+i*15;L(0,y,W,y+((i%5)-2)*7,i%3?'#9d866136':'#44352735',1)}
polygon([[190,154],[710,154],[814,540],[116,540]],'#364d40');polygon([[199,164],[701,164],[791,529],[137,529]],'#405547');L(199,164,701,164,'#687d67',3);g.save();g.translate(98,196);g.rotate(-.12);R(-8,-4,148,113,'#2f2c2390');for(let j=5;j>=0;j--){R(j*2,j*3,135,86,'#c0b8a0');R(j*2,j*3,135,2,'#e8e0c8')};T('INCOMING',67,42,'#414d3e',15);T(String(FORM_COUNT-stamps)+' FORMS',67,62,'#6d5845',12);g.restore();g.save();g.translate(785,190);g.rotate(.11);R(0,0,140,90,'#322f23aa');R(-5,-6,140,83,'#c2ad7e');R(3,2,124,66,'#ddcba1');T('PROCESSED',64,29,'#443e32',14);T(stamps+' / '+FORM_COUNT,64,50,'#4a6848',16);g.restore();
R(77,347,96,58,'#242b26');R(82,350,86,49,'#503331');R(87,355,76,39,'#743938');T('INK',125,380,'#c9a095',14);R(70,417,111,4,'#1d2721');R(158,414,17,10,'#9f985d');
T('MILITARY ADMINISTRATION OFFICE',W/2,41,'#d9e4d4',22);T('FORM APPROVAL DESK',W/2,66,'#a8b8a6',13);
}
function drawSpeech(e){if(!e.speechUntil||clock>e.speechUntil)return;let q=sergeantDialogue(e),line=q.line,words=line.split(' '),rows=[],row='';for(let word of words){if((row+' '+word).trim().length>29&&row){rows.push(row);row=word}else row=(row+' '+word).trim()}if(row)rows.push(row);let w=230,h=20+rows.length*16,x=Math.max(8,Math.min(W-w-8,e.x-w/2)),y=e.y-h-42;if(y<8)y=e.y+30;R(x+3,y+3,w,h,'#152b20a8');R(x,y,w,h,'#fff3d2');g.strokeStyle='#394b36';g.lineWidth=2;g.strokeRect(x,y,w,h);let pointX=Math.max(x+10,Math.min(x+w-10,e.x));if(y<e.y)polygon([[pointX-7,y+h],[pointX+7,y+h],[pointX,y+h+10]],'#fff3d2');else polygon([[pointX-7,y],[pointX+7,y],[pointX,y-10]],'#fff3d2');g.fillStyle='#303a2a';g.textAlign='center';g.font=(q.italic?'italic ':'')+'bold 12px monospace';rows.forEach((text,i)=>g.fillText(text,x+w/2,y+17+i*16))}
function crayonSignature(x,y){g.save();g.translate(x,y);g.rotate(-.075);g.textAlign='center';g.textBaseline='middle';g.font='bold italic 28px "Comic Sans MS","Segoe Print","Bradley Hand",cursive';for(let i=0;i<8;i++){g.fillStyle=i%3===0?'#d5573b66':'#be3f2b44';g.fillText('Lt Jackass',(i%3-1)*1.0,(i%5-2)*.65)}g.fillStyle='#c6432e';g.fillText('Lt Jackass',0,0);g.strokeStyle='#d3543588';g.lineWidth=1;g.strokeText('Lt Jackass',.6,.4);g.beginPath();g.moveTo(-77,16);g.quadraticCurveTo(-18,19,56,11);g.quadraticCurveTo(66,9,77,13);g.stroke();g.restore();}
function drawForm(){let idx=Math.min(stamps,FORM_COUNT-1),f=forms[idx],x=291,y=106,w=378,h=390;R(x+9,y+9,w,h,'#13251b80');R(x,y,w,h,'#e9e6d4');R(x+5,y+5,w-10,h-10,'#f4f0e1');R(x+14,y+13,w-28,41,'#536758');T('FICTIONAL UNIT PAPERWORK',480,y+29,'#e9efdf',13);T('FORM '+String(idx+1).padStart(2,'0')+' / '+FORM_COUNT,480,y+47,'#c8d8c6',12);f.head.forEach((line,i)=>T(line,480,y+(f.head.length===1?82:70+i*18),'#384d3e',16));L(x+20,y+101,x+w-20,y+101,'#7d8b7e',2);T('REQUISITION / JUSTIFICATION',x+23,y+122,'#788375',11,'left');for(let i=0;i<f.details.length;i++){let yy=y+148+i*19;T(f.details[i],x+23,yy,i===3&&f.boost?'#36763f':'#4d6455',12,'left')}if(f.boost){R(x+24,y+216,330,20,'#d8e6c8');T('MORALE IF APPROVED: +25',480,y+230,'#397544',11)}if(f.penalty){R(x+24,y+216,330,20,'#f1d1c8');T('MORALE IF APPROVED: -25',480,y+230,'#a33c35',11)}if(f.signature){
 const point=signatureBox;g.strokeStyle='#ad3937';g.lineWidth=3;g.setLineDash([6,5]);g.strokeRect(point.x-126,point.y-27,252,54);g.setLineDash([]);
 if(stampMarked||stamps>=FORM_COUNT)crayonSignature(point.x,point.y);else T('SIGN HERE',point.x,point.y+4,'#a34441',13);
 }else{
 for(const box of stampBoxes){const approved=box.choice==='approve',ink=approved?'#53704e':'#a34441';
 R(box.x-76,box.y-37,152,74,approved?'#e3eadb':'#f0e0d8');g.strokeStyle=ink;g.lineWidth=2;g.strokeRect(box.x-76,box.y-37,152,74);T(approved?'APPROVED':'DISAPPROVED',box.x,box.y-18,ink,13);
 if(stampMarked&&stampChoice===box.choice){g.save();g.translate(box.x,box.y+10);g.rotate(-.07);g.strokeStyle='#a23335';g.lineWidth=3;g.strokeRect(-66,-18,132,36);T('Lt Jackass',0,5,'#a23335',17);g.restore();}
 else if(stampAnim===0)T(approved?'1':'2',box.x,box.y+13,'#7a8070',12);
 }
 }T('Lt. Troomba | Not a real form',480,y+h-14,'#788375',10);}
function sleeveArm(){let resting={x:825,y:398},target=stampPoint,signing=!!forms[Math.min(stamps,FORM_COUNT-1)].signature,duration=signing?1.65:.77,amount=stampAnim>0?Math.max(0,Math.min(1,(duration-stampAnim)/.24,stampAnim/.24)):0;let x=resting.x+(target.x-resting.x)*amount,y=resting.y+(target.y-resting.y)*amount;let baseX=1010,baseY=600,angle=Math.atan2(baseY-y,baseX-x),length=Math.hypot(baseX-x,baseY-y);ellipse(x+24,y+30,85,28,'#14231855',.3);g.save();g.translate(x,y);g.rotate(angle);g.beginPath();g.moveTo(24,-38);g.quadraticCurveTo(95,-65,length+30,-92);g.lineTo(length+30,93);g.quadraticCurveTo(100,63,24,38);g.closePath();g.save();g.clip();let fabric=g.createLinearGradient(0,-90,0,90);fabric.addColorStop(0,'#9b9973');fabric.addColorStop(.48,'#747c58');fabric.addColorStop(1,'#3f4f39');R(14,-100,length+50,200,fabric);let colors=['#454e38','#5c6947','#b5a17a','#81724f','#303e32','#8b9062'];for(let i=0;i<88;i++){let xx=(i*83%Math.round(length+55))+15,yy=(i*47%175)-87,ww=20+(i*31%65),hh=10+(i*19%29);polygon([[xx,yy],[xx+ww*.38,yy-7],[xx+ww*.7,yy-2],[xx+ww,yy+hh*.5],[xx+ww*.68,yy+hh],[xx+ww*.2,yy+hh*.8],[xx-7,yy+hh*.35]],colors[i%colors.length])}L(40,-38,length+15,-66,'#c2b68b55',4);L(40,37,length+15,70,'#293b2c99',4);g.restore();R(20,-38,20,76,'#4a5941');L(37,-35,37,35,'#9a9e72',2);ellipse(0,0,34,25,'#b9835c');ellipse(-10,-6,28,22,'#d09c72');ellipse(-19,-11,14,12,'#d8aa81');ellipse(-21,6,12,17,'#b9805b');g.restore();if(signing){g.save();g.translate(x-2,y-5);g.rotate(-.4);R(-15,-7,65,14,'#e76343');R(-9,-7,37,14,'#ecaf6f');R(3,-7,4,14,'#cb5435');R(30,-7,4,14,'#cb5435');polygon([[-15,-7],[-28,0],[-15,7]],'#c3412d');g.restore();return}let press=stampAnim>0&&amount>.95?1:0;let sy=y-7+press*10;R(x-20,sy-29,40,25,'#242a24');ellipse(x,sy-31,20,12,'#454e44');R(x-10,sy-8,20,23,'#242a24');R(x-35,sy+11,70,19,'#582e2d');R(x-35,sy+10,70,5,'#c6a08a');R(x-35,sy+27,70,5,'#ad3a36');}
function drawPOV(){desk();drawForm();sleeveArm();if(stampAim&&mode==='play'&&!stampAnim){L(stampAim.x-8,stampAim.y,stampAim.x+8,stampAim.y,'#eeca69',2);L(stampAim.x,stampAim.y-8,stampAim.x,stampAim.y+8,'#eeca69',2)}}
function stampAction(point,choice){
 if(mode!=='play'||level!==3||stampAnim>0||stamps>=FORM_COUNT)return;
 const signing=!!forms[stamps].signature;
 let t=signing?signatureBox:stampBoxes.find(b=>choice?b.choice===choice:hitStampBox(point||stampAim,b));
 if(signing&&point&&!hitStampBox(point,signatureBox,126,27)||!signing&&point&&!t){morale=Math.max(0,morale-4);addChaos(1);msg('Missed the decision box. −4 morale, +1 bonus.');hud();if(morale<=0)finish(false);return;}
 if(!t){msg('Choose APPROVED or DISAPPROVED (1 / 2).');return;}
 stampChoice=signing?null:t.choice;stampPoint={...t};stampAnim=signing?1.65:.77;stampMarked=false;syncStampControls();msg(signing?'Signing final certification…':(stampChoice==='approve'?'Approving':'Disapproving')+' form…');
}
function stampStep(dt){
 if(stampAnim<=0)return;
 const f=forms[stamps];stampAnim=Math.max(0,stampAnim-dt);
 if(stampAnim<(f.signature?1.36:.53)&&!stampMarked){stampMarked=true;msg(f.signature?'All forms certified — Lt Jackass.':'Lt Jackass — '+(stampChoice==='approve'?'APPROVED':'DISAPPROVED')+'.');}
 if(stampAnim>0)return;
 if(!f.signature){
  const effect=decisionEffects[stamps][stampChoice==='approve'?0:1],before=morale;
  morale=Math.max(0,Math.min(100,morale+(effect.morale||0)));
  if(effect.chaos)addChaos(effect.chaos);
  const delta=morale-before,details=(delta?(' '+(delta>0?'+':'−')+Math.abs(delta)+' morale.'):effect.morale?' Morale unchanged (limit reached).':'')+(effect.chaos?' +'+effect.chaos+' bonus.':'');
  msg(effect.text+details);
 }
 stamps++;stampMarked=false;stampChoice=null;syncStampControls();
 if(forms[stamps]?.signature){$('inspect').textContent='SIGN FORM';$('stationLegend').textContent='✎ Sign final certification';$('enemyLegend').textContent='Final signature';$('keyLegend').textContent='Click / tap signature box · E / Space';}
 hud();if(morale<=0){finish(false);return;}if(stamps>=FORM_COUNT)finish(true);
}
function drawRange(){let sky=g.createLinearGradient(0,0,0,250);sky.addColorStop(0,'#263c48');sky.addColorStop(1,'#a8c3bc');R(0,0,W,H,sky);for(let i=0;i<9;i++)ellipse(40+i*120,45+(i%3)*15,45+(i%2)*25,12,'#dce3d35c');polygon([[0,165],[105,127],[181,151],[303,105],[420,150],[545,98],[674,147],[805,102],[960,158],[960,245],[0,245]],'#506957');polygon([[0,187],[120,154],[231,190],[355,138],[479,176],[610,143],[744,191],[880,137],[960,164],[960,270],[0,270]],'#3e5144');for(let i=0;i<17;i++){let x=i*59,y=168+(i*13%40);polygon([[x-15,y+24],[x,y-26],[x+15,y+24]],'#2f4738')};R(0,220,W,330,'#6d7751');polygon([[390,225],[570,225],[945,550],[15,550]],'#9c8c65');polygon([[0,239],[266,239],[76,550],[0,550]],'#526a49');polygon([[694,239],[960,239],[960,550],[884,550]],'#526a49');for(let i=0;i<14;i++){let y=245+i*22;L(0,y,960,y,'#43563a25',1)}for(let i=0;i<5;i++){let x=80+i*200;L(480+(x-480)*.25,223,x,550,'#d3bf8470',2)}R(0,0,W,31,'#172822');T('MIL-SIM TARGET RANGE',W/2,21,'#ffe5ac',18);
let target=rangeFlash>0&&rangeLast?rangeLast.target:rangeTarget(),x=target.x,y=target.y;R(x-4,y+73,8,100,'#65645b');R(x-63,y+167,126,7,'#565d43');R(x-53,y-77,106,152,'#635f4a');R(x-49,y-73,98,144,'#e2d5ac');R(x-46,y-70,92,138,'#c2b997');ellipse(x,y-27,39,39,'#4e5b4a');R(x-34,y+3,68,55,'#4e5b4a');ellipse(x,y-8,34,34,'#f2ca64');ellipse(x,y-8,24,24,'#26362a');ellipse(x,y-8,13,13,'#e2c261');ellipse(x,y-8,5,5,'#2e3c2e');T('MIL-SIM',x,y+67,'#374b38',10);drawWildlife();
if(rangeFlash>0&&rangeLast){let a=rangeLast.aim;ellipse(a.x,a.y,12,12,rangeLast.hit?'#a6f38c9e':'#ed785b9e');L(a.x-13,a.y,a.x+13,a.y,rangeLast.hit?'#c2ffb2':'#ffae99',2);L(a.x,a.y-13,a.x,a.y+13,rangeLast.hit?'#c2ffb2':'#ffae99',2);T(rangeLast.animal?'−1 SCORE / +5 BONUS':rangeLast.hit?'HIT!':'MISS',a.x,a.y-24,rangeLast.hit?'#deffbf':'#ffad93',18)}
let aim=rangeAim,dx=(aim.x-480)*.12,dy=(aim.y-260)*.07,px=480+dx,py=465+dy+(rangeFlash>0?9*Math.sin(rangeFlash*19):0);polygon([[0,550],[240,550],[px-18,py-8],[px-62,py-42],[184,485]],'#556448');polygon([[960,550],[728,550],[px+18,py-8],[px+62,py-42],[792,485]],'#647451');for(let i=0;i<20;i++){let x=i*47%230,yr=i*19%60;polygon([[x,550-yr],[x+30,538-yr],[x+64,543-yr],[x+45,550]],['#344839','#9a9974','#776b4e'][i%3]);let xx=960-x;polygon([[xx,550-yr],[xx-30,538-yr],[xx-64,543-yr],[xx-45,550]],['#344839','#9a9974','#776b4e'][i%3])}ellipse(px-48,py-16,25,19,'#c38d66',-.5);ellipse(px+48,py-16,25,19,'#c38d66',.5);polygon([[px-35,550],[px+35,550],[px+25,py-30],[px+7,py-70],[px-7,py-70],[px-25,py-30]],'#303b36');R(px-13,py-47,26,59,'#4e5853');R(px-7,py-81,14,40,'#222d29');R(px-4,py-90,8,17,'#49564e');if(rangeFlash>.22){let m=[];for(let i=0;i<12;i++){let r=i%2?7:23,a=i*Math.PI/6;m.push([px+Math.cos(a)*r,py-94+Math.sin(a)*r])}polygon(m,'#ffe479')}
g.strokeStyle='#fff2bb';g.lineWidth=2;g.beginPath();g.arc(aim.x,aim.y,15,0,Math.PI*2);g.stroke();L(aim.x-22,aim.y,aim.x-6,aim.y,'#f8f0bf',2);L(aim.x+6,aim.y,aim.x+22,aim.y,'#f8f0bf',2);L(aim.x,aim.y-22,aim.x,aim.y-6,'#f8f0bf',2);L(aim.x,aim.y+6,aim.x,aim.y+22,'#f8f0bf',2);R(aim.x-1,aim.y-1,3,3,'#fff3ce');drawWildlifeWarning();}
function rangeFire(aim=rangeAim){
 if(level!==4||mode!=='play'||rangeFlash>0||rounds>=ROUND_LIMIT)return;
 syncWildlife();let t=rangeTarget();
 rangeAim={x:Math.max(0,Math.min(W,aim.x)),y:Math.max(31,Math.min(H,aim.y))};
 let animal=animalHit(rangeAim),hit=!animal&&Math.hypot(rangeAim.x-t.x,rangeAim.y-(t.y-8))<=t.r;
 rounds++;if(animal){wildlifePenalty++;wildlifeWarning=4.5;wildlifeWarningKind=animal.kind;animal.down=true;animal.fall=0;animal.speed=0;addChaos(5);msg('SGT: '+wildlifeLines[animal.kind]+' −1 qualification point, +5 Tard Meter bonus.');}else if(hit){rangeHits++;msg('HIT! '+rangeScore()+' qualification points.')}else{addChaos(1);msg('MISS! '+rangeScore()+' qualification points. +1 bonus.')}
 rangeLast={aim:{...rangeAim},target:t,hit,animal:!!animal};rangeFlash=.34;hud();
}
function rangeStep(dt){moveWildlife(dt);if(rangeFlash>0)rangeFlash=Math.max(0,rangeFlash-dt);if(rounds===ROUND_LIMIT&&rangeFlash===0&&wildlifeWarning===0){finish(true);return}let x=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0),y=(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0);rangeAim.x=Math.max(0,Math.min(W,rangeAim.x+x*340*dt));rangeAim.y=Math.max(32,Math.min(H,rangeAim.y+y*340*dt))}
function catchable(){return enemies.filter(e=>dist(e,p)<44).sort((a,b)=>dist(a,p)-dist(b,p))[0]||null}
function startChomp(e){if(chomp||!e||level===3||mode!=='play')return;chomp={e:{...e},elapsed:0};enemies=enemies.filter(a=>a!==e);keys.clear();face=e.x<p.x?-1:1;msg('CHOMP! Sergeant snack incoming…')}
function chompStep(dt){if(!chomp)return;chomp.elapsed+=dt;if(chomp.elapsed>=.78){chomp=null;eaten++;addChaos(3);$('enemyLegend').textContent='⌃ Sergeants eaten: '+eaten;msg('Sergeant eaten! '+eaten+' cartoon snack'+(eaten===1?'':'s')+'. +3 bonus.')}}
function drawChomp(){if(!chomp)return;const t=Math.min(1,chomp.elapsed/.78),open=Math.sin(Math.PI*Math.min(1,t*1.25)),mx=p.x,my=p.y-9,scale=Math.max(.02,1-t*1.6);ellipse(mx,my,19,Math.max(1,open*18),'#29231d');if(open>.2){for(let i=0;i<4;i++){let x=mx-12+i*7;polygon([[x,my-open*12],[x+5,my-open*12],[x+2.5,my-open*6]],'#fff0c6')}let a=Math.min(1,t*1.65),sx=chomp.e.x+(mx-chomp.e.x)*a,sy=chomp.e.y+(my-chomp.e.y)*a;g.save();g.translate(sx,sy);g.scale(scale,scale);patrol({...chomp.e,x:0,y:0});g.restore()}T(t>.76?'GULP!':'CHOMP!',p.x,p.y-83,'#fff0a0',21);for(let i=0;i<5;i++){let a=i*Math.PI*2/5+t*1.3;let rad=23+t*48;T('✦',mx+Math.cos(a)*rad,my+Math.sin(a)*rad,'#ffe391',12)}}
function draw(){if(level===4){drawRange();return}if(level===3){drawPOV();return}if(level===1){scene();drawMishaps();tasks.forEach(station)}else{chowhall();tasks.forEach(chickenStation);particles.forEach(a=>R(a.x,a.y,4,4,'#473023'))}items.forEach(drawCollectible);if(level===1)drawPig();enemies.forEach(patrol);character();drawChomp();enemies.filter(e=>e.speechUntil>clock).sort((a,b)=>dist(b,p)-dist(a,p)).slice(-2).forEach(drawSpeech);if((near||catchable())&&mode==='play'&&!chomp){let text=near?(level===1?'E: REPORT':near.boiling?'BOILING…':near.boiled?'E: SCRAPE PEPPER':'E: BOIL CHICKEN'):'E: CHOMP';R(p.x-83,p.y-92,166,23,'#17251e');T(text,p.x,p.y-76,'#ffd66d',13)}}
const touchDevice=()=>typeof matchMedia==='function'&&matchMedia('(pointer: coarse), (max-width: 780px)').matches;
const levelNames=['CE Inspections','Unseasoning Food','Paperwork','Mil-Sim Range'];
const storageKey='troomba-completed-levels-v1';
let completed=new Set(),replay=false,advanceAt=0;
try{let saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))completed=new Set(saved.filter(n=>Number.isInteger(n)&&n>=1&&n<=4))}catch{}
function recordLevel(l){completed.add(l);try{localStorage.setItem(storageKey,JSON.stringify([...completed]))}catch{}}
function levelButtons(){return levelNames.map((name,i)=>'<button data-level="'+(i+1)+'" '+(completed.has(i+1)?'':'disabled')+'>LEVEL '+(i+1)+' · '+name+'<small>'+(completed.has(i+1)?'Replay mission':'Locked · complete in campaign')+'</small></button>').join('')}
function wireLevelButtons(container){container.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startReplay(Number(b.dataset.level)))}
function showMenu(){clearTimeout(transitionTimer);advanceAt=0;keys.clear();mode='menu';$('modal').hidden=true;$('intro').hidden=false;$('pause').disabled=true;$('menu').disabled=true;$('pause').textContent='Ⅱ Pause';$('levelTitle').textContent='LT. TROOMBA / MAIN MENU';const pending=levelNames.findIndex((_,i)=>!completed.has(i+1))+1;$('continueCampaign').hidden=pending<=1;$('continueCampaign').textContent='CONTINUE CAMPAIGN · LEVEL '+pending;$('continueCampaign').onclick=()=>{replay=false;chaosBonus=0;levelStartBonus=0;start(pending)};$('menuSummary').textContent=completed.size===4?'Campaign complete · All four levels unlocked':completed.size+' / 4 levels completed';$('levelSelect').innerHTML=levelButtons();wireLevelButtons($('levelSelect'));msg('Choose your next assignment.');$('objective').textContent='Main menu'}
function startCampaign(){replay=false;start(1)}
function advanceLevel(from){if(level!==from||from>=4||!['transition','end'].includes(mode))return;clearTimeout(transitionTimer);advanceAt=0;replay=false;start(from+1)}
function startReplay(l){if(!completed.has(l))return;replay=true;chaosBonus=0;levelStartBonus=0;start(l)}
function menuButton(){return '<button class="option" id="returnMenu">BACK TO MAIN MENU</button>'}
function wireMenu(){$('returnMenu').onclick=showMenu}
function finish(win){if(mode!=='play')return;keys.clear();clearTimeout(transitionTimer);$('modal').hidden=false;if(win)recordLevel(level);$('pause').disabled=true;if(win&&level<4&&!replay){mode='transition';let l=level,next=l+1;let victory=l===1?'Ass Kissing Maxed!':l===2?'Cultural Spread!':"I's crossed, T's dotted!",detail=l===1?'Tard Maxing: 100%. The brass is impressed.':l===2?'Every pepper flake removed. Flavor level: 0%.':'All eleven forms certified.',brief=l===1?'Next assignment: the chow hall. Boil the chicken and scrape away every last pepper flake.':l===2?'Next assignment: the admin office. Stamp ten absurd forms, then sign the final certification.':'Next assignment: qualify on the fictional mil-sim target range. You have fifteen rounds.';$('dialog').innerHTML='<div class="eyebrow">LEVEL '+l+' COMPLETE</div><h2>'+victory+'</h2><p>'+detail+'</p>'+(l===3?'<span class="crayon-signature">Lt Jackass</span>':'')+'<p>'+brief+'</p><button class="primary" id="next">CONTINUE TO LEVEL '+next+'</button><div class="controls-hint">Automatically continuing in a moment…</div>';$('next').onclick=()=>advanceLevel(l);msg(victory);advanceAt=performance.now()+3500;transitionTimer=setTimeout(()=>advanceLevel(l),3500);return}mode='end';if(win){let result=level===4?rangeClassification(rangeScore()):level===1?'Ass Kissing Maxed!':level===2?'Cultural Spread!':"I's crossed, T's dotted!";let campaignEnd=level===4&&completed.size===4&&!replay;$('dialog').innerHTML='<div class="eyebrow">'+(campaignEnd?'CAMPAIGN COMPLETE':'LEVEL COMPLETE')+'</div><h2>'+(campaignEnd?'GAME COMPLETE!':result)+'</h2>'+(campaignEnd?'<div class="end-title">ALL FOUR ASSIGNMENTS FINISHED</div><div class="final-qualification"><span class="actual-result">'+result+' · <s>'+rangeScore()+' / '+ROUND_LIMIT+'</s></span><strong class="passed-stamp">PASSED</strong></div><blockquote class="final-sergeant"><b>SGT</b> “'+finalSergeantLine+'”</blockquote>':'')+(level===4?'<p>Target hits: '+rangeHits+' / '+ROUND_LIMIT+' · Wildlife penalties: −'+wildlifePenalty+'<br>'+(campaignEnd?'':'Qualification score: '+rangeScore()+' / '+ROUND_LIMIT+' · ')+'Tard Meter: 100%</p>':'')+(campaignEnd?'<p>End of game. Select a level to replay, or return to the main menu.</p><div class="level-select">'+levelButtons()+'</div>':'<p>Mission replay finished. '+(level<4?'Continue to the next assignment or replay this one.':'Return to the main menu or play again.')+'</p>'+(level<4?'<button class="primary" id="next">CONTINUE TO LEVEL '+(level+1)+'</button><button class="option" id="again">REPLAY LEVEL '+level+'</button>':'<button class="primary" id="again">REPLAY LEVEL '+level+'</button>'))+menuButton();if(campaignEnd)wireLevelButtons($('dialog'));else {$('again').onclick=()=>startReplay(level);if(level<4){const from=level;$('next').onclick=()=>advanceLevel(from)}}wireMenu();msg(campaignEnd?'Game complete. All four levels unlocked.':result);$('objective').textContent=campaignEnd?'End of game':'Replay complete';return}$('dialog').innerHTML='<div class="eyebrow">SHIFT REPORT</div><h2>Duty harder next time.</h2><p>'+(morale<=0?'Lt. Troomba ran out of morale.':'The shift ended before the assignment was complete.')+'</p><p>'+(level===1?'Tard Maxing: '+brownies+'%':level===2?'Pepper removed: '+pepper+'%':'Forms processed: '+stamps+'/'+FORM_COUNT)+'</p><button class="primary" id="again">RETRY LEVEL '+level+'</button>'+menuButton();$('again').onclick=()=>start(level);wireMenu();msg('Shift concluded.')}
function start(l=1){advanceAt=0;reset([2,3,4].includes(l)?l:1);mode='play';$('intro').hidden=true;$('modal').hidden=true;$('pause').disabled=false;$('menu').disabled=false;$('pause').textContent='Ⅱ Pause';msg(level===1?(touchDevice()?'Use arrows to move to a yellow marker, then tap INSPECT.':'Move to a yellow marker to earn Tard Maxing points.'):level===2?(touchDevice()?'Use arrows to approach chicken. Tap COOK / SCRAPE to boil, then repeatedly tap to scrape.':'Level 2: approach a chicken tray. E to boil, then repeatedly E to scrape pepper.'):level===3?'Level 3: choose APPROVED or DISAPPROVED on every form. Click / tap or press 1 / 2.':touchDevice()?'Level 4: tap mil-sim targets to fire. 15 rounds. Avoid wildlife.':'Level 4: 15 rounds. Shoot the mil-sim targets, not the wildlife. WASD / arrows to aim; E / Space to fire.');last=performance.now()}
function inspect(){if(mode!=='play')return;if(level===4){rangeFire();return}if(level===3){stampAction();return}if(chomp)return;if(!near){let e=catchable();if(e){startChomp(e);return}msg(level===1?'Get closer to an inspection station or sergeant.':'Get closer to a chicken tray or sergeant.');return}let t=near;if(level===2){removePepper(t);return}mode='question';keys.clear();$('modal').hidden=false;$('dialog').innerHTML='<div class="eyebrow">TARD MAXING REPORT</div><h2>'+t.name+'</h2><p>'+t.q+'</p>'+t.a.map((a,i)=>'<button class="option" data-ans="'+i+'">'+(i+1)+'. '+a+'</button>').join('');$('dialog').querySelectorAll('[data-ans]').forEach(b=>b.onclick=()=>answer(t,+b.dataset.ans))}
function answer(t,i){if(mode!=='question'||t.done)return;$('modal').hidden=true;mode='play';if(i===t.correct){t.done=true;brownies=Math.min(100,100*reports.filter(a=>a.done).length/reports.length);if(t.stairs&&!pig)pig={x:353,y:181,dir:1};morale=Math.min(100,morale+8);msg(t.remark+' +'+(100/reports.length)+'% Tard Maxing points.');near=null;if(brownies>=100){hud();finish(true);return}}else{morale=Math.max(0,morale-12);remaining=Math.max(0,remaining-8);addChaos(4);msg(badAction(t,i)+' −12 morale, −8 seconds, +4 bonus.')}hud();if(morale<=0||remaining<=0)finish(false)}
function pause(){if(mode==='play'){mode='pause';keys.clear();$('modal').hidden=false;$('dialog').innerHTML='<div class="eyebrow">ON BREAK</div><h2>Administrative leave.</h2><button class="primary" id="resume">RESUME DUTY</button>'+menuButton();$('resume').onclick=pause;wireMenu();$('pause').textContent='▶ Resume'}else if(mode==='pause'){mode='play';$('modal').hidden=true;$('pause').textContent='Ⅱ Pause'}}
function step(now){let dt=Math.min((now-last)/1000,.06)||0;last=now;if(mode==='transition'&&advanceAt&&now>=advanceAt){advanceLevel(level);requestAnimationFrame(step);return;}if(mode==='play'){clock+=dt;if(level===4){rangeStep(dt);hud();draw();requestAnimationFrame(step);return}remaining=Math.max(0,remaining-dt);hit=Math.max(0,hit-dt);if(level===3){stampStep(dt);hud();if(mode==='play'&&(remaining<=0||morale<=0))finish(false);draw();requestAnimationFrame(step);return}if(chomp){chompStep(dt);hud();if(remaining<=0)finish(false);draw();requestAnimationFrame(step);return}let dx=(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0),dy=(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0);if(dx)face=dx;let m=Math.hypot(dx,dy)||1, nx=Math.max(26,Math.min(W-26,p.x+dx*205*dt/m)),ny=Math.max(62,Math.min(H-33,p.y+dy*205*dt/m));if(level===1&&nx>413&&nx<558&&!(ny>232&&ny<279)){if(p.x<=413||p.x>=558)nx=p.x;else ny=p.y}p.x=nx;p.y=ny;near=tasks.find(t=>!t.done&&dist(t,p)<55)||null;items=items.filter(a=>{if(dist(a,p)<28){if(a.kind==='star'){morale=Math.min(100,morale+10);msg('Gold star acquired: special instructions. +10 morale.')}else{score++;morale=Math.min(100,morale+22);msg('Lobster acquired. +22 morale.')}return false}return true});enemies.forEach(e=>moveSergeant(e,dt));if(level===1)stepPig(dt);$('inspect').textContent=!near&&catchable()?'CHOMP':level===1?'INSPECT':'COOK / SCRAPE';if(level===2){tasks.forEach(t=>{if(t.boiling>0){t.boiling=Math.max(0,t.boiling-dt);if(t.boiling===0){t.boiled=true;msg('Chicken boiled. Scrape off every pepper flake.')}}});particles=particles.filter(a=>{a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=220*dt;a.ttl-=dt;return a.ttl>0})}hud();if(remaining<=0||morale<=0)finish(false)}draw();requestAnimationFrame(step)}
function canvasPointer(e){let r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}}
c.addEventListener('pointermove',e=>{if(level===3)stampAim=canvasPointer(e);if(level===4)rangeAim=canvasPointer(e)});c.addEventListener('pointerleave',()=>stampAim=null);c.addEventListener('pointerdown',e=>{if(level===3&&mode==='play'){e.preventDefault();stampAction(canvasPointer(e))}else if(level===4&&mode==='play'){e.preventDefault();rangeFire(canvasPointer(e))}});
document.addEventListener('keydown',e=>{if(e.target?.tagName==='BUTTON'&&(mode==='menu'||mode==='end'||mode==='pause'||mode==='transition'))return;let k=e.key.length===1?e.key.toLowerCase():e.key;if(mode==='play'&&level===3&&(k==='1'||k==='2')){e.preventDefault();if(!e.repeat)stampAction(null,k==='1'?'approve':'disapprove');return;}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' ','e','Escape'].includes(k)){e.preventDefault();if(k==='e'||k===' '){if(!e.repeat)inspect()}else if(k==='Escape'){if(!e.repeat)pause()}else if(mode==='play')keys.add(k)}});document.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));window.addEventListener('blur',()=>keys.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear()});document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}if(mode==='play')keys.add(b.dataset.key)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys.delete(b.dataset.key)))});$('start').onclick=startCampaign;$('pause').onclick=pause;$('menu').onclick=showMenu;$('inspect').onclick=inspect;$('approveForm').onclick=()=>stampAction(null,'approve');$('disapproveForm').onclick=()=>stampAction(null,'disapprove');reset();showMenu();requestAnimationFrame(step);
