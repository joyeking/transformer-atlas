const pdf='https://egytrafo.com/wp-content/uploads/2025/01/Oil-Transformers-Catalogue.pdf#page=';
const sources={
factory:['EGYTRAFO · TRAFOTECH in Mekelle','https://egytrafo.com/trafotech/'],
client:['EGYTRAFO · Customer profile, slide 22','https://egytrafo.com/wp-content/uploads/2025/03/EGYTRAFO-Group-F-1.pdf#page=22'],
local:['DENKA · Ethiopian manufacturing','https://www.denkaplc.com/'],
grid:['JICA · Addis Ababa survey, p. 38','https://openjicareport.jica.go.jp/pdf/12291555_01.pdf#page=45'],
nile:['Wenzhou Nile · S11 series for ELEAP','https://www.nile-electric.com/Catalogue/product-5.html'],
yeeg:['YEEG · Ethiopian utility project','https://yeegtransformer.com/project/2000-kva-33-0-4-kv-distribution-transformer-for-ethiopia-utility-project/'],
drawing:['EGYTRAFO · Assembly drawings',pdf+9],
core:['EGYTRAFO · Core construction',pdf+4],
coil:['EGYTRAFO · Windings and tank',pdf+5],
tank:['EGYTRAFO · Oil and bushings',pdf+6],
fit:['EGYTRAFO · Standard and optional fittings',pdf+7],
service:['EGYTRAFO · Service and replacements','https://egytrafo.com/services-2/'],
klr:['KLR · Spare parts supply','https://klrtransformers.com/service-capability/'],
induction:['DENKA · Winding and induction','https://www.denkaplc.com/production/'],
protect:['ELTAŞ · Accessories and functions','https://www.eltas.com.tr/en/products/1007/product-groups/1005/oil-%C4%B1mmersed-distribution-medium-power-transformers.aspx'],
horn:['Moser Glaser · Arcing horns','https://www.drilco.net/wp-content/uploads/2019/11/Moser-Glaser-transformer-bushings-RIP-DTOI.pdf#page=8'],
safety:['SGB-SMIT · Distribution transformer instructions','https://www.sgb-smit.com/fileadmin/user_upload/Produkte/OElverteiltransformatoren/Operating-Instruction_B2021_DT_en.pdf']
};
Object.assign(sources,{
 gritti:['Gritti · ECO-DESIGN 15,000 V drawing and equipment sheet','https://grittielettrotecnica.it/pdf-GrittiElettrotecnica/trasformatore-Ecodesign-in-Olio-V15000.pdf'],
 scotech:['SCOTECH · S-M-1600 project specifications','https://www.scotech-electrical.com/transformer/prefabricated-transformer/1600-kva-33kv-prefabricated-transformer.html'],
 scofig:['SCOTECH · Transformer drawing and item table','https://www.scotech.com/uploads/42083/products/p20241230151027b4e9f.jpg?size=831x0'],
 scoBuild:['SCOTECH · Ethiopian project and construction','https://www.scotech.com/distribution-transformer/compact-substation/case220060101-1600kva-33kv-ethiopia-2022.html'],
 yuantong:['Yuantong · Ethiopia export case','https://yuantongelectric.com/portfolios/ethiopia-transformers-export/'],
 eeu:['EEU · Domestic procurement announcement','https://www.eeu.gov.et/news/detail/551?lang=en'],
 denka:['DENKA · Manufacturing in Gelan','https://www.denkaplc.com/production/'],
 astor:['Astor · Contact offices','https://astoras.com.tr/en/contact/'],
 india:['Shilchar · Contact office','https://shilchar.com/power/contact-us'],
 mbt:['MBT · Contact office','https://mbt.com.vn/lien-he/']
});
const link=(id,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+sources[id][1]+'">'+(name||sources[id][0])+'</a>';
const parts={};
function part(id,name,brief,detail,refs,spare='',short=name){
 parts[id]={id,name,brief,detail,refs:refs.split(' '),spare,short}
}
part('vessel','Conservator tank','Takes up changes in oil volume as the transformer heats and cools.','The cylindrical reservoir sits above the main tank. As warm oil expands, some of it moves into the reservoir. On cooling, the oil returns. The level indicator and breather serve this changing volume.','coil drawing','Conservator tank');
part('high','HV bushings','Carry high-voltage connections through the grounded cover.','Each terminal passes through a glazed porcelain insulator that keeps the live conductor separate from the steel cover. EGYTRAFO specifies brown porcelain, a synthetic rubber seal and a steel arcing horn on the high-voltage side.','tank drawing safety','High-voltage bushing');
part('low','LV bushings','Insulate the low-voltage output terminals from the tank.','These shorter porcelain fittings bring the low-voltage winding connections through the cover. The drawing shows four terminals. EGYTRAFO selects bushings for both voltage and current, so appearance alone cannot establish a match.','drawing tank','Low-voltage bushing');
part('lid','Tank cover','Closes the oil tank and supports the terminal fittings.','A bolted steel cover spans the tank opening. Holes carry the bushings and the tap switch drive. The cover also carries lifting lugs. The illustrated bolt spacing is schematic.','coil drawing');
part('core','Magnetic core','Guides magnetic flux between the two winding systems.','Alternating current in the primary winding sets up a changing magnetic field. The core carries this flux through the secondary winding, inducing voltage. Overlapping sheets of grain-oriented silicon steel limit core losses and noise.','core induction');
part('hv','HV windings','Form the outer coils on the high-voltage side.','In step-down service the supply energizes these coils. EGYTRAFO describes disc or crossover windings with cooling passages between layers. The wire may be copper or aluminium. Taps near the middle change the active turn count. The model exposes the conductors for clarity.','coil induction');
part('lv','LV windings','Deliver the lower voltage induced in the inner coils.','The low-voltage winding sits between the core and the high-voltage winding. The catalogue specifies a multilayer wire winding up to 200 kVA and cylindrical copper foil above 200 through 3,000 kVA. A foil example is shown.','coil induction');
part('braces','Winding supports','Brace the coils against forces during a short circuit.','Rings, blocks and strips hold the windings relative to one another and to the core. Space between the supports lets oil circulate so heat can leave the winding surfaces.','coil');
part('clamps','Core clamps & tie rods','Hold the laminated core together at the top and bottom.','Steel channels grip the upper and lower yokes, the crosspieces of the core. Rods connect the channels to secure the magnetic assembly. The section view simplifies the overlapping sheets.','core','','Core clamps');
part('tank','Main tank','Houses the core and coils in insulating oil.','The tank has a rigid base and welded steel walls. EGYTRAFO checks for leaks before fitting the bolted cover. In the exploded view the active assembly has been raised clear of the tank.','coil tank');
part('fins','Corrugated walls','Release heat through folded steel cooling surfaces.','Folds increase the area exposed to air. The corrugations form part of the tank wall. They separate here to show the construction. The overhead conservator accommodates the change in oil volume in this design.','coil drawing protect','','Cooling fins');
part('radiator','Radiator banks','Transfer heat from the oil to the surrounding air.','Each bank has thin cooling panels between two headers connected to the tank. The upper and lower connections allow oil to circulate through a large cooling surface. The four banks follow the hermetic drawing.','coil drawing','Radiator assembly','Radiators');
part('oil','Mineral oil','Insulates live parts and carries heat to the tank walls.','Oil fills the spaces around the core and coils. It provides electrical insulation and transports heat to the cooling surfaces. The manufacturer fills under vacuum to reduce trapped air. The blue volume is a visual aid and appears when selected.','tank induction','Transformer oil');
part('tap','Off-circuit tap changer','Adjusts the voltage ratio by selecting winding taps.','A cover-mounted handle connects to a switch on the high-voltage winding. Changing the connection changes the effective number of turns. This off-circuit design requires a de-energized transformer. The actual positions are unit-specific.','coil safety','Off-circuit tap changer','Tap changer');
part('horn','Arcing horns','Provide a flashover path away from the porcelain.','These mild-steel fittings project beyond the high-voltage bushing. Their air gap directs an external arc away from the insulator, helping limit surface damage. Gap dimensions are omitted.','tank horn');
part('gasket','Bushing gaskets','Seal the joint between each insulator and the cover.','A synthetic rubber gasket sits at the bushing base. It closes the oil leakage path between the porcelain assembly and the tank. Replacement dimensions depend on the actual bushing flange.','tank','Gaskets and sealing sets','Gaskets');
part('dial','Oil thermometer','Displays oil temperature on a dial above the cover.','A sensing element sits in the thermometer pocket. The dial gives a local temperature reading. EGYTRAFO lists the dial type as standard and a contact thermometer separately as an option.','fit protect','Oil temperature indicator','Thermometer');
part('pocket','Thermometer pocket','Holds the thermometer sensor in the oil region.','The metal pocket projects into the tank through the cover. Oil transfers heat through its wall to the sensing element. The gauge and its pocket are separate parts.','drawing protect');
part('gauge','Oil level indicator','Shows the oil level in the conservator.','The indicator on the end of the reservoir provides a local reading as the oil expands or contracts. The drawing does not specify a switch arrangement or alarm settings.','drawing fit protect','Oil level indicator','Oil level');
part('breath','Dehydrating breather','Dries air drawn into the conservator as oil cools.','When the oil contracts, air enters through a silica gel bed. The drying medium captures moisture from this incoming air, helping keep water out of the insulating oil.','fit protect','Silica gel breather','Breather');
part('relay','Buchholz relay','Detects gas from internal faults in an oil-filled transformer.','Gas from a developing fault collects in this relay between the tank and conservator. Float contacts can signal a fault. EGYTRAFO illustrates it in the assembly but lists the double-float version as optional.','drawing fit protect','Buchholz relay','Buchholz relay');
part('lug','Lifting lugs','Provide attachment points for lifting the transformer.','The manufacturer places lifting eyes on the cover. Their reinforced openings distinguish them from terminal hardware. The illustration does not define working loads or a rigging procedure.','coil drawing safety');
part('plate','Rating plate','Identifies the unit and records its electrical ratings.','The rating and diagram plate links a physical transformer to its operating data and connection diagram. Use the actual unit plate for a parts enquiry. The rendered plate carries no serial or electrical ratings.','fit drawing');
part('earth','Earthing terminals','Connect the metal tank to the grounding system.','The terminals on the sides provide a connection between the steel enclosure and protective earth. They are separate from the insulated terminals that carry winding current.','coil safety');
part('drain','Oil drain valve','Provides a low outlet for removing transformer oil.','The valve at the bottom of the tank provides an oil outlet for service work. The distribution transformer instructions also describe obtaining an oil sample at the drain.','fit drawing safety','Drain valve','Drain valve');
part('wheels','Rollers','Support the base and allow the unit to be moved.','The wheel assemblies beneath the tank support movement along a suitable mounting surface. Both EGYTRAFO drawings show rollers. Track spacing and capacity depend on the unit.','drawing fit','','Rollers');
const layouts=[
'vessel high low lid core hv lv fins tank oil tap horn gasket dial pocket gauge breath relay clamps braces lug plate earth drain wheels',
'high low radiator lid core hv lv tank oil tap horn gasket dial pocket clamps braces lug plate earth drain wheels'
].map(s=>s.split(' '));
const callouts=[
'vessel high lid hv fins wheels','high low lid hv radiator tank'
].map(s=>s.split(' '));
const sections={
country:['Transformers in Ethiopia',`
<h3>Distribution networks</h3>
<p>The ${link('grid','JICA survey of Addis Ababa')} found that 200–315 kVA transformers predominated in the area surveyed. The primary network used 15 or 33 kV and the secondary used 400/230 V. This is local survey evidence. It gives no national market share by brand.</p>
<h3>Two examples with published ratings</h3>
<p><b>Wenzhou Nile S11 · 315 kVA</b><br>The ${link('nile','15 kV sealed series')} was designed for the Ethiopian Electrification Program bid. The manufacturer lists 360 W no-load loss and 3,900 W load loss at 315 kVA. A bid specification alone does not prove installation.</p>
<p><b>YEEG · 2,000 kVA</b><br>${link('yeeg','The manufacturer reports delivery')} of a 33/0.4 kV three-phase unit with copper windings, natural oil and air cooling, Dyn5 connections and an off-circuit tap changer.</p>
<h3>How the models relate</h3>
<p>${link('local','DENKA')} offers both sealed and conservator designs in Ethiopia. ${link('factory','EGYTRAFO’s Mekelle operation')} produces oil transformers up to 5 MVA and 33 kV. Its parent group ${link('client','lists Ethiopian Electric Utility as a customer')}.</p>
<p>The atlas includes a ${link('scotech','33 kV Ethiopian delivery')} and a ${link('gritti','15 kV Gritti reference')}. The two EGYTRAFO examples illustrate tank designs separately.</p>`],
info:['Compare designs',`
<h3>Conservator type</h3><p>As the oil warms, excess volume moves into an elevated reservoir. Air entering the reservoir passes through a drying breather. Corrugated tank walls provide cooling. The illustrated Buchholz relay is optional.</p>
<h3>Hermetic type</h3><p>The sealed design has no external expansion vessel. EGYTRAFO describes elastic cooling fins or an inert gas cushion to accommodate changes in oil volume. This drawing shows separate radiator banks.</p>
<h3>Model scope</h3><p>Both EGYTRAFO family models follow the ${link('drawing','EGYTRAFO assembly drawings')} and internal construction notes. Geometry, colors, turns and spacing are illustrative. Small hardware and repeated elements are grouped. The exploded positions explain relationships and do not describe a disassembly sequence.</p>
<p>Exact fit requires the specific unit’s serial number, rating plate and approved parts list. Only qualified personnel should work on transformer equipment.</p>`],
sources:['Sources & scope',`
<h3>Assembly and construction</h3><p>${['gritti','scofig','scotech','scoBuild'].map(x=>link(x)).join('<br>')}</p><p>EGYTRAFO’s oil transformer catalogue supplies two additional designs. The two drawings on printed page 8 show the hermetic unit above and the conservator unit below.</p>
<p>${['drawing','core','coil','tank','fit'].map(x=>link(x)).join('<br>')}</p>
<h3>Spare parts</h3><p>EGYTRAFO confirms bushing replacement and oil changes. Gritti and SCOTECH identify installed parts. They do not include approved replacement lists in these documents.</p>
<p>${link('service')}</p>
<h3>Component functions</h3><p>${['induction','protect','horn','safety'].map(x=>link(x)).join('<br>')}</p>
<h3>Ethiopia</h3><p>${['factory','client','local','grid','nile','yeeg'].map(x=>link(x)).join('<br>')}</p>
<p>The models represent manufacturer designs. The project records and drawings do not establish serial-specific replacement compatibility.</p>`],
help:['How to use',`
<h3>Explore a transformer</h3><p>Open the model selector to switch designs. Drag the model to rotate it. Scroll, pinch or use the zoom buttons to inspect a detail. Right-drag to pan. Reset returns to the initial camera.</p>
<h3>Separate the layers</h3><p>Select Assembled or Exploded, or move the slider for a partial view. Select a part in the scene or catalogue to see its function. Use Isolate part to inspect it on its own.</p>
<h3>Check replacement information</h3><p>The Spare parts tab shows the scope of manufacturer confirmation for each design. Use the enquiry tool to request a matching parts schedule. Select the country in the header or open Sources for Ethiopian references.</p>`]
};
