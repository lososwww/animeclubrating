// Original pixel-art winter village.
const ctx=document.querySelector('#scene').getContext('2d');
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(color,points){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
const sky=ctx.createLinearGradient(0,0,0,220);sky.addColorStop(0,'#192d49');sky.addColorStop(.75,'#4d6a82');sky.addColorStop(1,'#869fa8');rect(0,0,520,220,sky);
let seed=297;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
for(let i=0;i<210;i++){let x=rand()*520,y=rand()*170;rect(x,y,1,1,'#d0d6ca');if(i%25===0){rect(x-2,y,5,1,'#d9c899');rect(x,y-2,1,5,'#d9c899')}}
for(let y=-16;y<=16;y++){let w=Math.floor(Math.sqrt(256-y*y));rect(429-w,37+y,w*2,1,'#f4dba2')}
poly('#546c81',[[0,125],[80,97],[140,118],[224,75],[246,84],[287,54],[348,98],[399,68],[468,98],[520,64],[520,178],[0,178]]);
poly('#a1b6c1',[[242,86],[287,54],[323,81],[295,68],[287,72],[282,66],[268,79],[269,73]]);
function tree(x,y,h,tone,snow){rect(x-1,y-5,3,6,'#374553');for(let t=0;t<3;t++){let top=y-h+t*h*.22,w=h*(.11+t*.045),bot=top+h*.48;poly(tone,[[x,top],[x+w,bot],[x-w,bot]]);poly(snow,[[x,top],[x+w*.7,bot-4],[x+1,bot-7],[x-2,bot-5],[x-w*.8,bot-3]])}}
for(let x=8;x<530;x+=6)tree(x,138+7*Math.sin(x/48),15+rand()*20,'#344f63','#718c9b');
poly('#aec1cc',[[0,148],[90,139],[188,149],[317,133],[445,141],[520,125],[520,220],[0,220]]);
function cabin(x,y,w){let h=w*.55;rect(x,y-h,w,h,'#795044');for(let i=3;i<h;i+=4)rect(x,y-h+i,w,1,'#573e3c');rect(x+w*.72,y-h-14,5,12,'#765450');poly('#cddce0',[[x-5,y-h+1],[x+8,y-h-15],[x+w-6,y-h-15],[x+w+4,y-h+1]]);rect(x-4,y-h,w+7,3,'#45505b');for(let k of [.13,.63]){rect(x+w*k,y-h+6,9,9,'#553f36');rect(x+w*k+1,y-h+7,7,7,'#ffd48a');rect(x+w*k+4,y-h+7,1,7,'#a77445')}rect(x+w*.42,y-13,6,13,'#4c3c39');for(let i=0;i<w;i+=5)rect(x+i,y-h+3,2,2,i%2?'#edbd69':'#d58465')}
cabin(300,147,32);cabin(377,159,48);cabin(450,141,32);
poly('#d5e0df',[[0,165],[90,154],[220,170],[310,154],[407,166],[520,148],[520,220],[0,220]]);
poly('#9bb1be',[[388,159],[398,161],[353,177],[415,189],[389,213],[329,220],[287,220],[367,196],[324,179]]);
for(const [x,y,h] of [[256,161,44],[273,156,35],[491,165,58],[509,161,44],[204,185,48],[222,180,32],[458,202,61],[488,208,79],[516,213,72],[138,215,69]])tree(x,y,h,'#254756','#b9ced1');
for(let i=0;i<100;i++)rect(rand()*520,170+rand()*50,2,1,'#b5c9ce');
