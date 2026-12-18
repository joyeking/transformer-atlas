// Orthographic globe. All route and border points rotate with the land.
function createGlobe(canvas, motion) {
  const ctx = canvas.getContext('2d'), rad = Math.PI / 180, tau = 2*Math.PI;
  const blue = '#2f63ff', tilt = 13*rad, ct = Math.cos(tilt), st = Math.sin(tilt);
  function vector(lon, lat) {
    const a = lon*rad, b = lat*rad;
    return [Math.sin(a)*Math.cos(b), Math.sin(b), Math.cos(a)*Math.cos(b)];
  }
  const land = [], lines = [], outline = ethiopia.map(p => vector(...p));
  for (let i=0; i<landDots.length; i+=2) land.push(vector(landDots[i]/10, landDots[i+1]/10));
  for (let j=-75; j<=75; j+=15) lines.push(Array.from({length:181}, (_,i)=>vector(i*2,j)));
  for (let j=0; j<360; j+=15) lines.push(Array.from({length:91}, (_,i)=>vector(j,i*2-90)));

  const places = [
    ['Ethiopia',vector(38.75,9.02)], ['Italy',vector(10.2,45.5)],
    ['India',vector(73.2,22.3)], ['China',vector(120,31.5)]
  ];
  const routes = places.slice(1).map(([,v],i)=>{
    // Bow each supplier route away from its chord so adjacent arcs stay distinct.
    const bend = [[.135,.06,-.03],[.016,.115,-.04],[.02,.23,.01]][i];
    const dst = places[0][1], angle = Math.acos(v.reduce((n,x,i)=>n+x*dst[i],0));
    return Array.from({length:81},(_,j)=>{
      const f=j/80, lift=1+(.085+.42*angle/Math.PI)*Math.sin(Math.PI*f);
      return v.map((x,i)=>bend[i]*Math.sin(Math.PI*f)+lift*(x*Math.sin(angle*f)+dst[i]*Math.sin(angle*(1-f)))/Math.sin(angle));
    });
  });

  let width,height,mobile,scale,cx,cy,r,co,si,lon=49,still=motion.matches,drag=null;
  const toggle=$('#spin');
  function updateButton() {
    toggle.title=still?'Rotate globe':'Pause globe';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.classList.toggle('stopped',still);
  }
  updateButton();
  function resize() {
    const ratio=Math.min(devicePixelRatio,2);
    width=canvas.clientWidth; height=canvas.clientHeight; mobile=matchMedia('(orientation: portrait), (max-width:559px)').matches;
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function project([x,y,z]){
    const a=x*si+z*co;
    return [x*co-z*si, y*ct-a*st, y*st+a*ct];
  }
  function disk(x,y,radius,fill) {
    ctx.beginPath();ctx.arc(x,y,radius,0,tau);ctx.fillStyle=fill;ctx.fill();
  }
  function gradient(g,stops){
    for (const [p,color] of stops) g.addColorStop(p,color);
    return g;
  }
  function trace(pts,n=pts.length,raised=false) {
    let drawing=false;
    for(let i=0;i<n;i++){
      const [x,y,z]=project(pts[i]);
      if(z>0 || (raised && x*x+y*y>1)){
        if(drawing)ctx.lineTo(cx+r*x,cy-r*y);
        else ctx.moveTo(cx+r*x,cy-r*y);
        drawing=true;
      } else drawing=false;
    }
  }
  function draw(elapsed,delta,zoom) {
    if(!still && drag===null) lon-=delta*.85;
    if(mobile)zoom*=.08;
    const view=lon+(((38.75-lon)%360+540)%360-180)*zoom;
    co=Math.cos(view*rad);si=Math.sin(view*rad);
    r=(mobile?width*.575:Math.min(width*.302,Math.max(width*.284,height*.435)))*(1+zoom*.66);
    cx=width*(mobile?.558:.792)-zoom*r*.07;
    cy=(mobile?r/(1+zoom*.66)+Math.min(58,width*.115):height*.57)-zoom*height*.06;
    scale=r/400;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle=gradient(ctx.createRadialGradient(cx-.046*r,cy+.066*r,.9*r,cx-.046*r,cy+.066*r,1.42*r),
      [[0,'#2f63ff99'],[.14,'#5a80ff59'],[.43,'#a9bcff2c'],[1,'#eef2ff00']]);
    ctx.fillRect(0,0,width,height);
    disk(cx,cy,r,gradient(ctx.createRadialGradient(cx+.3*r,cy-.42*r,.05*r,cx+.1*r,cy-.15*r,1.25*r),
      [[0,'white'],[.55,'#f6f8ff'],[.85,'#e8eeff'],[1,'#d5dfff']]));
    ctx.save();ctx.clip();
    ctx.fillStyle=gradient(ctx.createRadialGradient(cx,cy,.8*r,cx,cy,r),[[0,'#2f63ff00'],[.75,'#2f63ff1a'],[1,'#2f63ff70']]);
    ctx.fillRect(0,0,width,height);
    ctx.fillStyle=gradient(ctx.createLinearGradient(cx-.78*r,cy+.8*r,cx+.2*r,cy-.2*r),[[0,'#2f63ff52'],[1,'#2f63ff00']]);
    ctx.fillRect(0,0,width,height);
    ctx.beginPath();lines.forEach(line=>trace(line));
    ctx.strokeStyle='rgba(58,98,188,.15)';ctx.lineWidth=.75;ctx.stroke();

    const buckets=Array.from({length:5},()=>new Path2D());
    for(const point of land){
      const [x,y,z]=project(point);
      if(z<.02)continue;
      const radius=Math.max(.94,1.94*scale)*(.5+.5*Math.sqrt(z));
      const path=buckets[Math.min(4,Math.floor(z*5.5))];
      path.moveTo(cx+x*r+radius,cy-y*r);path.arc(cx+x*r,cy-y*r,radius,0,tau);
    }
    ctx.fillStyle='#111';
    buckets.forEach((path,i)=>{ctx.globalAlpha=.21+i*.195;ctx.fill(path)});
    ctx.globalAlpha=1;
    ctx.beginPath();trace(outline);
    ctx.fillStyle=blue;ctx.fill();ctx.strokeStyle='#174ee8';ctx.lineWidth=1;ctx.stroke();
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.strokeStyle='#2f63ff60';ctx.lineWidth=Math.max(1,scale*1.4);ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,r-.8,-2.44,-.3);ctx.strokeStyle='#fffffff0';ctx.stroke();

    ctx.lineWidth=Math.max(1.15,scale*1.5);
    ctx.strokeStyle=blue;
    routes.forEach((route,i)=>{
      const q=clamp((elapsed-.85-i*.18)/1.1,0,1);
      ctx.beginPath();trace(route,Math.floor(q*route.length),true);ctx.stroke();
    });
    const size=Math.max(mobile?10:11,12.4*scale);
    ctx.font=`500 ${size}px "JetBrains Mono",monospace`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    places.forEach(([name,pt],i)=>{
      const [x,y,z]=project(pt), X=cx+r*x,Y=cy-r*y;
      const fade=clamp(z*5,0,1)*clamp((elapsed-.55-i*.15)/.6,0,1);
      if(!fade||X<0||X>width)return;
      ctx.globalAlpha=fade;
      const label=name.toUpperCase(), half=ctx.measureText(label).width/2+size*.57;
      const tx=clamp(X,half+6,width-half-6),ty=Y+(i?-1.96:3.15)*size;
      if(!i){disk(X,Y,size*1.16,'#2f63ff33');ctx.lineWidth=1.1;ctx.strokeStyle='#fff';ctx.stroke()}
      disk(X,Y,size*(i?.55:.64),'#fff');disk(X,Y,size*(i?.39:.43),blue);
      ctx.fillStyle=i?'#ffffffed':'#164fee';ctx.fillRect(tx-half,ty-size*.8,2*half,size*1.6);
      ctx.fillStyle=i?'#111':'#fff';ctx.fillText(label,tx,ty+.4);
    });
    ctx.globalAlpha=1;
  }
  function controls(request) {
    toggle.onclick=()=>{still=!still;updateButton();request()};
    motion.addEventListener('change',()=>{still=motion.matches;updateButton();request()});
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag={x:e.clientX,lon}; canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(!drag||!e.isPrimary)return;
      lon=drag.lon-(e.clientX-drag.x)*75/r;
      request();
    };
    canvas.onlostpointercapture=()=>{drag=null;request()};
  }
  return {resize,draw,controls,spinning:()=>!still&&drag===null};
}