const T=THREE,V=T.Vector3,pi=Math.PI;
function lighting(scene){
 scene.add(new T.HemisphereLight(0xffffff,0xb8c7e0,.93));
 for(let [x,y,z,p,c] of [[4,10,5,2.15,0xfff9ed],[-6,3,2,1.25,0xe0edff],[3,6,-7,2.45,0xf3f9ff]]){
  let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
 }
}
function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;paint(canvas.getContext('2d'),w,h);
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t
}
const env=texture(1024,256,(c,w,h)=>{
 let gradient=c.createLinearGradient(0,0,0,h);
 ['#d9e6f3','#a2afbd','#3b4d65','#bcc6d4','#fdfcf8','#b6c4d2','#e1efff'].forEach((s,i)=>gradient.addColorStop(i/6,s));
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 for(let x of [18,150,290,625,855]){
  c.fillStyle='#f8fbff';c.fillRect(x,64,54,159);c.fillStyle='#25344a';c.fillRect(x+60,62,12,159)
 }
});
env.mapping=T.EquirectangularReflectionMapping;
const mats={};
function metal(hex,shine=.24,gloss=36){
 let key=hex+'-'+shine+'-'+gloss;
 return mats[key]??=new T.MeshPhongMaterial({color:hex,specular:0x333943,shininess:gloss,envMap:env,reflectivity:shine*.69,combine:T.MixOperation})
}
const paint=metal(0x8197ad,.19),edge=metal(0xadc1d2,.28),shade=metal(0x40566c,.25),dark=metal(0x263445,.1),iron=metal(0x344153,.32),chrome=metal(0x8e9ca7,.55,66),porcelain=metal(0x33170f,.13,80),rubber=metal(0x14151a,.03),gold=metal(0xb57a31,.3),cu=metal(0xbc531f,.18,55),foil=metal(0xdf873c,.21,55),paper=metal(0xc9995c,.08),red=metal(0xbe3214,.1);
const fluid=new T.MeshPhongMaterial({color:0x51aeed,opacity:.39,transparent:true,depthWrite:false,side:T.DoubleSide});
const plateTex=texture(256,184,(c,w,h)=>{
 c.fillStyle='#213248';c.fillRect(0,0,w,h);c.fillStyle='#ecf1f8';c.font='bold 24px Arial';c.fillText('EGYTRAFO',12,30);
 for(let i=0;i<8;i++){c.fillRect(12,44+i*18,233,2);for(let j=0;j<4;j++)c.fillRect(13+j*63,50+i*18,34,4)}
});
const dialTex=texture(256,256,(c,w,h)=>{
 c.fillStyle='#fffdf5';c.fillRect(0,0,w,h);c.translate(128,128);
 for(let i=0;i<33;i++){c.save();c.rotate((i-16)*.15);c.fillStyle=i>24?'#c62112':'#142435';c.fillRect(-2,-111,4,i%4?13:26);c.restore()}
 c.rotate(.66);c.fillStyle='#b63520';c.fillRect(-6,-90,12,112);c.beginPath();c.arc(0,0,16,0,pi*2);c.fill()
});
function build(type){
 const root=new T.Group(),nodes={},groups={},focus={},all=[],geom=new Map();
 let g;
 function section(id,delta=[0,0,0],anchor=[0,0,0],side=1){
  g=new T.Group();g.userData={id,d:new V(...delta),p:new V(...anchor),side};root.add(g);all.push(g);
  (groups[id]??=[]).push(g);nodes[id]??=g;return g
 }
 function shape(key,fn){if(!geom.has(key))geom.set(key,fn());return geom.get(key)}
 function mesh(geometry,m,x,y,z,rx=0,ry=0,rz=0){
  const b=new T.Mesh(geometry,m);b.position.set(x,y,z);b.rotation.set(rx,ry,rz);g.add(b);return b
 }
 function box(m,x,y,z,w,h,d,b=.012,ry=0){
  b=Math.min(b,w*.31,h*.31,d*.31);
  const geometry=shape(['b',w,h,d,b].join(),()=>{
   if(b<.005)return new T.BoxGeometry(w,h,d);
   const s=new T.Shape(),a=w/2-b,f=h/2-b;
   s.moveTo(-a,-f);s.lineTo(a,-f);s.lineTo(a,f);s.lineTo(-a,f);s.closePath();
   return new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1}).center()
  });return mesh(geometry,m,x,y,z,0,ry)
 }
 function cylinder(m,x,y,z,r,h,axis='y',n=32,r2=r){
  return mesh(shape(['c',r,h,n,r2].join(),()=>new T.CylinderGeometry(r,r2,h,n)),m,x,y,z,axis==='z'?pi/2:0,0,axis==='x'?pi/2:0)
 }
 function loop(m,x,y,z,r,s,axis='y',n=36){
  return mesh(shape(['t',r,s,n].join(),()=>new T.TorusGeometry(r,s,8,n)),m,x,y,z,axis==='y'?pi/2:0,axis==='x'?pi/2:0)
 }
 function pipe(m,r,...path){
  let curve=new T.CatmullRomCurve3(path.map(p=>new V(...p)),false,'catmullrom',.22);
  mesh(new T.TubeGeometry(curve,path.length*5,r,10,false),m,0,0,0)
 }
 function face(m,x,y,z,w,h){mesh(new T.PlaneGeometry(w,h),m,x,y,z)}
 const dialMat=new T.MeshBasicMaterial({map:dialTex});
 const cover=2.83, lift=4.94,up=lift+1.03;
 function winding(mat,x,y,outer,inner,height){
  let path=[[inner,-height/2],[outer,-height/2],[outer,height/2],[inner,height/2],[inner,-height/2]];
  mesh(shape('coil'+outer,()=>new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),64)),mat,x,y,0);
  mesh(shape('coilInside'+inner,()=>new T.CylinderGeometry(inner-.002,inner-.002,height,52,1,true)),metal(0x552512,.02),x,y,0).material.side=T.BackSide
 }

 if(type>=2){
  const sc=type===3,W=sc?5.42:4.65,D=sc?2.62:2.21,H=sc?3.64:3.57,L=H+.14,A=H+1.12,B=A+(sc?1.53:1.13),F=B+1.02;
  const gray=metal(sc?0x6c8297:0x76938f,.19), rim=metal(sc?0x9badbd:0xa3b7b6,.24);
  const body=section('tank',[0,0,0],[W*.27,H*.46,D/2+.58],1);
  box(shade,0,.055,0,W+.09,.14,D+.1,.03);
  for(let s of [-1,1]){
   box(gray,0,H/2,s*(D/2-.044),W,H,.088);
   box(gray,s*(W/2-.044),H/2,0,.088,H,D);
   box(rim,0,H,s*D/2,W+.28,.09,.24);
   box(rim,s*W/2,H,0,.24,.09,D);
   box(dark,0,H+.05,s*D/2,W+.2,.034,.19);
   if(sc){
    let x=s*1.43;
    box(shade,x,-.215,0,.079,.414,3.7);
    for(let j of [-.39,-.035])box(gray,x,j,0,.285,.056,3.7);
   }
  }
  for(let s of [1,-1]){
   let fh=H*(sc?.805:.655),y=H-fh/2-.184;
   if(!sc)section('fins',[0,0,s*.54],[W*.32,y,s*(D/2+.59)],s);
   let n=sc?23:19;
   for(let i=0;i<n;i++){
    let x=(i-(n-1)/2)*(W-.5)/(n-1);
    box(gray,x,y,s*(D/2+.31),.081,fh,.63,.032);
    box(rim,x,y,s*(D/2+.611),.062,fh-.03,.041,.018);
    box(iron,x+.048,y,s*(D/2+.016),.083,fh-.02,.041)
   }
   if(!sc)section('fins',[s*.54,0,0],[s*(W/2+.55),y,0],s);
   for(let j=-4;j<=4;j++){
    box(gray,s*(W/2+.329),y,j*(D-.38)/8,.67,fh,.089,.032);
    box(rim,s*(W/2+.65),y,j*(D-.38)/8,.04,fh-.036,.066)
   }
  }
  if(!sc){
   section('oil',[0,0,0],[1.14,H-.1,.5]);box(fluid,0,H/2,0,W-.21,H-.23,D-.21);
   for(let s of [-1,1]){
    section('wheels',[0,-.52,0],[s*1.32,-.36,1.04],s);
    box(shade,s*1.32,-.08,0,.39,.14,2.77);
    for(let z of [-.94,.94]){
     cylinder(iron,s*1.32,-.35,z,.247,.241,'x');
     for(let q of [-1,1]){box(gray,s*1.32+.16*q,-.23,z,.065,.327,.456);
     cylinder(chrome,s*1.32+.19*q,-.34,z,.084,.082,'x',6)}
    }
    section('tow',[.34*s,-.28,.26],[s*2,-.03,1.1],s);
    loop(iron,s*2,.079,1.18,.109,.044,'z')
   }
  }
  section('lid',[0,B,0],[sc?W/2:-W/2,L,D/2],sc?1:-1);
  box(gray,0,L,0,W+.34,.154,D+.33,.032);
  box(rim,0,L+.074,0,W+.33,.032,D+.32);
  if(sc)for(let s of [-1,1]){
   for(let i=-9;i<=9;i++)cylinder(chrome,i*.276,L+.12,(D/2+.046)*s,.041,.058,'y',6);
   for(let i=-4;i<=4;i++)cylinder(chrome,(W/2+.035)*s,L+.12,i*.272,.043,.058,'y',6)
  }
  const xs=sc?[-1.222,0,1.222]:[-1.27,0,1.27],zs=sc?-.68:.54;
  for(let high of [true,false]){
   let row=high?xs:(sc?[-1.37,-.74,-.11,.52]:[-.99,-.33,.33,.99]),z=high?zs:-zs;
   for(let x of row){
    let f=high?1:.72,y=L+.104,n=high?(sc?10:4):2,a=y+(.27+n*.14)*f;
    section(high?'high':'low',[0,F+(high?.27:.02),z*.44],[x,a-.21,z],high?-1:1);
    cylinder(iron,x,y+.066,z,.245*f,.122);
    cylinder(chrome,x,y+.14,z,.208*f,.048);
    cylinder(porcelain,x,(a+y)/2,z,.126*f,a-y,'y',32,.158*f);
    for(let i=0;i<n;i++){
     let j=y+(.25+i*.14)*f,r=(sc?.218:.25)*f;
     cylinder(porcelain,x,j,z,.125*f,.076*f,'y',32,r);
     loop(porcelain,x,j-.037*f,z,r-.012,.021*f)
    }
    cylinder(gold,x,a,z,.112*f,.104);
    if(high){cylinder(gold,x,a+.132,z,.052,.236);cylinder(chrome,x,a+.146,z,.09,.071,'y',6)}
    else{
     box(gold,x,a+.162,z,.298,.326,.062);
     for(let xx of [-.077,.077])for(let yy of [.1,.24])cylinder(dark,x+xx,a+yy,z,.033,.071,'z',12)
    }
   }
  }
  const tapX=sc?.65:1.74;
  section('tap',[0,B+.59,-.01],[tapX,L+.28,0],1);
  cylinder(shade,tapX,L+.144,0,.181,.095);cylinder(chrome,tapX,L+.22,0,.115,.106,'y',10);box(iron,tapX,L+.31,0,.384,.073,.09);
  for(let x of [-W*.402,W*.402])for(let z of [-.96,.96]){
   section('lug',[Math.sign(x)*.31,B+.32,z*.26],[x,L+.34,z],Math.sign(x));
   loop(gray,x,L+.292,z,.128,.058,'z');box(gray,x,L+.16,z,.376,.142,.11);
  }
  const zf=D/2+.67;
  section('plate',[0,.05,.41],[0,H*.724,zf],1);
  box(chrome,0,H*.724,zf,.834,.63,.061);
  if(sc)face(new T.MeshBasicMaterial({map:plateTex}),0,H*.724,zf+.032,.799,.582);
  section('earth',[.29,.04,.26],[W/2-.04,.205,D/2+.12],1);
  cylinder(chrome,W/2-.052,.205,D/2+.072,.072,.176,'z',6);
  if(sc){
   section('smallBolt',[0,.05,.67],[0,H*.724+.26,zf+.058],1);
   cylinder(chrome,0,H*.724+.257,zf+.08,.045,.091,'z',6);
   section('mark',[0,0,.398],[W/2-.45,.212,D/2+.076],1);
   box(chrome,W/2-.45,.212,D/2+.03,.279,.115,.061);
   section('sample',[.521,0,0],[W/2+.29,.24,1.12],1);
   cylinder(gold,W/2+.156,.243,1.12,.092,.338,'x');cylinder(iron,W/2+.28,.243,1.12,.121,.105,'x',8);
   section('dial',[.35,.07,.42],[1.52,H*.707,zf+.13],1);
   box(gray,1.52,H*.707,zf,.72,.858,.086);cylinder(iron,1.52,H*.707,zf+.077,.344,.166,'z');
   loop(chrome,1.52,H*.707,zf+.161,.326,.034,'z');mesh(new T.CircleGeometry(.307,48),dialMat,1.52,H*.707,zf+.17);
   section('gauge',[-.23,F-.06,.083],[-2.44,L+1.01,0],-1);
   cylinder(gray,-2.44,L+.622,0,.112,1.04);
   for(let y of [.18,1.098])cylinder(chrome,-2.44,L+y,0,.146,.122);
   box(iron,-2.44,L+.633,.099,.104,.7,.041);box(gold,-2.44,L+.543,.123,.066,.494,.017);
   section('gas',[.32,F-.09,0],[2.44,L+.58,.134],1);
   cylinder(chrome,2.44,L+.203,0,.181,.185);box(gray,2.44,L+.463,0,.417,.383,.342,.037);box(shade,2.44,L+.676,0,.481,.081,.381);
   cylinder(gold,2.44,L+.46,.18,.111,.046,'z');
   for(let x of [-2.28,2.28])for(let z of [-.48,.48]){
    const dd=Math.sign(x)*.55;
    section('bolt',[dd,A-.128,0],[x,H-.49,z],Math.sign(x));
    cylinder(chrome,x,H-.42,z,.046,.406);cylinder(iron,x,H-.22,z,.097,.093,'y',6);
    section('nut',[dd,A-.39,0],[x,H-.652,z],Math.sign(x));
    cylinder(chrome,x,H-.658,z,.093,.104,'y',6);
    for(let s of [-1,1]){
     section('washer',[dd,A-.251+s*.099,0],[x,H-.461+s*.153,z],Math.sign(x));
     loop(chrome,x,H-.461+s*.153,z,.08,.022)
    }
   }
  }else{
   section('drain',[-.51,0,0],[-2.55,.285,.91],-1);
   cylinder(gold,-2.49,.285,.91,.115,.415,'x');cylinder(iron,-2.61,.285,.91,.141,.11,'x',8);
   section('pocket',[.17,B+.3,.016],[1.92,L+.223,.376],1);cylinder(chrome,1.92,L-.079,.376,.075,.688);cylinder(gold,1.92,L+.23,.376,.098,.102,'y',6);
   section('stud',[0,B+.252,0],[1.69,L+.173,-.352],1);
   loop(iron,1.69,L+.106,-.352,.143,.027);
   for(let j of [-1,1])cylinder(chrome,1.69+.175*j,L+.183,-.352,.032,.181);
   const x=3.08,y=L+1.063,d=F+.64;
   section('vessel',[.236,d,0],[x,y,1.662],1);
   cylinder(gray,x,y,0,.481,3.28,'z',64);
   for(let s of [-1,1]){
    cylinder(rim,x,y,s*1.64,.496,.056,'z',60);cylinder(gray,x,y,s*1.671,.455,.021,'z',60);
    box(shade,2.62,L+.173,s*.706,1.125,.144,.198);box(gray,x,L+.408,s*.706,.171,.508,.17)
   }
   cylinder(shade,x,y+.515,0,.095,.098,'y',10);
   pipe(gray,.087,[x,y-.402,1],[x,L+.333,1],[2.45,L+.311,1],[2.28,L+.091,1]);
   section('gauge',[.236,d,.287],[x,y,1.77],1);
   cylinder(dark,x,y,1.714,.144,.079,'z');mesh(new T.CircleGeometry(.12,28),dialMat,x,y,1.758);
   section('dryer',[.236,d,-.283],[x,y,-1.79],1);cylinder(chrome,x,y,-1.778,.087,.244,'z')
  }
  // Copper is documented on both sheets. Internal paths and turns are explanatory.
  if(sc){
   section('core',[0,A,-.078],[2.13,2.966,.42],1);
   for(let x of [-1.59,0,1.59]){
    box(iron,x,1.819,0,.573,2.68,.626);
    box(shade,x,1.819,0,.426,2.68,.719)
   }
   for(let y of [.368,3.206]){
    box(iron,0,y,0,4.696,.377,.672);
    for(let j=-7;j<=7;j++)box(j%2?iron:shade,0,y+.195,j*.043,4.664,.019,.034,0);
    for(let s of [-1,1]){
     box(dark,0,y,.375*s,4.883,.316,.112);
     for(let a of [-1,1])box(gray,0,y+.143*a,.444*s,4.906,.046,.191);
     for(let x of [-2.21,-.79,.79,2.21])cylinder(chrome,x,y,.456*s,.071,.089,'z',6)
    }
   }
   for(let hv of [true,false]){
    let row=hv?xs:[-1.37,-.74,-.11,.52],z=hv?zs:-zs;
    section(hv?'hLead':'lLead',[0,A+.17,hv?-.24:.25],[row[0],H-.21,z],hv?-1:1);
    for(let x of row)pipe(cu,hv?.035:.055,[x*1.2,2.827,z*.84],[x*1.2,3.214,z],[x,3.441,z],[x,H+.06,z])
   }
  }
  for(let x of (sc?[-1.59,0,1.59]:[-1.36,0,1.36])){
   let r=sc?.707:.62;
   section('wind',[0,A,sc?.32:0],[x,1.771,r],-1);
   winding(metal(0x7b3009,.045),x,1.777,r,.42,2.178);
   for(let i=0;i<36;i++){
    let y=.718+i*.0605;
    loop(metal(i%6===0?0xa7440b:0xd56518,.063,39),x,y,0,r,.032,'y',52)
   }
   for(let y of [.679,2.871])for(let j=0;j<6;j++)loop(cu,x,y,0,.427+(r-.427)*j/5,.024);
   if(sc){
    section('ins',[0,A,.319],[x,2.936,.692],-1);
    for(let y of [.624,2.934])loop(paper,x,y,0,r-.057,.059);
    for(let i of [-1,1])box(paper,x+i*r*.773,1.776,r*.692,.083,2.24,.028,.006,i*.878)
   }
  }
 }else{
 // Each moving assembly retains its own local origin and its drawing anchor.
 section('tank',[0,0,0],[2.77,2.4,.7],1);
 box(shade,0,.05,0,5.73,.17,2.22,.04);
 for(let side of [-1,1]){
  box(paint,0,1.42,side*1.03,5.61,2.65,.095);
  box(paint,side*2.76,1.42,0,.105,2.65,2.12);
  box(edge,0,2.71,side*1.094,5.91,.09,.16);
  box(edge,side*2.87,2.71,0,.16,.09,2.08);
  box(dark,0,2.765,side*1.09,5.8,.032,.12);
  if(type)for(let y of [.78,1.76]){box(shade,0,y,side*1.1,5.72,.11,.13);box(paint,side*2.83,y,0,.12,.11,2.28)}
 }
 for(let x of [-2.67,2.67])for(let z of [-1.08,1.08])box(edge,x,1.4,z,.13,2.52,.06)
 section('oil',[0,0,0],[1.8,2.48,.6]);box(fluid,0,1.32,0,5.32,2.36,1.9,.06);
 for(let s of [1,-1]){
  if(!type){
   section('fins',[0,0,s*.58],[s*1.55,1.32,s*1.63],1);
   for(let k=-16;k<=16;k++){
    if(Math.abs(k)<3&&s===1)continue;
    let x=k*.155;
    box(shade,x,1.4,s*1.092,.15,2.36,.055);
    box(paint,x,1.4,s*1.36,.073,2.31,.56,.025);
    box(edge,x,1.4,s*1.628,.059,2.28,.03);
   }
   section('fins',[s*.62,0,0],[s*3.31,1.1,0],s);
   for(let k=-5;k<=5;k++){box(paint,3.07*s,1.39,k*.166,.53,2.31,.082,.024);box(edge,3.33*s,1.39,k*.166,.03,2.28,.06)}
  }else for(let x of [1.44,-1.44]){
   section('radiator',[.44*Math.sign(x),0,s*.7],[x,1.3,s*3.08],Math.sign(x));
   for(let y of [.24,2.51]){
    cylinder(shade,x,y,2.1*s,.12,2.16,'z');cylinder(edge,x,y,3.21*s,.155,.08,'z');
    cylinder(chrome,x,y,1.22*s,.18,.12,'z')
   }
   for(let j=0;j<13;j++){
    let z=s*(1.4+j*.139);box(paint,x,1.365,z,1.68,2.19,.075,.022);
    for(let dx of [-.78,0,.78])box(edge,x+dx,1.365,z,.064,2.12,.101)
   }
  }
 }
 for(let x of [-1.94,1.94]){
  section('wheels',[0,-.53,0],[x,-.24,.93],Math.sign(x));
  box(shade,x,-.092,0,.35,.15,2.64);
  for(let s of [-1,1]){
   cylinder(iron,x,-.306,s*1.02,.213,.23,'x');
   for(let a of [-1,1]){
    box(paint,x+.132*a,-.205,s*1.02,.05,.29,.43);
    cylinder(chrome,x+.17*a,-.31,s*1.02,.072,.056,'x',6)
   }
  }
 }
 section('plate',[0,.08,.58],[0,1.6,1.16]);
 box(chrome,0,1.6,1.13,.73,.545,.046);
 face(new T.MeshBasicMaterial({map:plateTex}),0,1.6,1.156,.694,.5);
 for(let s of [1,-1]){
  section('earth',[s*.68,0,.17],[s*2.83,.32,.94],s);
  box(shade,s*2.83,.32,.94,.15,.18,.2);cylinder(gold,s*2.94,.32,.94,.087,.12,'x',6)
 }
 section('drain',[-.74,-.2,0],[-3.05,.27,.72],-1);
 cylinder(shade,-3,.27,.72,.09,.45,'x');cylinder(gold,-3.16,.27,.72,.127,.15,'x',8);cylinder(chrome,-3.08,.42,.72,.04,.2);box(red,-3.07,.54,.72,.35,.047,.075);
 section('lid',[0,lift,0],[type?2.61:-2.61,cover,1.15],type?1:-1);
 box(paint,0,cover,0,5.95,.126,2.38,.04);box(shade,0,cover-.066,0,5.9,.032,2.32);
 for(let s of [-1,1]){
  for(let k=-10;k<=10;k++)cylinder(chrome,k*.278,2.924,s*1.1,.046,.067,'y',6);
  for(let k=-3;k<=3;k++)cylinder(chrome,2.85*s,2.924,k*.272,.046,.067,'y',6);
  section('lug',[s*.29,lift+.18,0],[s*2.51,3.18,0],s);
  loop(shade,s*2.51,3.11,0,.136,.062,'z');box(shade,s*2.51,2.977,0,.395,.167,.113);
  g=nodes.lid
 }
 for(let hi of [true,false]){
  let xs=hi?[-1.19,0,1.19]:[-1.54,-.52,.52,1.54],z=hi?.58:-.55;
  for(let x of xs){
   let f=hi?1:.69,y=2.925,dy=up+(hi?0:.12),dx=hi?-.23:-.3;
   section('gasket',[dx,lift+.32,hi?.15:-.15],[x,y,z],-1);
   loop(rubber,x,y,z,.188*f,.035*f);
   section(hi?'high':'low',[dx,dy,hi?.24:-.33],[x,y+.84*f,z+.14],hi?-1:1);
   cylinder(chrome,x,y+.056*f,z,.219*f,.105*f);
   for(let j=0;j<4;j++)cylinder(dark,x+Math.sin(j*pi/2)*.176*f,y+.13*f,z+Math.cos(j*pi/2)*.176*f,.029*f,.06*f,'y',6);
   let n=hi?6:3,top=y+(.21+n*.169)*f;
   cylinder(porcelain,x,(top+y)/2,z,.116*f,top-y,'y',36,.158*f);
   for(let i=0;i<n;i++){
    let a=y+(.242+i*.169)*f,r=(.234-i*.006)*f;
    cylinder(porcelain,x,a,z,.123*f,.078*f,'y',36,r);loop(porcelain,x,a-.037*f,z,r-.015*f,.022*f)
   }
   cylinder(chrome,x,top,z,.139*f,.113*f);
   cylinder(gold,x,top+.173*f,z,.058*f,.29*f);
   for(let j=0;j<2;j++)cylinder(gold,x,top+(.101+j*.121)*f,z,.099*f,.066*f,'y',6);
   if(hi){
    section('horn',[dx+.14,dy,.24],[x+.31,top,z],1);
    pipe(chrome,.022,[x,y+.09,z],[x+.29,y+.14,z],[x+.337,y+.25,z],[x+.337,y+.47,z]);
    pipe(chrome,.022,[x,top,z],[x+.292,top+.02,z],[x+.34,top-.045,z],[x+.34,top-.29,z])
   }
  }
 }
 section('tap',[-.27,lift+.33,.22],[-2.05,3.15,.61],-1);
 cylinder(iron,-2.05,2.94,.61,.158,.095);cylinder(gold,-2.05,3.05,.61,.103,.151,'y',8);box(dark,-2.0,3.156,.61,.325,.066,.085);
 cylinder(paper,-2.05,2.49,.61,.084,.69);
 for(let i=0;i<5;i++)cylinder(cu,-2.05,2.18+i*.061,.61,.123,.033);
 section('pocket',[-.3,lift+.15,0],[-2.45,2.94,-.58],-1);
 cylinder(gold,-2.45,2.735,-.58,.065,.46);cylinder(chrome,-2.45,2.94,-.58,.117,.09,'y',6);
 section('dial',[-.38,up,0],[-2.45,3.36,-.4],-1);
 cylinder(chrome,-2.45,3.11,-.58,.03,.309);
 cylinder(iron,-2.45,3.39,-.58,.206,.125,'z');loop(chrome,-2.45,3.39,-.51,.192,.022,'z');
 mesh(new T.CircleGeometry(.179,40),dialMat,-2.45,3.39,-.508);
 if(!type){
  let x=2.73,y=4.65,d=up+.56;
  section('vessel',[.48,d,0],[x,y,1.8],1);
  cylinder(paint,x,y,0,.598,3.56,'z',64);
  for(let s of [1,-1]){
   cylinder(edge,x,y,s*1.78,.61,.059,'z',64);
   cylinder(paint,x,y,s*1.817,.55,.027,'z',64);
   loop(shade,x,y,s*1.674,.592,.02,'z');
   box(shade,x,3.5,s*.73,.132,1.19,.142);
   box(paint,x,3.99,s*.73,.78,.17,.15);
   box(shade,x,2.97,s*.73,.48,.117,.31);
   for(let a=0;a<10;a++)cylinder(chrome,x+Math.sin(a*.2*pi)*.572,y+Math.cos(a*.2*pi)*.572,s*1.817,.025,.034,'z',6)
  }
  cylinder(shade,x,5.279,0,.08,.123,'y',8);
  pipe(shade,.054,[x,4.14,0],[x,3.74,0],[2.11,3.65,0],[2.04,3.46,0],[2.04,2.9,0]);
  section('gauge',[.48,d,.39],[x,y,1.91],1);
  cylinder(iron,x,y,1.885,.172,.1,'z');loop(chrome,x,y,1.941,.16,.023,'z');
  mesh(new T.CircleGeometry(.149,40),dialMat,x,y,1.945);
  section('breath',[.21,d,-.54],[x-.54,4.48,-1.98],1);
  pipe(shade,.042,[x,4.88,-1.81],[x,4.88,-2],[x-.52,4.88,-2],[x-.52,4.71,-2]);
  cylinder(metal(0xb48039),x-.52,4.45,-2,.113,.488);
  for(let q of [4.17,4.71])cylinder(shade,x-.52,q,-2,.144,.105);
  section('relay',[-.08,d-.21,.29],[2.18,3.7,.14],1);
  box(shade,2.307,3.687,0,.387,.31,.302,.04);
  for(let s of [-1,1])cylinder(chrome,2.307+s*.21,3.69,0,.19,.071,'x');
  box(gold,2.309,3.69,.16,.21,.131,.024);box(iron,2.32,3.9,0,.27,.139,.21)
 }
 // The stacked core and concentric coils separate further during inspection.
 let active=3.87;
 section('core',[0,active,0],[1.84,2.437,.28],1);
 for(let x of [-1.69,0,1.69]){
  box(iron,x,1.39,0,.59,2.19,.58);
  box(dark,x,1.39,0,.434,2.19,.717);
 }
 for(let y of [.32,2.441]){
  box(iron,0,y,0,4.81,.306,.614);
  for(let i=-6;i<=6;i++)box(i%2?shade:iron,0,y+.155,i*.046,4.75,.012,.032,0);
 }
 section('clamps',[0,active,0],[-1.86,2.47,.43],-1);
 for(let s of [-1,1]){
  for(let y of [.316,2.437]){
   box(dark,0,y,s*.351,5.029,.282,.085);
   for(let t of [-1,1])box(shade,0,y+.128*t,s*.42,5.029,.043,.208);
   for(let k=-3;k<=3;k++)cylinder(chrome,k*.75,y,s*.41,.054,.074,'z',6)
  }
  for(let x of [-2.34,-.84,.84,2.34]){
   cylinder(chrome,x,1.39,s*.45,.028,2.508);
   for(let y of [.159,2.619])cylinder(chrome,x,y,s*.45,.066,.084,'y',6)
  }
 }
 for(let x of [-1.69,0,1.69]){
  section('lv',[0,active+.26,-.16],[x,2.252,.459],-1);
  winding(foil,x,1.379,.532,.414,1.65);
  for(let j=0;j<10;j++)loop(j%2?cu:foil,x,2.198,0,.399+j*.014,.009);
  for(let s of [-1,1])box(foil,x+s*.33,2.265,-.27,.109,.334,.05);
  section('hv',[0,active-.06,.38],[x,1.19,.734],-1);
  winding(metal(0x88320b,.04),x,1.37,.699,.564,1.59);
  for(let k=0;k<32;k++){
   let y=.614+k*.049;
   loop(k%8===0?gold:metal(0xc4601d,.09,47),x,y,0,.702,.025);
   if(!(k%8))loop(paper,x,y+.029,0,.701,.009)
  }
  for(let r of [.599,.651,.706])loop(cu,x,2.155,0,r,.022);
  for(let a of [-.98,.98]){
   box(paper,x+Math.sin(a)*.711,1.368,Math.cos(a)*.711,.068,1.59,.029,.007,a)
  }
  section('braces',[0,active,.24],[x,2.218,.62],1);
  for(let y of [.53,2.223]){
   loop(paper,x,y,0,.64,.048);
   for(let a=0;a<8;a++)box(paper,x+.56*Math.sin(a*pi/4),y,.56*Math.cos(a*pi/4),.093,.103,.392,.01,a*pi/4)
  }
 }
 }
 // Batch identical materials for the GPU, retaining independent picking groups.
 for(let a of all){
  let sets=new Map();
  for(let m of a.children){if(!sets.has(m.material))sets.set(m.material,[]);sets.get(m.material).push(m)}
  for(let [mat,ms] of sets){
   if(ms.length<2)continue;
   let pos=[],nor=[],index=[],offset=0;
   for(let m of ms){
    m.updateMatrix();let geo=m.geometry.clone().applyMatrix4(m.matrix),p=geo.attributes.position;
    // Large spread arguments can exceed the JavaScript call-stack limit on phones.
    for(const value of p.array)pos.push(value);
    for(const value of geo.attributes.normal.array)nor.push(value);
    if(geo.index)for(let j of geo.index.array)index.push(offset+j);else for(let j=0;j<p.count;j++)index.push(offset+j);
    offset+=p.count;a.remove(m)
   }
   let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setIndex(index);
   a.add(new T.Mesh(geo,mat))
  }
  a.traverse(m=>m.part=a.userData.id)
 }
 let guides=new T.Group();
 for(let x of [-2.67,2.67])for(let z of [-.91,.91]){
  let line=new T.Line(new T.BufferGeometry().setFromPoints([new V(x*(type===2?.78:.925),type>=2?3.7:2.8,z),new V(x*(type===2?.78:.925),type>=2?(type===3?9.92:9.36):2.8+lift,z)]),new T.LineDashedMaterial({color:0x728db4,transparent:true,opacity:.58,dashSize:.093,gapSize:.09}));line.computeLineDistances();guides.add(line)
 }
 root.add(guides);
 return {root,all,groups,nodes,guides}
}
