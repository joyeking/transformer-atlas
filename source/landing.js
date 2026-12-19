// Axonometric sketch: longitude and latitude projected onto the diagram floor.
function gridDiagram() {
  const shape=ethiopia.map(([x,y],i)=>
    (i?'L':'M')+(292+(x-40)*33+(y-9)*8).toFixed(1)+' '+(237-(y-9)*16+(x-40)*4).toFixed(1)
  ).join('')+'Z';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  $('#relief').innerHTML=`<svg viewBox="0 0 580 370" aria-hidden="true">
    <defs>
      <pattern id="net" width="30" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 9 15 0 30 9 15 18Z" stroke="#fff" fill="none" opacity=".15" stroke-width=".7"/>
      </pattern>
      <path id="countryPath" d="${shape}"/>
      <linearGradient id="floor" x1="0" y1="0" x2=".7" y2="1">
        <stop stop-color="white"/><stop offset="1" stop-color="#cbd8ff"/>
      </linearGradient>
    </defs>
    <rect width="580" height="370" fill="#2658f5"/>
    <rect width="580" height="370" fill="url(#net)"/>
    <use href="#countryPath" y="20" fill="#113bb8"/>
    ${repeat(12,i=>`<use href="#countryPath" y="${12-i}" fill="#7698ff"/>`)}
    <use href="#countryPath" fill="url(#floor)" stroke="white" stroke-width="2"/>
    <g fill="#1047ec" opacity=".22">
      <path d="M133 219 253 165 269 174 169 230Z"/>
      <path d="M249 245 337 207 375 219 289 258Z"/>
      <path d="M365 265 400 240 464 228 411 280Z"/>
    </g>
    <g class="powerLine" stroke="#102775" stroke-width="3" fill="none" stroke-linejoin="round">
      <path d="M137 218 155 144 155 76 171 37 186 76 186 144 204 218M151 225 169 147 169 75 171 37" stroke="#4167cc"/>
      <path d="M131 218 151 146 151 78 163 35 177 78 177 146 197 226M163 35 171 37M131 218 151 225M197 226 204 218M151 146 177 146M151 79 177 79"/>
      <path d="M133 212 181 166 151 146 177 116 151 82 174 68M195 220 146 165 177 146 151 116 177 82 153 68M140 188 188 188" stroke-width="2"/>
      <path fill="#fff" d="M105 78 154 65H174L222 78ZM112 112 151 98H177L216 112Z"/>
      <path d="M108 78v15M219 78v15M115 112v15M213 112v15" stroke-width="5"/>
    </g>
    <g class="substation" stroke="#193985" stroke-width="1.8" stroke-linejoin="round">
      <path fill="#fff" d="M247 186 283 168 327 183 327 236 290 255 247 241Z"/>
      <path fill="#90acff" d="M247 186 290 200 290 255 247 241Z"/>
      <path fill="#476cdf" d="M290 200 327 183 327 236 290 255Z"/>
      ${repeat(7,i=>`<path stroke-width="3.2" stroke="#dae5ff" d="M${251+i*5.7} ${193+i*1.9}v43"/>`)}
      ${repeat(6,i=>`<path stroke-width="3" d="M${294+i*5.6} ${204-i*2.6}v42"/>`)}
      <path fill="white" d="M241 185 282 165 333 181 290 202Z"/>
      ${repeat(3,i=>`<path d="M${259+i*12} ${183-i*5}v-30m-4 7h8m-8 5h8m-8 5h8" stroke-width="3"/>`)}
      <path d="M292 190v-19m11 14v-19m11 13v-19" stroke-width="4"/>
    </g>
    <g class="house" stroke="#14398b" stroke-width="1.6" stroke-linejoin="round">
      <path fill="#fff" d="M364 221 388 186 413 234 413 278 364 263Z"/>
      <path fill="#9cb6ff" d="M413 234 453 214 453 257 413 278Z"/>
      <path fill="#112964" d="M357 226 387 181 432 161 462 213 414 237 387 190 362 228Z"/>
      <path fill="#2f63ff" d="M387 181 432 161 462 213 414 237Z"/>
      ${repeat(5,i=>`<path d="M${394+i*8} ${178-i*3.6}l27 55" stroke="#9cb6ff"/>`)}
      <path d="M374 266v-31l15 5v31M397 242l9 3v12l-9-3ZM421 243l10-5v13l-10 5Zm16-8 9-4v13l-9 4Z" fill="#2658f5"/>
    </g>
    <g class="conductors" fill="none" stroke="#0c2e88" stroke-width="2">
      <path d="M-5 44Q90 117 108 93M-5 70Q87 149 115 127M-5 28Q87 108 219 93"/>
      <path d="M219 93Q251 152 283 143M213 127Q240 155 271 148M115 127Q218 186 259 153"/>
      <path d="M314 160Q331 220 370 216M303 166Q331 230 370 220"/>
    </g>
    <g fill="white" font-size="12" font-family="JetBrains Mono,monospace" letter-spacing="1">
      <text x="19" y="346">ET / 01</text><text x="561" y="346" text-anchor="end">DISTRIBUTION</text>
    </g>
  </svg>`;
}
const landing=(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),staticMobile=matchMedia('(orientation:portrait),(max-width:559px),(max-height:500px)');
  const unit=x=>clamp(x,0,1);
  const ease=x=>{x=unit(x);return x*x*(3-2*x)};
  const hero=$('.hero'), copy=$('.heroCopy'), header=$('header'), horizon=$('#horizon');
  const globe=createGlobe($('#earth'),motion), track=$('#models'), stage=$('.stage');
  const machine=$('.machine'), belt=$('.belt'), behind=$('.behind'), band=$('.band');
  const prev=$('.previous'),next=$('.next'), relief=$('#relief');
  let active=false,started=false,mobileStaticDrawn=false,animId,lastFrame=0,epoch=0,needsMeasure=true;
  let width,height,gridTop,trackTop,unitHeight,pinned,travel,stop,stripStart,stripLength;
  const stageScene=new T.Scene();lighting(stageScene);
  let machineModel,machineModelType=-1,stageType=3,oldProgress=-1,lastWidth=0,lastHeight=0,previewTypes=[],previewFrame=0,previewSet=false;
  gridDiagram();
  $('#survey').href=sources.grid[1];
  $('#library').innerHTML=[3,2,0,1].map((t,i)=>{
    const a=catalogues[t];
    return `<a href="#explorer/${t}"><img id="preview${t}" alt=""><small>0${i+1} / ${a.tag}</small>
      <strong>${a.title} ↗</strong><p>${a.brand} · ${a.sub}<br>${[
        'Corrugated walls and an expansion tank.','Sealed tank with radiator banks.',
        'Ethiopian installation unverified.','Supplied to an Ethiopian factory in 2022.'
      ][t]}</p></a>`;
  }).join('');
  const cards=$$('#library a');

  function reveal(el,delay=0,duration=750){
    el.animate([{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],
      {duration,delay,fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'});
  }
  function glitch(el,delay){
    const frames=[
      [0,0,100,-.05,-.12,.07,.8],[.3,1,38,.035,.09,-.05,.65],
      [.55,.8,0,-.018,-.045,.025,.55],[.78,1,0,.008,.015,0,.35],[1,1,0,0,0,0,0]
    ].map(([offset,opacity,crop,x,b,g,a])=>({offset,opacity,
      clipPath:`inset(-.04em ${crop}% -.04em 0)`,transform:`translateX(${x}em)`,
      textShadow:`${b}em 0 rgba(47,99,255,${a}),${g}em 0 rgba(17,17,17,${a*.36})`}));
    el.animate(frames,{duration:900,delay,fill:'backwards',easing:'steps(14,end)'});
  }
  function intro(){
    started=true;epoch=performance.now();
    if(motion.matches)return;
    $$('.brand,#nav a').filter(el=>el.offsetWidth).forEach((el,i)=>reveal(el,i*70));
    $('#earth').animate([{opacity:0},{opacity:1}],{duration:1100,easing:'ease-out'});
    reveal($('.heroCopy .kicker'),150);
    $$('#slogan span').forEach((el,i)=>glitch(el,260+i*130));
    reveal($('.summaryText'),900);reveal($('.actions'),1040);
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
        observer.unobserve(el);
        if(motion.matches)continue;
        if(el===relief){
          relief.animate([{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0)'}],
            {duration:1000,easing:'cubic-bezier(.7,0,.2,1)'});
          $('#relief svg').animate([{transform:'scale(1.15)'},{transform:'scale(1)'}],
            {duration:1500,easing:'ease-out'});
        }else if(el.id==='gridTitle'){
          [...el.children].forEach((line,i)=>glitch(line,i*130));
        }else if(el.matches('li')){
          reveal(el);
          const num=el.firstElementChild,final=num.textContent,[n,suffix]=final.split(' ');
          glitch(num,60);
          const start=performance.now();
          function count(t){
            const p=motion.matches?1:unit((t-start)/1550);
            num.textContent=Math.round((1-(1-p)**3)*n)+' '+suffix;
            el.style.setProperty('--rule',ease(p*1.8));
            if(p<1&&active)requestAnimationFrame(count);
            else {num.textContent=final;el.style.removeProperty('--rule')}
          }
          requestAnimationFrame(count);
        }else reveal(el,150,850);
      }
    },{rootMargin:'0px 0px -12% 0px'});
    $$('#relief,#gridTitle,.explanation,.figures li').forEach(el=>observer.observe(el));
  }

  // The stage borrows the atlas WebGL canvas. Clone transforms, sharing geometry
  // and materials, so the user's selected part and camera stay in the explorer.
  function prepareMachine(){
    if(!machineModel||machineModelType!==stageType){
      if(machineModel)stageScene.remove(machineModel.guides,...machineModel.all.map(r=>r.clone));
      machineModelType=stageType;
      const original=models[stageType]??=build(stageType);
      machineModel={guides:original.guides.clone(),all:[]};
      for(const part of original.all){
        if(part.userData.id==='oil')continue;
        const clone=part.clone();
        clone.visible=true;
        clone.children.forEach((m,i)=>m.material=part.children[i].base||m.material);
        machineModel.all.push({clone,offset:part.userData.d});
      }
      previewTypes=[stageType,...[3,2,0,1].filter(t=>t!==stageType)];
      stageScene.add(machineModel.guides,...machineModel.all.map(row=>row.clone));
    }
    makePreviews();
  }
  const previewSVG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><rect x="30" y="22" width="60" height="48" rx="3" fill="#9fb2c9"/><rect x="45" y="8" width="8" height="15" fill="#dbe6f2"/><rect x="67" y="8" width="8" height="15" fill="#dbe6f2"/></svg>');
  function makePreviews(){
    if(!hasWebGL){if(!previewSet){for(const img of $$('#library img'))img.src=previewSVG;previewSet=true}return}
    // Avoid building four extra WebGL models on memory-constrained phones.
    if(staticMobile.matches){if(!previewSet){for(const img of $$('#library img'))img.src=previewSVG;previewSet=true}return}
    if(!active||previewFrame||!previewTypes.length)return;
    previewFrame=requestAnimationFrame(()=>{
     previewFrame=0;
     if(!active)return;
     const t=previewTypes.shift(),a=models[t]??=build(t),c=new T.Group();
     for(let m of a.all)if(m.userData.id!=='oil'){
      let clone=m.clone();clone.visible=true;clone.position.set(0,0,0);clone.children.forEach((v,i)=>v.material=m.children[i].base||v.material);c.add(clone)
     }
     thumbScene.add(c);
     const b=bounds(c),size=b.getSize(new V());
     renderer.setPixelRatio(1);renderer.setSize(510,310,false);
     fitCamera(thumbCam,b.getCenter(new V()),Math.max(size.y+.24*size.z,.64*size.x+.31*size.z)*1.21,.61,.28,510/310);
     renderer.render(thumbScene,thumbCam);$('#preview'+t).src=canvas.toDataURL();thumbScene.remove(c);
      renderer.setPixelRatio(staticMobile.matches?1:Math.min(devicePixelRatio,1.5));renderer.setSize(lastWidth,lastHeight);
     const q=oldProgress;oldProgress=-1;renderMachine(q,ease((q-.65)/.35));
    });
  }
  function renderMachine(q,pull){
    if(q===oldProgress)return;
    oldProgress=q;
    prepareMachine();
    if(canvas.parentNode!==machine){
      machine.replaceChildren(canvas);
      canvas.tabIndex=-1;
    }
    const p=ease((q-.06)/.69);
    const inset=width<680&&unitHeight>500?52:0;
    machine.style.top=inset+'px';
    const boxH=Math.round(unitHeight*(1-pull*(1-stop)))-inset;
    const boxW=Math.min(width,Math.round(unitHeight*1.2));
    machine.style.height=boxH+'px';
    if(boxH!==lastHeight||boxW!==lastWidth){
      if(!lastWidth)renderer.setPixelRatio(staticMobile.matches?1:Math.min(devicePixelRatio,1.5));
      renderer.setSize(boxW,boxH);
      lastWidth=boxW;lastHeight=boxH;
    }
    for(const {clone,offset} of machineModel.all)clone.position.copy(offset).multiplyScalar(p);
    const guides=machineModel.guides;
    guides.visible=p>.12;guides.scale.y=p;guides.position.y=3.7*(1-p);
    const scale=Math.max((7+7.25*p)*1.13,(8.35+1.35*p)*boxH/boxW);
    fitCamera(thumbCam,new V(0,2.49+3.39*p,0),scale,1.05-.48*ease(q/.85),.33-.1*p,boxW/boxH);
    renderer.render(stageScene,thumbCam);
    $('#percent').value=Math.round(100*p)+'%';
  }
  function measure(){
    width=document.documentElement.clientWidth;height=document.documentElement.clientHeight;
    pinned=getComputedStyle(hero).position==='fixed';
    gridTop=$('#grid').offsetTop;
    trackTop=track.offsetTop;
    unitHeight=stage.offsetHeight;
    stop=parseFloat(getComputedStyle(stage).getPropertyValue('--edge'))/100;
    travel=Math.max(0,belt.offsetWidth-width);
    stripStart=trackTop+1.85*unitHeight;
    stripLength=Math.max(.65,travel/width)*unitHeight;
    track.style.height=(staticMobile.matches?2.6*unitHeight:stripStart-trackTop+stripLength+unitHeight)+'px';
    globe.resize();
    const sloganBottom=$('#slogan').getBoundingClientRect().bottom;
    document.body.style.setProperty('--slogan-bottom',Math.round(sloganBottom)+'px');
    oldProgress=-1;needsMeasure=false;
  }
  function updateHero(y,t,delta){
    const e=pinned?(gridTop-y)/height-.47:(gridTop-y)/height-.95;
    const anchor=gridTop-(pinned?.47:.95)*height;
    const hidden=e<-.06;
    hero.style.visibility=hidden?'hidden':'';
    const fade=unit((.85-e)/.4);
    header.style.opacity=1-fade;
    header.style.visibility=hidden||fade===1?'hidden':'';
    if(!hidden){
      const k=unit((.95-e)/.42);
      copy.style.opacity=1-k;
      copy.style.transform=`translateY(${-5*k}vh)`;
      if(!motion.matches){
        $$('#slogan span').forEach((line,i)=>{
          const j=k>0&&k<1?((Math.floor(k*16)*9301+49297)%233280/233280-.5)*.09*(i%2?-1:1):0;
          line.style.transform=j?`translateX(${j}em)`:'';
          line.style.textShadow=j?`${-1.6*j}em 0 rgba(47,99,255,${.7*k+.15}),${.8*j}em 0 #1114`:'';
          line.style.clipPath=k?`inset(-.04em ${k*k*100}% -.04em 0)`:'';
        });
      }
      $('#earth').style.opacity=.45+.55*unit(e/.7);
      globe.draw(motion.matches?10:t,delta,motion.matches?0:ease((1.12-e)/.98));
    }
    // The full planet-edge sweep belongs to the pinned desktop hero. On small
    // screens the globe simply scrolls away under the map section.
    if(!pinned||e>1.04||e<-.52){horizon.style.display='none';return}
    const edge=e>.12?e:-.03+.15*Math.exp((e-.12)/.15);
    horizon.style.display='block';
    horizon.style.opacity=1-ease((-.12-e)/.4);
    horizon.style.background=`radial-gradient(ellipse ${Math.max(.75*width,.9*height)}px ${.72*height}px at 50% ${(edge-.72)*height}px,
      #eef2ff00 98.5%,#d6e0ff99 100%,#9fb2ff 106%,#5a80ff 114%,#2f63ff 123.6%,#5a80ff 132%,#a9bcff 142%,#dfe6ff 153%,white 165%)`;
  }
  function updateGrid(y){
    const p=motion.matches?1:(y+height-gridTop)/height;
    $$('.powerLine,.substation,.house').forEach((el,i)=>{
      el.style.transform=`scaleY(${ease((p-.37-i*.09)/.32)})`;
    });
    $('.conductors').style.opacity=ease((p-.75)/.2);
  }
  function updateStage(y){
    const q=unit((y-trackTop)/(stripStart-trackTop));
    const pull=ease((q-.65)/.35);
    const r=unit((y-stripStart)/stripLength);
    const left=width*(1-pull)-r*travel;
    band.style.top=(100*(1-pull*(1-stop)))+'%';
    band.style.bottom='auto';band.style.height=(100*(1-stop))+'%';
    belt.style.transform=`translateX(${left}px)`;
    behind.style.transform=`translateX(${width*(1-pull)-r*(behind.offsetWidth-width)}px)`;
    const tools=$('.bandTools');
    tools.style.opacity=unit((q-.88)/.12);
    prev.disabled=r<=.001;next.disabled=r>=.999;
    for(const card of cards){
      const reveal=clamp((.98-(card.offsetLeft+left)/width)/.28,-.4,1.6)*100;
      card.style.setProperty('--reveal',reveal+'%');
    }
    renderMachine(q,pull);
  }
  function explodedSVG(){return `<svg class="explodedStatic" viewBox="0 0 360 440" role="img" aria-label="Exploded transformer showing bushings, cover, windings, core, tank and base separated">
    <g fill="none" stroke="#8fa5bd" stroke-width="1" stroke-dasharray="3 4"><path d="M232 56h74M232 118h74M232 190h74M232 262h74M232 344h74M232 414h74"/></g>
    <g fill="#22344a" font="12px monospace"><text x="310" y="60">Bushings</text><text x="310" y="122">Cover</text><text x="310" y="194">Windings</text><text x="310" y="266">Core</text><text x="310" y="348">Tank</text><text x="310" y="418">Base</text></g>
    <g stroke="#33465f" stroke-width="1.2" stroke-linejoin="round">
      <g fill="#e4ecf6" data-slide="70"><path d="M104 30h16l-3 28h-10zM136 30h16l-3 28h-10zM168 30h16l-3 28h-10z"/><path d="M101 58h22l-2 8h-18zM133 58h22l-2 8h-18zM165 58h22l-2 8h-18z"/></g>
      <g data-slide="45"><path fill="#9db4cc" d="M78 104 176 78l84 22-98 26z"/><path fill="#6f8aa8" d="M78 104l84 22v8l-84-22z"/><path fill="#587394" d="M162 126l98-26v8l-98 26z"/></g>
      <g fill="#c8763d" data-slide="25"><ellipse cx="138" cy="166" rx="42" ry="13"/><path d="M96 166v26c0 8 19 14 42 14s42-6 42-14v-26z"/><ellipse cx="138" cy="166" rx="27" ry="8" fill="#8e4f28"/></g>
      <g fill="#3d5068" data-slide="0"><path d="M108 220 164 206l46 13-56 14z"/><path d="M108 220l46 13v58l-46-13z" fill="#2c3d52"/><path d="M154 233l56-14v58l-56 14z" fill="#253549"/><path d="M123 240v50M145 246v50" stroke="#6c829c"/></g>
      <g data-slide="-18"><path fill="#9db4cc" d="M74 330 172 302l82 22-98 28z"/><path fill="#7893b2" d="M74 330l82 28v64l-82-28z"/><path fill="#5c7594" d="M156 358l98-28v64l-98 28z"/></g>
      <g fill="#c9d8e8" data-slide="-42"><path d="M70 402 172 376l88 24-102 26z"/><path d="M70 402l88 24v10l-88-24z" fill="#8ba3bf"/><path d="M158 426l102-26v10l-102 26z" fill="#728daa"/></g>
    </g></svg>`}
  function renderStaticStage(y){
    const span=Math.max(1,track.offsetHeight-height);
    const p=clamp((y-trackTop)/span,0,1);
    band.style.top=(100*(1-p*(1-stop)))+'%';band.style.bottom='auto';band.style.height=(100*(1-stop))+'%';
    behind.style.transform='translateX(0)';$('.bandTools').style.opacity='1';
    if(hasWebGL)renderMachine(p,p);
    else{
      if(!machine.querySelector('.explodedStatic')){
        if(canvas.parentNode===machine)$('#scene').append(canvas);
        machine.innerHTML=explodedSVG();
      }
      for(const g of $$('.explodedStatic [data-slide]'))g.setAttribute('transform','translate(0 '+(g.dataset.slide*(1-p))+')');
    }
    $('#percent').value=Math.round(100*ease((p-.06)/.69))+'%';
  }
  function toPosition(index){
    const dest=clamp(index,-1,cards.length-1);
    const desired=dest<0?0:cards[dest].offsetLeft-parseFloat(getComputedStyle(belt).paddingLeft);
    window.scrollTo({top:stripStart+unit(desired/Math.max(travel,1))*stripLength,
      behavior:motion.matches?'instant':'smooth'});
  }
  prev.onclick=next.onclick=e=>{
    const pos=unit((scrollY-stripStart)/stripLength)*travel+parseFloat(getComputedStyle(belt).paddingLeft);
    if(e.currentTarget===prev)toPosition(cards.findLastIndex(card=>card.offsetLeft<pos-4));
    else toPosition(cards.findIndex(card=>card.offsetLeft>pos+4));
  };
  belt.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')){
      stage.scrollLeft=0;
      toPosition(cards.indexOf(e.target));
    }
  });
  function frame(now){
    animId=0;
    if(!active)return;
    if(needsMeasure)measure();
    if(!staticMobile.matches&&!started)intro();
    const y=window.scrollY,delta=Math.min(.1,(now-lastFrame)/1000);
    lastFrame=now;
    if(staticMobile.matches){
      header.style.opacity=header.style.visibility='';hero.style.visibility='';
      copy.style.opacity=copy.style.transform='';$('#earth').style.opacity=1;
      if(!mobileStaticDrawn){globe.draw(10,0,0);mobileStaticDrawn=true}
      // Building the 3D scene at page load can exhaust mobile GPU memory.
      // Wait until the user approaches the transformer section.
      if(y+height>=trackTop-height*.35)renderStaticStage(y);
    }
    else{
      updateHero(y,(now-epoch)/1000,delta);
      if(y>gridTop-height&&y<trackTop)updateGrid(y);
      if(y>=trackTop-height*1.18)updateStage(y);
    }
    const gridAnchor=gridTop-(pinned?.47:.95)*height;
    if(!staticMobile.matches&&(y<gridAnchor-height*.06||(!pinned&&y<gridAnchor+height*.28))&&globe.spinning()&&!document.hidden)request();
  }
  function request(){if(active&&!animId)animId=requestAnimationFrame(frame)}
  function resizeLanding(){needsMeasure=true;mobileStaticDrawn=false;request()}
  globe.controls(request);
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',resizeLanding);
  document.addEventListener('visibilitychange',request);
  document.fonts.ready.then(resizeLanding);
  new ResizeObserver(resizeLanding).observe($('#grid'));
  for(const anchor of $$('.actions a[href="#grid"],.explanation a[href="#models"]')){
    anchor.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      $(anchor.hash).scrollIntoView({behavior:motion.matches?'instant':'smooth'});
    };
  }
  return {fallbackSVG:explodedSVG,setActive(on){
    active=on;
    if(!on){
      cancelThumbnails();
      if(previewFrame)cancelAnimationFrame(previewFrame);
      previewFrame=0;oldProgress=-1;mobileStaticDrawn=false;previewSet=false;
      header.style.opacity=header.style.visibility='';
      if(canvas.parentNode===machine){
        $('#scene').append(canvas);canvas.tabIndex=0;
        lastWidth=lastHeight=0;
      }
      return;
    }
    if(!started&&!staticMobile.matches)intro();
    resizeLanding();
  }};
})();
