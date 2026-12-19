const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icons={
 download:'M12 2v13M7 10l5 5 5-5M3 15v6h18v-6',
 bars:'M3 6h18M3 12h18M3 18h18',file:'M6 2h8l5 5v15H5V2zm8 0v6h5M9 13h6m-6 4h6',
book:'M12 6C9 4 6 4 2 4.5v14c4-.6 7-.5 10 1.5 3-2 6-2 10-1.5v-14C18 4 15 4 12 6v14',
help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0 M9 9a3 3 0 1 1 4.5 2.6q-1.5.8-1.5 2.4m0 3v.15',
info:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0 M12 11v6m0-10v.1',
plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M6 6l12 12M18 6 6 18',
cube:'M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9.2 5',
layers:'m12 2 10 5-10 5L2 7 12 2ZM2 12l10 5 10-5M2 17l10 5 10-5',
down:'m6 9 6 6 6-6',tag:'M3 3h9l9.3 9.3a1.6 1.6 0 0 1 0 2.2l-6.8 6.8a1.6 1.6 0 0 1-2.2 0L3 12V3Zm6 4.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
reset:'M3 4v6h6M3 10a9 9 0 1 1 1.4 7',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5'
};
const icon=k=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
$$('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,.01,200);
let hasWebGL=true,renderer;
try{renderer=new T.WebGLRenderer({alpha:true,antialias:innerWidth>680,preserveDrawingBuffer:!matchMedia('(pointer: coarse)').matches,powerPreference:'low-power'})}
catch(e){hasWebGL=false;renderer={domElement:document.createElement('canvas'),setPixelRatio(){},setSize(){},render(){}}}
const canvas=renderer.domElement,view=$('#view'),list=$('#list'),range=$('#spread'),labels=$('#labels'),wires=$('#wires');
$('#scene').append(canvas);canvas.setAttribute('aria-label','3D transformer. Drag to rotate or use the arrow keys.');canvas.tabIndex=0;
lighting(scene);
let yaw=.61,pitch=.31,zoom=1,panX=0,panY=0,w=0,h=0,type=0,spread=1,showLabels=true,selected='',isolated='',spares=false,model,anim=0,frame=0,thumbnailJob=0;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),models=[],thumbs={},caster=new T.Raycaster(),ground=new T.Group();
for(let i=0;i<2;i++){
 let s=new T.Mesh(new T.PlaneGeometry(i?7:10,i?3.5:5.7),new T.MeshBasicMaterial({map:texture(128,128,(c,w,h)=>{
  let grad=c.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#2a3b57');grad.addColorStop(.55,'#2a3b5780');grad.addColorStop(1,'#2a3b5700');c.fillStyle=grad;c.fillRect(0,0,w,h)
 }),opacity:i?.26:.18,transparent:true,depthWrite:false}));s.rotation.x=-pi/2;ground.add(s)
}
scene.add(ground);
function fitCamera(c,center,scale,yaw,pitch,aspect,offX=0,offY=0){
 c.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(45).add(center);c.lookAt(center);c.left=-scale*(aspect/2+offX);c.right=c.left+scale*aspect;c.top=scale*(.5+offY);c.bottom=c.top-scale;c.updateProjectionMatrix();c.updateMatrixWorld()
}
function bounds(obj){return new T.Box3().setFromObject(obj)}
const thumbScene=new T.Scene(),thumbCam=cam.clone();lighting(thumbScene);
function makeThumb(id){
 if(thumbs[type+id])return;
 const clone=model.nodes[id].clone();clone.position.set(0,0,0);thumbScene.add(clone);
 const b=bounds(clone),d=b.getSize(new V());let angle=.62;
 if(['lid','clamps','core','tank'].includes(id))angle=.73;
 fitCamera(thumbCam,b.getCenter(new V()),Math.max(d.x*.93+d.z*.54,d.y+.28*d.z,.16)*1.24,angle,.36,1);
 renderer.render(thumbScene,thumbCam);thumbs[type+id]=canvas.toDataURL('image/png');
 const image=list.querySelector('.summary[data-part="'+id+'"] img');if(image)image.src=thumbs[type+id];
 thumbScene.remove(clone)
}
function thumbnails(){
 if(!hasWebGL||matchMedia('(pointer: coarse)').matches){
  // Generating 20+ GPU snapshots competes with the model for phone memory.
  cancelThumbnails();
  return
 }
 const job=++thumbnailJob,ids=layouts[type].filter(id=>!thumbs[type+id]);
 function next(){
  if(job!==thumbnailJob||!ids.length)return;
  renderer.setPixelRatio(1);renderer.setSize(160,160,false);
  makeThumb(ids.shift());resize();render();
  if(ids.length)requestAnimationFrame(next)
 }
 requestAnimationFrame(next)
}
function cancelThumbnails(){thumbnailJob++}
function resize(){
 w=view.clientWidth;h=view.clientHeight;
 if(!h||!w)return;
 renderer.setPixelRatio(matchMedia('(pointer: coarse)').matches?1:Math.min(devicePixelRatio,1.5));renderer.setSize(w,h);invalidate()
}
function render(){
 frame=0;
 if(!w||!h||!model||$('#workbench').hidden)return;
 if(!hasWebGL){
  showModelFallback();
  wires.innerHTML='';labels.innerHTML='';
  return
 }
 let p=spread;
 for(let a of model.all){
  let id=a.userData.id;
  a.visible=isolated?isolated===id:id!=='oil'||selected==='oil';
  a.position.copy(a.userData.d).multiplyScalar(isolated?0:p);
  if(id==='oil'&&!isolated)a.position.y=p*.8;
  for(let child of a.children){
   if(!child.base)child.base=child.material;
   if(selected===id&&!isolated&&id!=='oil'){
    if(!child.highlight){child.highlight=child.base.clone();if(child.highlight.emissive){child.highlight.color.setHex(0x126bde);child.highlight.emissive.setHex(0x06194a)}}
    child.material=child.highlight
   }else child.material=child.base
  }
 }
 ground.visible=!isolated;ground.position.y=-.53-.53*p;
 model.guides.visible=!isolated&&p>.1;model.guides.scale.y=p;model.guides.position.y=(type>1?3.7:2.8)*(1-p);
 const compact=h<550||w<520,top=compact?53:77,btm=compact?54:91;
 let height=type?5.93+6.5*p:6.55+6.34*p;
 let span=type?9.3+1.2*p:7.75+1.54*p;
 let center=new V(0,(type?1.98:2.18)+(type?2.56:2.91)*p,0);
 if(type>=2){
  height=(type===3?6.97:6.1)+(type===3?7.23:7.58)*p;
  span=8.35+1.36*p;center.y=(type===3?2.49:2.21)+(type===3?3.392:3.42)*p;
 }
 if(isolated){
  let b=new T.Box3();for(let a of model.groups[isolated])b.union(bounds(a));center=b.getCenter(new V());
  const d=b.getSize(new V());span=height=d.length()*1.12
 }
 let scale=Math.max(height*h/Math.max(100,h-top-btm),span*h/(w*(compact?.88:.85)))/zoom;
 fitCamera(cam,center,scale,yaw,pitch,w/h,panX/h,panY/h+(top-btm)/(2*h));
 renderer.render(scene,cam);drawLabels(compact)
}
function invalidate(){if(!frame)frame=requestAnimationFrame(render)}
function screen(a){
 let v=a.userData.p.clone().add(a.position).project(cam);
 return {x:(v.x+1)*w/2,y:(1-v.y)*h/2}
}
function drawLabels(compact){
 let pins=[],path='';
 labels.hidden=wires.style.display==='none';
 if(!showLabels||isolated){wires.innerHTML='';labels.innerHTML='';return}
 let ids=spread>.48?callouts[type]:type===3?['high','low','lid','dial','tank']:(type?['high','low','lid','radiator','wheels']:['vessel','high','lid','fins','wheels']);
 if(w<445)ids=ids.filter(id=>!['core'].includes(id));
 if(compact)ids=ids.filter(id=>!['wheels','low','lid'].includes(id));
 if(selected)ids=[selected,...ids.filter(i=>i!==selected)];
 let key=ids.join()+selected;
 if(labels.dataset.set!==key||!labels.childElementCount){
  labels.dataset.set=key;labels.innerHTML=ids.map(id=>'<button class="pin '+(selected===id?'on':'')+'" data-part="'+id+'">'+byType[type][id].short+'</button>').join('')
 }
 for(let el of labels.children){
  let id=el.dataset.part,a=model.nodes[id],{x,y}=screen(a);
  el.hidden=false;
  let lh=el.offsetHeight,lw=el.offsetWidth,side=a.userData.side;
  if(id==='high'||id==='hv'||id==='wheels')side=-1;
  if(id==='lid')side=type===1||type===3?1:-1;
  if(id==='low')side=1;
  if(id==='wind')side=-1;
  if(Math.cos(yaw)<0)side*=-1;
  let margin=compact?9:Math.max(16,(w-Math.min(w*.88,h*1.025))/2);
  let left=side===1?w-margin-lw:margin;
  let end=side===1?left:left+lw;
  let yy=y+({wind:12,core:-18,high:-30,vessel:-14,hv:-8,lid:-9,fins:-24,wheels:-17,low:-28,radiator:-14,tank:22}[id]||-14)*(compact?.55:1);
  let minY=side<0?(compact?78:120):(compact?61:91),maxY=h-(compact?77:106);
  if(side>0&&left+lw>w-65){
   maxY-=compact?111:130;
  }
  if(h<345&&id==='fins'&&!selected){el.hidden=true;continue}
  yy=clamp(yy,minY,maxY);
  for(let other of pins)if(other.side===side&&Math.abs(other.y-yy)<lh+11) yy=other.y+lh+11;
  if(x<3||x>w-3||y<3||y>h-3||yy>maxY+10||(end-x)*side<12){
   if(selected!==id||x<3||x>w-3||y<3||y>h-3){el.hidden=true;continue}
   left=side===1?w-lw-8:8;end=side===1?left:left+lw;yy=clamp(yy,minY,maxY)
  }
  el.style.left=left+'px';el.style.top=yy-lh/2+'px';pins.push({side,y:yy});
  let knee=x+side*Math.min(Math.abs(end-x)*.5,Math.abs(y-yy)+8);
  path+='<path d="M'+x+' '+y+' L'+knee+' '+yy+' H'+end+'"/><circle cx="'+x+'" cy="'+y+'" r="4.4"/>'
 }
 wires.innerHTML=path
}
function fit(){yaw=.61;pitch=.31;zoom=1;panX=panY=0;invalidate()}
function expand(amt,smooth=!matchMedia("(prefers-reduced-motion: reduce)").matches){
 if(isolated)isolate('');
 cancelAnimationFrame(anim);
 let start=performance.now(),from=spread;
 const step=now=>{
  let t=smooth?Math.min(1,(now-start)/520):1;
  spread=from+(amt-from)*t*t*(3-2*t);
  range.value=Math.round(spread*100);range.style.setProperty('--fill',range.value+'%');$('#pct').textContent=range.value+'%';
  $('#assembled').setAttribute('aria-pressed',spread===0);$('#exploded').setAttribute('aria-pressed',spread>0);
  invalidate();if(t<1)anim=requestAnimationFrame(step)
 };step(start)
}
const drawings=['high low wheels fins tap pocket plate horn gauge vessel breath relay lug','high low wheels radiator drain tap pocket earth plate horn'].map(row=>row.split(' '));
function detail(p){
 if(type>1){
  return '<div class="detail"><div class="proofline">'+p.evidence+(p.qty?' · Qty '+p.qty:'')+'</div><p>'+p.detail+'</p><div>'+p.refs.map(x=>link(x)).join('<br>')+'</div><div>Replacement status requires manufacturer confirmation.</div><button data-isolate="'+p.id+'">'+icon('cube')+(isolated?'Show all parts':'Isolate part')+'</button><button class="ask" data-ask="'+p.id+'">Prepare parts enquiry</button></div>'
 }
 let spare='';
 if(p.spare){
  let oem=['high','low','oil'].includes(p.id);
  spare=oem?'<div>'+link('service','EGYTRAFO')+' documents '+(p.id==='oil'?'oil changes.':'bushing replacement.')+' Confirm the serial number and fit before ordering.</div>':''
 }
 let n=drawings[type].indexOf(p.id)+1;
 let references=p.refs.filter(key=>key!=='drawing').map(x=>link(x));
 if(n)references.unshift(link('drawing','EGYTRAFO · '+(type?'Upper':'Lower')+' drawing, item '+n));
 return '<div class="detail"><p>'+p.detail+'</p>'+spare+'<div>'+references.join('<br>')+'</div><button data-isolate="'+p.id+'">'+icon('cube')+(isolated?'Show all parts':'Isolate part')+'</button></div>'
}
function drawList(scroll=false){
 let q=$('#search').value.toLowerCase().trim(),ids=layouts[type].filter(id=>{
 let a=byType[type][id];return (!spares||(type<2&&['high','low','oil'].includes(a.id)))&&[a.evidence||'',a.brief,a.name,a.detail,a.short,a.spare,id==='high'?'high voltage insulators':id==='low'?'low voltage insulators':''].join(' ').toLowerCase().includes(q)
 });
 $('#all').setAttribute('aria-pressed',!spares);$('#spare').setAttribute('aria-pressed',spares);
 $('#count').textContent=ids.length;
 $('#count').hidden=spares&&type>1;
 $('#search').closest('label').hidden=spares&&type>1;
 $('#csv').hidden=spares;
 if(spares&&type>1){
  list.innerHTML='<div class="hint"><h3>Replacement parts</h3><p>'+catalogues[type].brand+' identifies installed components. Its drawing provides no approved spares schedule or replacement ordering codes.</p><p>Choose a component and request an exact match using the unit serial number.</p>'+link(catalogues[type].source)+'</div><button class="primary" data-ask="all">Request a spares schedule</button><button id="clear" class="allLink">Browse installed parts</button>';return
 }

 list.innerHTML=(spares?'<div class="hint">EGYTRAFO documents service for these components. Fit and order codes require confirmation.</div>':'')+ids.map(id=>{
 let a=byType[type][id],on=id===selected;
 return '<div class="card '+(on?'open':'')+'"><button class="summary" data-part="'+id+'" aria-expanded="'+on+'"><img alt=""'+(thumbs[type+id]?' src="'+thumbs[type+id]+'"':'')+'><div><strong>'+a.name+'</strong><small>'+a.brief+(id==='relay'?' Optional.':'')+'</small></div>'+icon('down')+'</button>'+(on?detail(a):'')+'</div>'
 }).join('')+(ids.length?'':'<div id="empty">No matching parts in this view.<button id="clear">Show all parts</button></div>');
 if(scroll&&$('.open'))list.scrollTop+=$('.open').getBoundingClientRect().top-list.getBoundingClientRect().top-10
}
function isolate(id){
 isolated=id;$('#focusBar').hidden=!id;$('#controls').hidden=!!id;$('#focusBar strong').textContent=byType[type][id]?.name||'';
 $('#tags').disabled=!!id;fit();drawList()
}
function select(id,external=false){
 if(isolated)isolate('');
 if(external){$('#search').value='';spares=false;view.classList.remove('large');fullIcon()}
 selected=selected===id&&!external?'':id;
 if(selected&&spread<.55&&['core','wind','ins','lLead','hLead','hv','lv','clamps','braces','gasket','oil'].includes(id))expand(1);
 drawList(!!selected);invalidate()
}
function filter(value){
 spares=value;selected='';if(isolated)isolate('');
 drawList();list.scrollTop=0;invalidate()
}
function menu(open){$('#menu').hidden=!open;$('#choose').setAttribute('aria-expanded',open)}
function change(t){
 if(model)scene.remove(model.root);
 model=models[t]??=build(t);scene.add(model.root);
 type=t;menu(false);
 let item=catalogues[t];$('#modelTitle').textContent=item.title;
 $('#choose small').textContent=item.brand+' · '+item.sub+(t===2?' · Reference':'');
 $$('[data-type]').forEach(el=>el.classList.toggle('current',+el.dataset.type===t));
 $('#search').value='';thumbnails();filter(false);fit();expand(1,false)
}
function showModelFallback(){
 let fallback=document.querySelector('#scene .modelFallback');
 if(!fallback){
  fallback=document.createElement('div');
  fallback.className='modelFallback';
  fallback.innerHTML='<p>3D is unavailable on this browser. The parts list is still available.</p>'+landing.fallbackSVG();
  document.querySelector('#scene').append(fallback);
 }
}
canvas.addEventListener('webglcontextlost',()=>{
 hasWebGL=false;
 cancelThumbnails();
 showModelFallback();
 invalidate();
});
function dialog(id){
 if(id==='info'&&type>1){
  let a=catalogues[type];$('dialog h2').textContent=a.brand+' '+a.model;
  $('article').innerHTML='<h3>'+a.title+' · '+a.sub+'</h3><p>'+a.scope+'</p><p>'+ (type===2?'The outline, specification table and standard equipment list appear together on Gritti’s 15 kV sheet. The sheet does not number the parts.':'All 21 numbered entries are included. The copper windings are detailed in SCOTECH’s project description and shown as a separate explanatory group.')+'</p><p><b>Published data</b><br>'+(type===2?'315 kVA · 15/0.4 kV · 50 Hz · Dyn11<br>1,360 × 680 × 1,540 mm · 1,100 kg<br>Oil mass 280 kg · 4% impedance':'1,600 kVA · 33/0.4 kV · 50 Hz · Dyn5<br>1,892 × 1,310 × 1,879 mm · 4,630 kg<br>Oil mass 820 kg · 6% impedance<br>'+link('scotech'))+'</p><p>Geometry and internal routing are illustrative. No spare part is approved by this view.</p><p>'+link(a.source)+'</p>'; $('dialog').showModal();return
 }
 $('dialog h2').textContent=sections[id][0];$('article').innerHTML=sections[id][1]+(id==='sources'?'<p><button data-country>View Ethiopian ratings</button></p>':'');
 $('dialog').showModal();$('dialog').scrollTop=0
}
function fullIcon(){
 let large=view.classList.contains('large');$('#full').innerHTML=icon(large?'shrink':'expand');
 $('#full').title=large?'Exit expanded view':'Expand viewer';$('#full').setAttribute('aria-label',$('#full').title)
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');
 if(!e.target.closest('#pick'))menu(false);
 if(!btn)return;
 if(btn.dataset.part)return select(btn.dataset.part,btn.classList.contains('pin'));
 if(btn.dataset.isolate)return isolate(isolated?'':selected);
 if(btn.hasAttribute('data-info')){menu(false);return dialog('info')}
 if(btn.hasAttribute('data-country'))return dialog('country');
 if(btn.dataset.type!==undefined){
  let t=+btn.dataset.type;history.replaceState(null,'','#explorer/'+t);
  return change(t)
 }
 switch(btn.id){
 case 'choose':menu($('#menu').hidden);break;
 case 'country':case 'sources':case 'help':dialog(btn.id);break;
 case 'close':$('dialog').close();break;
 case 'csv':downloadRegister();break;
 case 'clear':$('#search').value='';filter(false);break;
 case 'all':case 'spare':filter(btn.id==='spare');break;
 case 'tags':showLabels=!showLabels;btn.setAttribute('aria-pressed',showLabels);invalidate();break;
 case 'full':view.classList.toggle('large');fullIcon();break;
 case 'reset':fit();break;
 case 'plus':case 'minus':magnify(btn.id==='plus'?1.2:1/1.2);break;
 case 'assembled':case 'exploded':fit();expand(btn.id==='exploded'?1:0);break;
 case 'unfocus':isolate('');break
 }
});
$('#search').oninput=()=>filter(spares);
range.oninput=()=>expand(+range.value/100,false);
$('dialog').onclick=e=>{if(e.target===$('dialog')&&e.target.getBoundingClientRect().left>e.clientX)$('dialog').close()};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog').open){
  if(!$('#menu').hidden)menu(false);else if(isolated)isolate('');else if(view.classList.contains('large')){view.classList.remove('large');fullIcon()}else if(selected)select(selected)
 }
});
canvas.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();yaw+=(e.key==='ArrowRight')*.14-(e.key==='ArrowLeft')*.14;pitch=clamp(pitch+(e.key==='ArrowUp')*.1-(e.key==='ArrowDown')*.1,-1.5,1.5);invalidate()
};
function magnify(by){zoom=clamp(zoom*by,.52,6);invalidate()}
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0013))};
let pointers=new Map(),moved=0;
function distance(){let [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointers.size>1?10:0
};
function pick(e){
 let r=canvas.getBoundingClientRect();caster.setFromCamera({x:2*(e.clientX-r.left)/w-1,y:1-2*(e.clientY-r.top)/h},cam);
 return caster.intersectObjects(model.all.filter(a=>a.visible),true)[0]?.object.part
}
canvas.onpointermove=e=>{
 let pt=pointers.get(e.pointerId);
 if(!pt){if(e.pointerType==='mouse')canvas.style.cursor=pick(e)?'pointer':'grab';return}
 canvas.style.cursor='grabbing';
 let dx=e.clientX-pt.x,dy=e.clientY-pt.y,d=pointers.size===2?distance():0;
 moved+=Math.abs(dx)+Math.abs(dy);pt.x=e.clientX;pt.y=e.clientY;
 if(d){magnify(distance()/d);panX+=dx/2;panY+=dy/2}
 else if(e.buttons===2||e.shiftKey){panX+=dx;panY+=dy}
 else{yaw-=dx*.009;pitch=clamp(pitch+dy*.008,-1.49,1.49)}
 invalidate()
};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId);canvas.style.cursor='grab';
 if(moved<5&&!isolated){let id=pick(e);if(id)select(id,true)}
};
canvas.onpointercancel=e=>pointers.delete(e.pointerId);
new ResizeObserver(resize).observe(view);
