const catalogues=[
 {title:'Conservator type',brand:'EGYTRAFO',model:'Corrugated walls',tag:'Family drawing',source:'drawing',sub:'Oil-immersed',scope:'EGYTRAFO’s lower assembly drawing. No voltage is assigned to this illustration.'},
 {title:'Hermetic type',brand:'EGYTRAFO',model:'Radiator banks',tag:'Family drawing',source:'drawing',sub:'Oil-immersed',scope:'EGYTRAFO’s upper assembly drawing. No voltage is assigned to this illustration.'},
 {title:'15 kV transformer',brand:'Gritti',model:'O-ECO-D. 315-17,5',tag:'Voltage reference',source:'gritti',sub:'315 kVA',scope:'A 15/0.4 kV example for the Ethiopian voltage class. An Ethiopian installation of this model has not been verified.'},
 {title:'33 kV transformer',brand:'SCOTECH',model:'S-M-1600',tag:'Ethiopian delivery',source:'scofig',sub:'1,600 kVA',scope:'SCOTECH reports supplying this 33/0.4 kV transformer in a compact substation for an Ethiopian factory in 2022.'}
];
const byType=[parts,parts,{},{}];
function record(t,id,name,brief,detail,evidence,short=name,qty=0,related=''){
 const refs=t===3?['scofig','scotech','scoBuild']:['gritti'];
 if(related)refs.push(related);
 byType[t][id]={id,name,brief,detail,evidence,short,qty,refs,spare:''}
}
function sc(id,num,qty,name,brief,detail,short=name){
 record(3,id,name,brief,detail,'Drawing item '+String(num).padStart(2,'0'),short,qty)
}
sc('tank',1,1,'Finned tank','Encloses the oil and active assembly.','The drawing shows corrugated sides and a fixed base. The fins provide cooling area for the naturally cooled unit. The oil and base are grouped with the tank. SCOTECH specifies a design without a conservator.','Oil tank');
sc('lid',2,1,'Tank cover','Supports the bushings and top fittings.','The plan view shows the high- and low-voltage connections in separate rows. The cover closes the tank above the active assembly.','Tank cover');
sc('core',3,1,'Core assembly','Carries changing magnetic flux between the windings.','SCOTECH describes clamped layers of silicon steel. The copper winding groups are shown separately for visibility. The drawing supplies no lamination pattern or turn count.','Magnetic core');
sc('ins',4,1,'Main body insulation','Separates conductive elements inside the transformer.','The drawing lists one insulation assembly. The bands represent its function. Material grades, thicknesses and layer positions require the winding design.','Insulation');
sc('hLead',5,1,'HV leads','Link the 33 kV winding to its external terminals.','One lead set is listed for the high side. The schematic paths indicate the connection and do not specify conductor lengths or clearances.');
sc('lLead',6,1,'LV leads','Connect the low-voltage winding to the 400 V terminals.','The drawing groups the internal leads as one item. It details a four-hole terminal pad separately. The internal routing is illustrative.');
sc('bolt',7,4,'M16 bolts','Secure a bolted joint in the assembly.','The parts schedule pairs four M16 bolts with four nuts and eight bearing pieces. Their separated positions illustrate the hardware group. No tightening torque is given.');
sc('nut',8,4,'M16 nuts','Retain the mating bolts under tension.','The manufacturer lists four nuts for the M16 fasteners. Thread details and material grade must be checked before replacement.');
sc('washer',9,8,'M16 bearing pieces','Distribute the fastener load at the joint.','SCOTECH calls these pieces “gasket M16” in its table. They are illustrated as rings. This designation does not identify a tank seal.','M16 rings');
sc('gas',10,1,'Multi-function gas relay','Monitors gas associated with faults in the oil-filled unit.','The drawing identifies the relay above the cover. Its contact arrangement, alarm limits and any additional protection functions need the exact relay sheet.','Gas relay');
sc('low',11,4,'LV bushings','Insulate the four low-voltage connections at the cover.','The plan and terminal detail show four positions and flat pads with four holes. These carry the 0.4 kV connections through the tank cover.');
sc('high',12,3,'HV bushings','Insulate each of the three incoming 33 kV terminals.','The front and plan views show three tall insulators spaced at 350 mm centres. Their terminal detail shows a threaded connection. Mechanical interchangeability requires an approved bushing drawing.');
sc('dial',13,1,'Oil temperature indicator','Displays the temperature of the insulating oil.','The round instrument is shown on the tank face. The indicator gives a local thermal reading. Contact settings are not stated.','Oil temperature');
sc('mark',14,1,'Marking plate','Identifies a marked position on the tank.','Item 14 is a separate small plate on the lower front face. Its inscription is not legible in the available image. The rating plate is item 16.');
sc('earth',15,1,'Earthing bolt','Provides the tank connection for protective grounding.','The drawing locates the earthing bolt close to the lower edge of the enclosure. It is distinct from the winding terminals.');
sc('plate',16,1,'Nameplate','Carries the transformer’s identifying data.','The front plate is identified separately from the small marking plate. Record the actual serial number and confirmed ratings when requesting parts.');
sc('smallBolt',17,1,'Plate fastener','Secures the identification plate.','The second leader at the front nameplate identifies a separate small bolt. Use the manufacturer’s full-resolution schedule to confirm its dimensions.');
sc('gauge',18,1,'Tubular oil level indicator','Shows the level of the oil in the sealed tank.','The tall indicator sits near one end of the cover. The drawing lists one tubular unit. Scale limits and contact ratings are not specified.','Oil level');
sc('sample',19,1,'Oil sample indicator','Identifies the oil sampling point on the tank.','The drawing names this fitting “oil sample indicator” and points to the lower side of the tank. No separate drain valve is assumed.','Sampling point');
sc('lug',20,4,'Lifting hooks','Provide lifting attachment points on the assembly.','Four hooks are listed. The drawing does not give an approved lifting arrangement or load per hook.');
sc('tap',21,1,'Tap changer','Adjusts the voltage ratio using winding taps.','SCOTECH specifies a no-load tap changer with two 2.5% steps in each direction. Its published plan places the selector between the terminal rows.','Tap changer');
record(3,'wind','Copper windings','Transfer energy through the changing field in the core.','The manufacturer confirms copper windings and explains how their turn ratio sets the voltage ratio. The coils are shown as one construction group. They do not have a separate ordering number on the drawing.','Main body · construction §2.2','Windings');
function gr(id,name,brief,detail,ev,short=name,related=''){
 record(2,id,name,brief,detail,ev,short,0,related)
}
gr('vessel','Conservator tank','Accommodates changes in oil volume.','The side elevation shows a horizontal reservoir above the main tank. This view follows the conservator configuration illustrated by Gritti.','Front and end elevations','Conservator','coil');
gr('high','HV bushings','Carry the 15 kV connections through the cover.','Three taller ribbed insulators appear in the front elevation. Their precise part numbers and current ratings are not printed.','Front elevation');
gr('low','LV bushings','Connect the 400 V side through insulated terminals.','The end view distinguishes the lower terminal pads. The data sheet specifies a secondary of 400 V with neutral.','Both elevations · secondary voltage');
gr('lid','Tank cover','Closes the top of the tank and supports the fittings.','Gritti shows the cover as a horizontal plate and lists mounting provisions for a relay. A relay is not assumed to be supplied.','Front elevation · standard equipment');
gr('wind','Copper windings','Couple the 15 kV and 400 V circuits magnetically.','The technical sheet specifies copper on both sides. The coils illustrate the electrical function. The sheet has no internal sectional view, so conductor sizes and winding construction remain unspecified.','Technical data · AT/bt windings','Windings','induction');
gr('fins','Cooling fins','Increase surface area for natural cooling.','Both elevations show the ribbed surfaces around the tank. They move apart here to reveal the tank. Individual replacement panels are not specified.','Both elevations · natural cooling','Cooling fins','protect');
gr('tank','Main tank','Contains the oil and internal assembly.','Gritti gives the 315 kVA configuration a total mass of 1,100 kg, including 280 kg of oil. The shell is grouped with the base.','Both elevations · 315 kVA row','Oil tank');
gr('wheels','Swivel wheels','Support movement of the transformer base.','The equipment list specifies orientable wheels. The 315 kVA row gives dimension D as 520 mm.','Both elevations · standard equipment','Wheels');
gr('tap','Tap selector','Changes the voltage setting off circuit.','The sheet specifies an external selector and two 2.5% steps above and below nominal voltage. The selector position shown is schematic.','Standard equipment · commutatore','Tap selector');
gr('gauge','Oil level indicator','Displays the oil level in the conservator.','Gritti lists the indicator specifically for units equipped with a conservator. It appears on the reservoir end face.','Standard equipment · indicatore di livello','Oil level');
gr('pocket','Thermometer pocket','Provides a mounting point for a dial thermometer.','The standard equipment includes the sensor pocket. A separate thermometer is not listed as standard, so only the pocket is selectable.','Standard equipment · pozzetto termometrico','Sensor pocket');
gr('drain','Oil drain valve','Provides a controlled outlet for oil removal.','The rapid oil drain is included on the standard equipment list. Its mounting height and connection size are not dimensioned.','Standard equipment · valvola di scarico','Drain valve');
gr('plate','Rating plate','Records the unit’s electrical and identifying information.','Gritti lists a characteristics plate. The simulated plate is blank because no serial-specific data is available.','Standard equipment · targa caratteristiche');
gr('lug','Lifting eyes','Provide attachment points for lifting.','The listed lifting eyes serve a different purpose from the towing eyes. Their rated loads and attachment geometry are not given.','Standard equipment · golfari di sollevamento');
gr('tow','Towing eyes','Provide attachment points for pulling the unit.','The equipment schedule lists dedicated pulling eyes. They are depicted at the base as a schematic group.','Standard equipment · golfari di traino');
gr('earth','Earthing terminals','Connect the metal enclosure to protective earth.','Gritti lists stainless steel grounding terminals. The sheet does not specify the cable size or hardware code.','Standard equipment · morsetti di terra');
gr('oil','Insulating oil','Insulates live components and transports heat.','The 315 kVA row lists 280 kg. Gritti includes the initial fill and a certificate. The blue volume is a schematic representation.','315 kVA row · initial oil fill','Oil','induction');
gr('dryer','Breather connection','Provides a connection for a silica gel dryer.','Gritti includes this fitting on conservator models. The sheet identifies a provision for the dryer, so no separate dryer cartridge is depicted.','Standard equipment · essiccatore');
gr('stud','Relay mounting studs','Allow a compatible relay to be mounted on the cover.','The equipment list describes an opening with studs. The necessary relay type and bolt pattern require confirmation.','Standard equipment · montaggio relè','Relay mount');
layouts.push(Object.keys(byType[2]),'high low lid core wind ins tank hLead lLead gas dial gauge tap lug sample plate earth mark bolt nut washer smallBolt'.split(' '));
callouts.push(['vessel','high','lid','wind','fins','wheels'],['high','low','lid','wind','core','tank']);
