const directory=[
 ['SCOTECH','China','Ethiopian delivery','SCOTECH supplied a 1,600 kVA, 33/0.4 kV unit for a factory substation in Ethiopia in 2022. The schedule identifies 21 installed items.','Request the drawing revision and spare-parts schedule for the S-M-1600.','scotech','info@scotech.com'],
 ['Gritti','Italy','Voltage reference','The ECO-DESIGN 15 kV sheet includes a 315 kVA copper-wound transformer and an equipment list. Ethiopian supply is unverified.','Ask for a 15 kV drawing specific to the site conditions and mounting arrangement.','gritti','info@grittielettrotecnica.it'],
 ['TRAFOTECH','Ethiopia','Local manufacturing','EGYTRAFO lists a Mekelle operation making oil transformers up to 5 MVA and 33 kV. It also describes repair work on other makes.','Check local repair scope, authorized service and parts availability.','factory','Manufacturer contact'],
 ['DENKA','Ethiopia','Local manufacturing','Its Ethiopian facility produces oil distribution transformers. The product range includes sealed and conservator types.','Ask for the matching general arrangement, test reports and local support terms.','local','info@denkaplc.com','denka'],
 ['Jiangsu Yuantong','China','Ethiopian delivery','The manufacturer reports exporting 150 complete 33/0.4 kV distribution transformers to Ethiopia, rated from 1,250 to 6,300 kVA.','Request project references for the capacity in your tender.','yuantong','tomhardy@jsytelectric.com'],
 ['Wenzhou Nile','China','Ethiopian bid','The S11 15 kV series page names the Ethiopian Electrification Program bid. A bid listing alone cannot establish a delivery.','Request an approved 315 kVA drawing and proof of acceptance.','nile','wzebl@wzebl.com'],
 ['Astor Enerji','Türkiye','Supplier lead','Distribution transformer manufacturer with a factory contact in Ankara. An Ethiopian delivery has not been verified here.','Ask the export team about agency terms and African project references.','astor','+90 312 267 01 56'],
 ['Shilchar Technologies','India','Supplier lead','The Gujarat manufacturer offers power and distribution transformers. Its Ethiopian track record needs confirmation.','Check the requested voltage, delivery window and after-sales arrangement.','india','Contact office'],
 ['MBT','Vietnam','Supplier lead','Vietnamese transformer supplier with a published contact office. Ethiopian delivery and local representation remain unverified.','Request references in comparable markets and the proposed technical support plan.','mbt','info@mbt.vn']
];
const caption=(s)=>'<div class="eyebrow"><span></span>'+s+'</div>';
const title=(a,b,c)=>caption(a)+'<h1>'+b+'</h1><p class="lede">'+c+'</p>';
function downloadRegister(){
 const a=catalogues[type], rows=[['Manufacturer','Reference model','Scope','Component','Evidence','Installed qty if listed','Function','Part sources','Replacement status']];
 for(let id of layouts[type]){
  let p=byType[type][id],num=type<2?drawings[type].indexOf(id)+1:0;
  const refs=p.refs.filter(k=>k!=='drawing');if(num)refs.unshift('drawing');
  rows.push([a.brand,a.model,a.scope,p.name,p.evidence||(num?'Drawing item '+num:'Family construction notes'),p.qty||'',p.brief,refs.map(k=>sources[k][1]).join(' | '),'Verify by serial number with manufacturer'])
 }
 let file=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 let aLink=document.createElement('a');aLink.href=URL.createObjectURL(new Blob(['\uFEFF'+file],{type:'text/csv;charset=utf-8'}));aLink.download=a.brand+'-'+a.title.replaceAll(' ','-')+'-components.csv';aLink.click();setTimeout(()=>URL.revokeObjectURL(aLink.href),2500)
}
function suppliers(){
 const area=$('#extra');
 area.innerHTML=title('Supplier directory','Find a manufacturing partner','Compare documented Ethiopian projects, local production and international leads. Contact links go directly to the companies.')+
 '<div class="tabs">'+['All suppliers','Ethiopian delivery','Local manufacturing','International leads'].map((s,i)=>'<button aria-pressed="'+(!i)+'" data-filter="'+i+'">'+s+'</button>').join('')+'</div><div id="companies"></div><p class="note">A project reference does not establish current stock, authorization or eligibility for a contract. Confirm these with the manufacturer.</p>';
 directoryRows(0)
}
function directoryRows(n){
 $$('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
 $('#companies').innerHTML=directory.filter(r=>!n||(n===1?r[2]==='Ethiopian delivery':n===2?r[1]==='Ethiopia':r[2]!=='Ethiopian delivery'&&r[1]!=='Ethiopia')).map(([name,country,status,bio,ask,key,contact,contactKey])=>{
 let href=contact.includes('@')?'mailto:'+contact:contact[0]==='+'?'tel:'+contact.replaceAll(' ',''):sources[contactKey||key][1];
 return '<div class="supplier"><div><small>'+country+'</small><h3>'+name+'</h3><span>'+status+'</span></div><div><p>'+bio+'</p><b>'+ask+'</b></div><div><a href="'+href+'">'+contact+'</a>'+link(key,'Manufacturer source')+'</div></div>'
 }).join('')
}
let requested='',quoteModel=3;
function tenders(){
 $('#extra').innerHTML=title('Procurement','Tender guide','Prepare a supplier enquiry for a public or industrial project. Adapt this working list to the buyer’s actual tender documents.')+
 '<div class="columns"><div class="steps"><h2>Supplier checks</h2><p>Mark each item as the manufacturer supplies evidence.</p>'+
 ['Match the bid voltage, kVA, frequency and vector group to the offered model.','Obtain the signed drawing, revision and guaranteed technical particulars.','Check factory test reports and references from comparable installations.','Confirm local representation, manufacturer authorization and warranty coverage.','Request a serial-specific spare parts list, quantities and lead times.','Compare delivery terms, quotation validity, exclusions and local service.'].map((s,i)=>'<label><input type="checkbox" data-check="'+i+'"><span>'+s+'</span></label>').join('')+
 '<div id="progress"></div><p>For an example of local purchasing, see the '+link('eeu','EEU contract announcement')+'. It identifies domestic suppliers of compact and distribution transformers.</p></div>'+
 '<form id="request"><h2>Build an enquiry</h2><p>Create an editable request for your supplier. Nothing is sent automatically.</p>'+
 '<label>Transformer<select id="unit">'+[3,2,0,1].map(t=>'<option value="'+t+'">'+catalogues[t].brand+' · '+catalogues[t].title+' · '+catalogues[t].sub+'</option>').join('')+'</select></label>'+
 '<label>Request<select id="item"></select></label><label>Serial number or tender reference<input id="serial" maxlength="110" placeholder="Optional"></label><label>Quantity<input type="number" id="quantity" min="1" step="1" value="1" required></label><label>Enquiry text<textarea id="draft" rows="10"></textarea></label><button class="primary">Download enquiry</button></form></div>';
 const unit=$('#unit'),item=$('#item');
 function choices(){
  const t=+unit.value;
  item.innerHTML='<option value="unit">Complete transformer</option><option value="all">Approved spare parts schedule</option>'+layouts[t].map(id=>'<option value="'+id+'">'+byType[t][id].name+'</option>').join('')
 }
 unit.value=quoteModel;choices();item.value=requested||'unit';
 function compose(){
  let t=+unit.value,a=catalogues[t],p=byType[t][item.value],ref=$('#serial').value.trim();
  let req=p?'replacement compatibility for '+p.name+(p.evidence?' ('+p.evidence+')':''):item.value==='all'?'the approved spare parts schedule':'a complete transformer';
  $('#draft').value=['Dear Sales and Engineering Team,','','Please confirm '+req+' for an Ethiopian project.','Reference design — '+a.brand+' '+a.model+', '+a.title+', '+a.sub+'.','Serial or tender reference — '+(ref||'to be confirmed')+'.','Requested quantity — '+($('#quantity').value||'to be confirmed')+'.','','Please supply the approved drawing with its revision, technical data and test documentation.',item.value==='unit'?'Please include manufacturer authorization options, comparable delivery references and local service arrangements.':'Please confirm the applicable unit serial range, official replacement codes, quantities per unit and any superseded items. Identify any additional data required to confirm fit.','Please quote price, delivery terms, lead time, offer validity and warranty.','','Thank you.'].join('\n')
 }
 compose();unit.onchange=()=>{choices();compose()};item.onchange=compose;
 $('#serial').oninput=$('#quantity').oninput=compose;
 $('#request').onsubmit=e=>{e.preventDefault();let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#draft').value],{type:'text/plain;charset=utf-8'}));a.download='Transformer-enquiry-'+catalogues[unit.value].brand+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 const checks=$$('[data-check]');
 function progress(){$('#progress').textContent=checks.filter(b=>b.checked).length+' of 6 checks complete'}
 checks.forEach((b,i)=>{try{b.checked=localStorage.getItem('atlas-check-'+i)==='1'}catch{}b.onchange=()=>{progress();try{localStorage.setItem('atlas-check-'+i,b.checked?'1':'0')}catch{}}});progress()
}
function about(){
 $('#extra').innerHTML=title('About the atlas','Where the data comes from','Transformer Atlas is an independent visual guide to distribution equipment and supplier research for Ethiopian projects.')+
 '<div class="columns"><div class="steps"><h2>Reading the models</h2><p>Use the explorer to rotate a transformer, move the layers apart and open a component card. Each card links to evidence for its identity or function.</p>'+
 '<h3>15 kV · Voltage reference</h3><p>The '+link('gritti','Gritti 15 kV sheet')+' supplies a front and end elevation, a 315 kVA rating row and an equipment list. The depicted conservator variant is a reference for the voltage class. Its sale or installation in Ethiopia has not been established.</p>'+
 '<h3>33 kV · Ethiopian delivery</h3><p>The '+link('scotech','SCOTECH project record')+' describes a 2022 delivery to an Ethiopian factory. The model follows all 21 entries on the transformer drawing. The copper windings are an additional view supported by the construction notes.</p>'+
 '<h3>Family drawings</h3><p>Two '+link('drawing','EGYTRAFO catalogue examples')+' explain the differences between conservator and hermetic construction. They have no assigned network voltage. The group describes its factory in '+link('factory','Mekelle')+'.</p></div>'+
 '<div class="steps"><h2>What is verified</h2><p>Item numbers identify installed parts on a drawing. Only a manufacturer’s approved spares schedule can establish a replacement code and compatibility for a specific unit.</p><p>Geometry, colours, spacing, internal layouts and fasteners are simplified for teaching. Movement is illustrative. This guide cannot establish electrical clearances or provide instructions for disassembly or field service.</p>'+
 '<h3>Primary documents</h3><div class="docs">'+['grid','gritti','scofig','scotech','scoBuild','drawing','fit','service','eeu'].map(k=>link(k)).join('')+'</div></div></div>'
}
function route(){
 const [name,arg]=location.hash.slice(1).split('/');
 const page=['explorer','suppliers','tenders','about'].includes(name)?name:'home';
 const home=page==='home',explorer=page==='explorer';
 document.body.className=page;
 $('#hamburger').setAttribute('aria-expanded',false);
 $('#nav').classList.remove('visible');
 document.title=(home?'Ethiopia':$('#nav a[href="#'+page+'"]').textContent)+' | Transformer Atlas';
 $$('#nav a').forEach(a=>a.classList.toggle('here',a.hash==='#'+page));
 $('#workbench').hidden=!explorer;
 $('#landing').hidden=!home;
 $('#extra').hidden=home||explorer;
 $('footer').hidden=explorer;
 menu(false);view.classList.remove('large');fullIcon();
 landing.setActive(home);
 if(explorer){
  const t=arg!==undefined&&/^[0-3]$/.test(arg)?+arg:model?type:3;
  if(!model||type!==t)change(t);else thumbnails();
  if(!selected&&!spares)list.scrollTop=0;
  resize();
 }else if(page==='suppliers')suppliers();else if(page==='tenders')tenders();else if(page==='about')about();
 if(home&&['grid','models'].includes(name))$('#'+name).scrollIntoView();
 else window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
 let btn=e.target.closest('button');
 if(btn?.id==='hamburger')btn.setAttribute('aria-expanded',$('#nav').classList.toggle('visible'));
 else if(!e.target.closest('#nav')||e.target.closest('a')){$('#nav').classList.remove('visible');$('#hamburger').setAttribute('aria-expanded',false)}
 if(btn?.dataset.filter!==undefined)directoryRows(+btn.dataset.filter);
 if(btn?.dataset.ask){requested=btn.dataset.ask;quoteModel=type;location.hash='tenders'}
 if(e.target.closest('a[href="#tenders"]')){requested='';quoteModel=model?type:3}
});
window.addEventListener('hashchange',()=>route());route()
