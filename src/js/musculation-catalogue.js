/* Catalogue des machines, partagé par le logiciel et la page du téléphone */
/* ---------- groupes musculaires ---------- */
const GROUPS={jambes:{l:"Jambes",c:"#2E9E5B"},fessiers:{l:"Fessiers",c:"#7AA83A"},pecs:{l:"Pectoraux",c:"#D2483D"},dos:{l:"Dos",c:"#2E67C9"},epaules:{l:"Épaules",c:"#E08A1E"},bras:{l:"Bras",c:"#8B3FC7"},abdos:{l:"Abdos / gainage",c:"#C2255C"},cardio:{l:"Cardio",c:"#0B7285"}};
/* ---------- pictogrammes ---------- */
const IC={
 press:'<rect x="6" y="26" width="16" height="5" rx="2"/><path d="M10 26V14h8"/><path d="M26 8v28M34 8v28"/><rect x="22" y="12" width="16" height="4" rx="1"/><circle cx="30" cy="30" r="3"/>',
 legpress:'<path d="M6 34h28"/><path d="M8 34l10-12h6"/><rect x="24" y="8" width="5" height="18" rx="1" transform="rotate(-25 26 17)"/><circle cx="12" cy="24" r="3"/><path d="M33 12l3 22"/>',
 legext:'<rect x="6" y="20" width="16" height="5" rx="2"/><path d="M10 20V8"/><path d="M22 24l8 8"/><circle cx="31" cy="33" r="3"/><path d="M8 34h26"/>',
 pulley:'<path d="M8 4v34M32 4v34M8 6h24"/><circle cx="20" cy="9" r="3"/><path d="M20 12v14"/><path d="M14 26h12"/><rect x="11" y="30" width="18" height="6" rx="1"/>',
 row:'<rect x="6" y="28" width="28" height="4" rx="2"/><path d="M10 28v-6h6"/><path d="M34 22h-10"/><circle cx="34" cy="22" r="3"/><path d="M28 10v12"/>',
 bench:'<rect x="6" y="22" width="26" height="5" rx="2"/><path d="M10 27v9M28 27v9"/><path d="M6 14h28"/><rect x="4" y="11" width="4" height="6" rx="1"/><rect x="32" y="11" width="4" height="6" rx="1"/>',
 dumbbell:'<rect x="6" y="14" width="5" height="12" rx="1"/><rect x="29" y="14" width="5" height="12" rx="1"/><rect x="2" y="16" width="4" height="8" rx="1"/><rect x="34" y="16" width="4" height="8" rx="1"/><path d="M11 20h18"/>',
 barbell:'<path d="M4 20h32"/><rect x="7" y="12" width="4" height="16" rx="1"/><rect x="29" y="12" width="4" height="16" rx="1"/><path d="M14 36l6-10 6 10"/>',
 smith:'<path d="M7 4v34M33 4v34"/><path d="M4 16h32"/><rect x="9" y="12" width="3" height="8"/><rect x="28" y="12" width="3" height="8"/><path d="M13 36h14"/>',
 pullup:'<path d="M6 6h28"/><path d="M8 6v30M32 6v30"/><circle cx="20" cy="14" r="3"/><path d="M14 6l3 8M26 6l-3 8M20 17v10M16 34l4-7 4 7"/>',
 bike:'<circle cx="11" cy="28" r="7"/><circle cx="30" cy="28" r="7"/><path d="M11 28l7-12h8l4 12M18 16l-2-4h-4M26 16l2-5"/>',
 tread:'<path d="M4 32l30-4"/><rect x="4" y="30" width="32" height="5" rx="2" transform="rotate(-7 20 32)"/><path d="M30 28V8h4"/>',
 rower:'<path d="M4 32h32"/><rect x="18" y="26" width="8" height="4" rx="1"/><circle cx="8" cy="26" r="5"/><path d="M13 26h20M30 20l4-6"/>',
 ellip:'<ellipse cx="20" cy="30" rx="12" ry="5"/><path d="M14 30l6-20 6 20M20 10l-6-4M20 10l6-4"/>',
 mat:'<rect x="4" y="22" width="32" height="8" rx="3"/><path d="M8 18c4-6 10-8 16-6"/><circle cx="28" cy="12" r="3"/>',
 kettle:'<path d="M14 14a6 6 0 0 1 12 0"/><path d="M12 16h16l3 8a11 11 0 1 1-22 0z"/>',
 ab:'<path d="M8 34c2-12 8-20 18-22"/><circle cx="28" cy="10" r="3"/><path d="M8 34h24"/><path d="M14 24l10 4"/>',
 dips:'<path d="M8 10v26M32 10v26M6 16h8M26 16h8"/><circle cx="20" cy="12" r="3"/><path d="M20 15v10M14 18l6-2 6 2M16 34l4-9 4 9"/>',
 trx:'<path d="M20 4v14M20 18l-6 10M20 18l6 10"/><rect x="11" y="27" width="6" height="3" rx="1"/><rect x="23" y="27" width="6" height="3" rx="1"/><path d="M14 4h12"/>',
 stepper:'<rect x="8" y="30" width="24" height="5" rx="2"/><path d="M12 30l4-10h4M28 30l-4-8h-4"/><path d="M18 20V6h6"/><rect x="11" y="18" width="8" height="3" rx="1"/><rect x="22" y="20" width="8" height="3" rx="1"/>',
 cage:'<path d="M6 4v34M34 4v34M6 4h28"/><path d="M6 14h4M34 14h-4"/><path d="M3 14h34"/><rect x="8" y="10" width="3" height="8"/><rect x="29" y="10" width="3" height="8"/><circle cx="20" cy="20" r="3"/><path d="M20 23v6M16 36l4-7 4 7"/>',
 benchinc:'<path d="M8 34l6-12h18"/><rect x="8" y="10" width="5" height="16" rx="2" transform="rotate(30 10 18)"/><path d="M4 10h30"/><rect x="2" y="7" width="4" height="6" rx="1"/><rect x="32" y="7" width="4" height="6" rx="1"/><path d="M14 34h18"/>',
 ball:'<circle cx="20" cy="22" r="12"/><path d="M8 22h24M20 10c-5 6-5 18 0 24M20 10c5 6 5 18 0 24"/>'
};
function icon(t,size=38){return `<svg class="mic" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${IC[t]||IC.dumbbell}</svg>`}
/* ---------- catalogue ---------- */
const M=(k,n,ic,g,mus,poly,cardio,kg)=>({k,n,ic,g,mus,poly:!!poly,cardio:!!cardio,kg:kg||0});
const CATALOG=[
 M("presse","Presse à cuisses horizontale","legpress","jambes",["Quadriceps","Fessiers","Ischio-jambiers"],1,0,40),
 M("presseinc","Presse à cuisses inclinée","legpress","jambes",["Quadriceps","Fessiers"],1,0,50),
 M("molletsassis","Mollets assis","press","jambes",["Mollets"],0,0,20),
 M("mollets","Mollets debout","press","jambes",["Mollets"],0,0,20),
 M("legext","Leg extension (assis, relever les jambes)","legext","jambes",["Quadriceps"],0,0,15),
 M("legcurl","Leg curl allongé (ischio-jambiers)","legext","jambes",["Ischio-jambiers"],0,0,15),
 M("bancjambes","Banc multifonction jambes (quadriceps / ischios)","legext","jambes",["Quadriceps","Ischio-jambiers"],0,0,15),
 M("adduct","Machine à adducteurs","press","jambes",["Adducteurs"],0,0,20),
 M("abduct","Machine à abducteurs","press","fessiers",["Moyen fessier","Hanches"],0,0,20),
 M("cage","Cage à squat","cage","jambes",["Quadriceps","Fessiers","Gainage"],1,0,20),
 M("squatg","Squat guidé","smith","jambes",["Quadriceps","Fessiers"],1,0,20),
 M("hipthrust","Hip thrust machine","press","fessiers",["Fessiers","Ischio-jambiers"],1,0,30),
 M("lombaires","Banc à lombaires","ab","fessiers",["Lombaires","Fessiers"],0,0,0),
 M("pecdeck","Papillon (pec deck)","press","pecs",["Pectoraux"],0,0,15),
 M("dcouche","Développé couché","bench","pecs",["Pectoraux","Triceps","Épaules"],1,0,20),
 M("dcincline","Développé couché incliné","benchinc","pecs",["Haut des pectoraux","Épaules","Triceps"],1,0,15),
 M("dcguide","Développé couché guidé","smith","pecs",["Pectoraux","Triceps"],1,0,20),
 M("dcmach","Développé pectoral machine","press","pecs",["Pectoraux","Triceps"],1,0,20),
 M("cross","Poulie vis-à-vis","pulley","pecs",["Pectoraux","Épaules"],0,0,10),
 M("depaules","Développé épaules machine","press","epaules",["Épaules","Triceps"],1,0,15),
 M("elevlat","Élévations latérales machine","press","epaules",["Épaules"],0,0,10),
 M("tirvert","Tirage vertical assis (barre du haut vers le bas)","pulley","dos",["Grand dorsal","Biceps"],1,0,25),
 M("tirhoriz","Tirage horizontal (rowing assis)","row","dos",["Dos","Biceps","Arrière d’épaules"],1,0,25),
 M("traction","Barre de traction","pullup","dos",["Grand dorsal","Biceps"],1,0,0),
 M("pullover","Pull-over machine","press","dos",["Grand dorsal","Pectoraux"],0,0,15),
 M("poulieb","Poulie basse (biceps)","pulley","bras",["Biceps","Avant-bras"],0,0,10),
 M("poulieh","Poulie haute avec barre (triceps)","pulley","bras",["Triceps"],0,0,10),
 M("curl","Curl biceps machine","press","bras",["Biceps"],0,0,10),
 M("triceps","Extension triceps machine","press","bras",["Triceps"],0,0,10),
 M("dips","Barres à dips","dips","bras",["Triceps","Pectoraux"],1,0,0),
 M("halteres","Atelier haltères","dumbbell","bras",["Bras","Épaules","Complet"],0,0,6),
 M("crunch","Machine à abdos (crunch)","ab","abdos",["Abdominaux"],0,0,10),
 M("bancabdos","Banc à abdominaux (assis / incliné)","ab","abdos",["Abdominaux"],0,0,0),
 M("romaine","Chaise romaine (appui coudes, relevés de jambes)","dips","abdos",["Abdominaux","Hanches"],0,0,0),
 M("tapis","Tapis de sol / gainage","mat","abdos",["Abdominaux","Gainage"],0,0,0),
 M("smith","Cadre guidé (Smith machine)","smith","jambes",["Quadriceps","Fessiers","Pectoraux"],1,0,20),
 M("barre","Barre olympique","barbell","jambes",["Complet"],1,0,20),
 M("kettle","Kettlebell","kettle","fessiers",["Fessiers","Gainage","Complet"],1,0,8),
 M("trx","Sangles TRX","trx","dos",["Dos","Gainage","Complet"],1,0,0),
 M("medball","Médecine-ball","ball","abdos",["Gainage","Complet"],0,0,3),
 M("rameur","Atelier rameur","rower","cardio",["Cardio","Dos","Jambes"],0,1,0),
 M("stepper","Atelier stepper","stepper","cardio",["Cardio","Fessiers","Mollets"],0,1,0),
 M("velo","Vélo","bike","cardio",["Cardio","Jambes"],0,1,0),
 M("tapisc","Tapis de course","tread","cardio",["Cardio"],0,1,0),
 M("ellip","Vélo elliptique","ellip","cardio",["Cardio","Complet"],0,1,0)
];
const CAT=Object.fromEntries(CATALOG.map(m=>[m.k,m]));
/* ---------- objectifs ---------- */
const GOALS={
 silhouette:{l:"Affiner la silhouette",emo:"✨",sets:3,r:[15,20],rest:45,n:6,cardio:10,pct:.5,d:"Charges légères, beaucoup de répétitions, peu de récupération : on enchaîne en circuit."},
 force:{l:"Gagner en force",emo:"🏋️",sets:5,r:[5,6],rest:150,n:4,cardio:0,pct:.85,poly:true,d:"Peu de répétitions, charges lourdes, longue récupération, exercices poly-articulaires."},
 volume:{l:"Gagner en volume",emo:"💪",sets:4,r:[8,12],rest:90,n:5,cardio:0,pct:.72,d:"Séries de 8 à 12 répétitions, charges moyennes à lourdes, récupération 1 min 30."},
 endurance:{l:"Endurance musculaire",emo:"🫀",sets:2,r:[20,25],rest:30,n:5,cardio:12,pct:.4,d:"Charges très légères, longues séries, cardio en échauffement."},
 forme:{l:"Remise en forme",emo:"🌱",sets:2,r:[12,15],rest:60,n:5,cardio:8,pct:.55,d:"Découverte des machines, gestes techniques et charges modérées."}
};
const VARS={
 halteres:[["Curl biceps","Biceps"],["Développé épaules assis","Épaules · Triceps"],["Rowing un bras","Dos · Biceps"],["Élévations latérales","Épaules"],["Fentes avec haltères","Quadriceps · Fessiers"]],
 tapis:[["Planche (gainage ventral)","Abdominaux · Gainage"],["Gainage latéral","Obliques · Gainage"],["Crunch","Abdominaux"],["Pont fessier","Fessiers · Ischio-jambiers"],["Superman","Lombaires · Dos"],["Relevés de jambes allongé","Abdominaux"]],
 kettle:[["Swing","Fessiers · Ischio-jambiers · Gainage"],["Goblet squat","Quadriceps · Fessiers"],["Soulevé de terre kettlebell","Fessiers · Ischio-jambiers · Dos"],["Rowing kettlebell","Dos · Biceps"],["Développé épaule kettlebell","Épaules · Triceps"]],
 medball:[["Lancer contre le mur (wall ball)","Quadriceps · Épaules"],["Rotations du buste (russian twist)","Obliques · Abdominaux"],["Slam (lancer au sol)","Abdominaux · Dos · Épaules"],["Passe poitrine à deux","Pectoraux · Triceps"],["Squat avec ballon","Quadriceps · Fessiers"]],
 traction:[["Tractions prise large (paumes vers l’avant)","Grand dorsal · Biceps"],["Tractions prise serrée (paumes vers soi)","Biceps · Grand dorsal"],["Tractions assistées (élastique ou pieds au sol)","Grand dorsal · Biceps"],["Tractions négatives (descente lente)","Grand dorsal · Biceps"],["Relevés de genoux suspendu","Abdominaux"],["Suspension active","Épaules · Avant-bras"]],
 bancjambes:[["Quadriceps (assis, tendre les jambes)","Quadriceps"],["Ischio-jambiers (plier les jambes)","Ischio-jambiers"]],
 cage:[["Squat pieds parallèles (largeur d’épaules)","Quadriceps · Fessiers"],["Squat pieds écartés (sumo)","Adducteurs · Fessiers · Quadriceps"],["Squat pied décalé (un pied sur un step)","Quadriceps · Fessiers"],["Squat bulgare (pied arrière sur un banc)","Quadriceps · Fessiers"],["Fentes avant dans la cage","Quadriceps · Fessiers"],["Soulevé de terre roumain","Ischio-jambiers · Fessiers · Lombaires"]]
};
