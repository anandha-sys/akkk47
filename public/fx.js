(()=>{const c=document.getElementById('fx'),x=c.getContext('2d');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
let w,h,p=[];const N=48;function r(){w=c.width=innerWidth;h=c.height=innerHeight}r();addEventListener('resize',r);
for(let i=0;i<N;i++)p.push({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25});
(function t(){x.clearRect(0,0,w,h);p.forEach(a=>{a.x=(a.x+a.vx+w)%w;a.y=(a.y+a.vy+h)%h;x.fillStyle='rgba(255,59,31,.7)';x.fillRect(a.x,a.y,2,2);
p.forEach(b=>{const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<150){x.strokeStyle='rgba(255,59,31,'+(.18*(1-d/150))+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}})});requestAnimationFrame(t)})()})();
