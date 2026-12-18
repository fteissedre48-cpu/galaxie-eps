(function(){"use strict";
const HOST=document.getElementById("escRoot");const SR=HOST.attachShadow({mode:"open"});
const _st=document.createElement("style");_st.textContent="@css:modules/escalade.css";SR.appendChild(_st);
const _wrap=document.createElement("div");_wrap.className="esc-body";_wrap.innerHTML='<div id="app"></div><div id="modal"></div><div id="toast"></div><div id="relpop" hidden></div><div id="holdtip" hidden></div><div id="celebrate" hidden></div><div id="bravo" hidden data-act="bravoClose"></div>';SR.appendChild(_wrap);

const WALL_SRC="@asset:escalade/mur.webp";
const B_VB={x:11,y:17,w:1115,h:670};const B_IMG={x:11,y:17,w:1115,h:670};let VB=B_VB,IMG=B_IMG;const WALL_AFFINE=[[1.0082004715741322, -1.2925584321552499e-05, 9.815426677448727], [0.000425592015258722, 0.9904207908812301, 7.770273773105732]];
const B_LANE_ORDER=["1","2","2bis","3","4","4bis","5","6","7","7bis","8","9"];
const B_LANE_POLY={"1":[[19.9,79.1],[123.7,69.2],[125.8,651.6],[17.9,679.3]],"2":[[123.7,69.2],[223.6,62.3],[223.5,625.9],[125.8,651.6]],"2bis":[[223.6,62.3],[274.0,104.9],[226.6,614.0],[223.5,614.0]],"3":[[274.0,104.9],[364.7,82.2],[335.5,599.2],[225.6,625.9],[226.6,614.0]],"4":[[364.7,82.2],[480.6,65.4],[453.4,354.6],[433.3,574.5],[335.5,599.2]],"4bis":[[480.6,65.4],[529.0,107.0],[453.4,354.6]],"5":[[529.0,107.0],[663.1,79.4],[652.0,206.1],[604.7,255.6],[591.5,327.9],[564.3,532.9],[433.3,574.5],[453.4,354.6]],"6":[[663.1,79.4],[758.9,64.5],[712.5,196.2],[683.3,315.1],[665.1,520.1],[564.3,532.9],[591.5,327.9],[604.7,255.6],[652.0,206.1]],"7":[[766.0,59.6],[881.9,49.7],[895.0,226.0],[907.1,394.4],[925.3,546.0],[849.6,513.2],[841.6,394.4],[816.4,265.6],[786.1,201.2]],"7bis":[[881.9,49.7],[922.2,49.8],[914.2,226.0],[910.1,394.4],[927.3,547.9],[925.3,546.0],[907.1,394.4],[895.0,226.0]],"8":[[922.2,49.8],[1018.0,47.8],[1022.0,305.3],[1026.1,575.7],[927.3,547.9],[910.1,394.4],[914.2,226.0]],"9":[[1018.0,47.8],[1118.8,52.8],[1115.8,612.4],[1026.1,575.7],[1022.0,305.3]]};
const WALLMETA={"holds":[[1042,60,7,"9","#ff0b0b"],[996,60,7,"8","#0b9dff"],[808,63,12,"7","#6ec079"],[770,67,6,"7","#375b87"],[1089,69,6,"9","#0b9dff"],[482,72,6,"4bis","#385c89"],[1035,78,7,"9","#2fe140"],[995,79,7,"8","#31e141"],[458,88,11,"4","#c99c42"],[192,91,9,"2","#ce9d0a"],[771,91,8,"7","#2ed247"],[952,92,8,"8","#e92ece"],[139,94,8,"2","#395d8a"],[728,95,7,"6","#e9e42b"],[786,94,8,"7","#aaaaaa"],[815,94,8,"7","#f8080b"],[386,95,7,"4","#e930ce"],[893,97,8,"7bis","#b5904a"],[230,97,6,"2bis","#f90709"],[880,98,6,"7","#e930cf"],[614,102,6,"5","#0c9eff"],[1062,105,6,"9","#0a9dff"],[293,111,12,"3","#94af99"],[808,112,8,"7","#2fd049"],[497,113,10,"4bis","#3787cd"],[684,115,9,"6","#31e141"],[43,115,11,"1","#91823b"],[1104,115,7,"9","#30e141"],[186,116,7,"2","#385d8a"],[974,118,8,"8","#e72bcc"],[566,119,8,"5","#ff69ff"],[1090,117,6,"9","#109fff"],[420,120,8,"4","#c89939"],[481,123,10,"4bis","#377ebf"],[319,122,8,"3","#ff0d0d"],[345,122,8,"3","#ff0c0c"],[1055,123,7,"9","#ff0909"],[156,124,9,"2","#cd9c08"],[819,124,8,"7","#aaaaaa"],[913,125,8,"7bis","#c4983f"],[82,125,8,"1","#30e141"],[949,125,7,"8","#31e141"],[392,126,8,"4","#e828cd"],[48,129,10,"1","#ff0707"],[506,130,8,"4bis","#aaaaaa"],[697,131,8,"6","#e8e322"],[1019,135,7,"8","#375c89"],[996,138,8,"8","#15a1ff"],[882,137,6,"7","#e932cf"],[951,139,8,"8","#e829cd"],[569,138,6,"5","#099cff"],[788,141,8,"7","#2ede41"],[899,141,8,"7bis","#c5983e"],[429,142,7,"4","#e933cf"],[617,142,8,"5","#ff68ff"],[190,144,9,"2","#cc9a04"],[313,146,6,"3","#97b09b"],[975,148,8,"8","#e82cce"],[590,149,6,"5","#0d9eff"],[781,152,8,"7","#f3090d"],[458,154,8,"4","#c89b3d"],[237,151,6,"2bis","#f8080a"],[934,158,8,"8","#e92dce"],[710,160,7,"6","#e9e426"],[814,159,8,"7","#a9aaaa"],[53,161,9,"1","#6b725d"],[795,160,8,"7","#aaaaaa"],[328,160,8,"3","#ff0c0c"],[840,162,8,"7","#2fde42"],[1079,164,10,"9","#9a7123"],[946,163,8,"8","#11a0ff"],[868,163,6,"7","#e92ece"],[1100,165,6,"9","#0c9eff"],[688,169,9,"6","#34e244"],[888,166,6,"7","#e935cf"],[985,168,8,"8","#e82bcd"],[81,171,8,"1","#30e141"],[1040,170,6,"9","#16a1ff"],[431,176,12,"4","#c89a37"],[187,173,8,"2","#385d8a"],[244,172,6,"2bis","#fa0608"],[259,181,12,"2bis","#0499fc"],[405,177,7,"4","#c79a45"],[834,178,8,"7","#aaaaaa"],[784,185,14,"7","#385c88"],[144,179,8,"2","#385d8a"],[612,179,8,"5","#ff69ff"],[945,181,8,"8","#e82acd"],[1049,184,7,"9","#ff0d0d"],[198,185,10,"2","#ce9e0d"],[578,181,6,"5","#099cff"],[977,184,8,"8","#e629cb"],[482,185,8,"4bis","#e22acc"],[818,188,8,"7","#2ede42"],[988,191,8,"8","#0c9eff"],[295,193,8,"3","#8aab8f"],[501,197,19,"4bis","#e327cb"],[862,190,6,"7","#e930ce"],[337,194,8,"3","#ff0707"],[660,196,9,"6","#31e142"],[1084,194,7,"9","#2fe140"],[679,199,9,"6","#e9e429"],[795,197,8,"7","#2ede41"],[472,199,8,"4bis","#a9aaaa"],[936,201,8,"8","#e82dce"],[63,205,10,"1","#ff0909"],[409,204,8,"4","#c89b41"],[1054,204,6,"9","#11a0ff"],[830,206,8,"7","#aaaaaa"],[905,217,18,"7bis","#c59836"],[982,206,7,"8","#2de13e"],[806,209,8,"7","#aaaaaa"],[816,209,8,"7","#fc0203"],[441,211,9,"4","#ca9d41"],[889,208,6,"7","#e92fce"],[228,209,6,"2bis","#f10a0e"],[173,217,11,"2","#cd9b06"],[844,214,8,"7","#f90708"],[1035,215,7,"9","#34e244"],[608,215,6,"5","#099cff"],[377,219,8,"4","#e82bcd"],[562,222,8,"5","#ff69ff"],[931,222,8,"8","#119ffe"],[806,224,9,"7","#30c052"],[45,225,9,"1","#6f7356"],[579,221,6,"5","#109fff"],[317,224,9,"3","#9bb29f"],[70,228,8,"1","#2fe13f"],[863,225,6,"7","#e829cd"],[993,228,8,"8","#e82bcd"],[838,229,8,"7","#30cc4b"],[142,230,7,"2","#385d8a"],[670,232,8,"6","#e9e426"],[1067,232,7,"9","#ff1313"],[501,232,8,"5","#a8a9a9"],[90,242,8,"1","#33e244"],[1021,241,7,"8","#375c89"],[40,244,9,"1","#ff0808"],[955,242,7,"8","#e728cb"],[492,248,14,"5","#e229cb"],[406,244,8,"4","#e82bcd"],[689,244,7,"6","#e9e42b"],[843,245,8,"7","#a6a8aa"],[256,250,12,"2bis","#0a91ee"],[539,243,6,"5","#0a9dff"],[818,245,8,"7","#f90506"],[244,247,6,"2bis","#fa0305"],[338,250,8,"3","#fe0c0c"],[918,250,8,"8","#c39842"],[1084,248,6,"9","#0c9dff"],[1108,252,7,"9","#32e243"],[554,256,6,"5","#119ffe"],[177,259,8,"2","#385d8a"],[73,261,7,"1","#897f42"],[591,262,8,"5","#ff68ff"],[194,268,9,"2","#cd9b06"],[484,266,8,"5","#aaaaab"],[843,265,6,"7","#385c88"],[825,268,8,"7","#2fce4a"],[418,269,7,"4","#e829cd"],[684,270,10,"6","#2fe13f"],[397,273,12,"4","#c99b3e"],[235,268,6,"2bis","#f8090b"],[1033,269,6,"9","#0b9dff"],[647,274,9,"6","#e8e320"],[469,276,13,"4bis","#0597fa"],[888,273,6,"7","#e92dce"],[1007,275,8,"8","#e92fce"],[85,277,8,"1","#32df42"],[911,281,10,"7bis","#c49735"],[1080,279,8,"9","#ff1212"],[829,282,8,"7","#a9a9aa"],[230,280,6,"2bis","#fa0607"],[1048,282,7,"9","#31e141"],[516,282,6,"5","#109bf9"],[859,284,8,"7","#32e242"],[144,286,8,"2","#385d8a"],[166,294,13,"2","#cd9c08"],[245,291,8,"2bis","#0499fd"],[949,291,7,"8","#32e243"],[96,291,9,"1","#2fe140"],[426,292,8,"4","#c79941"],[830,293,8,"7","#f60607"],[233,293,6,"2bis","#f90709"],[558,293,6,"5","#0f9ffe"],[634,300,9,"6","#30e140"],[868,297,6,"7","#e931cf"],[1012,301,7,"8","#089bfe"],[659,306,8,"6","#e9e429"],[316,304,6,"3","#86aa8c"],[295,305,7,"3","#ff0c0c"],[232,307,8,"2bis","#ca9903"],[409,306,7,"4","#e933cf"],[1053,307,7,"9","#ff0909"],[52,309,9,"1","#6c735c"],[1094,307,6,"9","#109fff"],[30,313,9,"1","#32e243"],[856,312,8,"7","#ababab"],[1001,313,8,"8","#e82bcd"],[576,315,8,"5","#ca9e47"],[192,317,8,"2","#395e8a"],[440,317,8,"4","#acacac"],[65,318,8,"1","#33e243"],[840,318,8,"7","#2ecb4b"],[491,317,6,"5","#109ffe"],[242,318,6,"2bis","#f60b0e"],[916,332,18,"8","#c5983e"],[1048,321,7,"9","#34e244"],[554,325,8,"5","#ff6bff"],[392,326,8,"4","#c89a42"],[84,330,10,"1","#ff0505"],[476,335,12,"5","#0a9cfe"],[1068,330,6,"9","#16a1ff"],[378,334,8,"4","#e82acd"],[959,333,8,"8","#e829cd"],[1007,336,8,"8","#0a9dff"],[249,342,13,"2bis","#0e90ed"],[416,336,8,"4","#ababab"],[839,339,8,"7","#aaaaaa"],[984,340,7,"8","#32e242"],[617,342,8,"6","#e9e42c"],[146,343,7,"2","#385d8a"],[515,346,8,"5","#fe6bfe"],[457,346,7,"5","#375c89"],[638,349,9,"6","#2ee13f"],[234,346,6,"2bis","#f60a0d"],[898,346,6,"7","#e829cd"],[323,351,8,"3","#ff0a0a"],[200,353,9,"2","#cc9a04"],[287,353,9,"3","#83a989"],[82,354,9,"1","#31e141"],[1009,356,8,"8","#e82acd"],[427,358,16,"4","#e82ccd"],[1086,355,6,"9","#119fff"],[245,358,6,"2bis","#f8080a"],[1082,362,8,"9","#ff0e0e"],[1035,361,7,"9","#30e140"],[174,363,8,"2","#385d8a"],[858,363,8,"7","#30e140"],[1102,363,7,"9","#35e245"],[1050,362,6,"9","#0d9eff"],[474,364,6,"5","#0c9eff"],[959,368,8,"8","#11a0ff"],[40,368,10,"1","#6e745c"],[876,367,6,"7","#e92ece"],[392,374,8,"4","#c99c3e"],[232,374,8,"2bis","#c99906"],[422,375,7,"4","#e933cf"],[641,376,7,"6","#e8e324"],[993,380,8,"8","#e82ccd"],[1051,380,8,"9","#ff0a0a"],[149,382,9,"2","#cc9a04"],[858,381,8,"7","#ababab"],[843,384,8,"7","#e40e14"],[919,385,8,"8","#c19641"],[228,387,6,"2bis","#ec0b0f"],[593,392,10,"6","#52bd36"],[958,390,7,"8","#31e142"],[948,393,7,"8","#11a0ff"],[241,400,13,"2bis","#3b75c0"],[90,396,8,"1","#31e141"],[138,397,8,"2","#385d8a"],[281,397,8,"3","#fd0a0a"],[429,397,8,"4","#aaaaaa"],[304,398,8,"3","#7da784"],[544,398,8,"5","#ff69ff"],[1077,397,6,"9","#14a1ff"],[396,399,8,"4","#e82acd"],[484,398,6,"5","#0f9fff"],[1092,400,7,"9","#34e244"],[845,401,8,"7","#aaaaaa"],[891,399,6,"7","#e82bcd"],[462,400,6,"5","#0c9eff"],[614,403,7,"6","#e9e428"],[46,406,9,"1","#737552"],[880,406,8,"7","#30e141"],[988,406,8,"8","#e82acd"],[211,405,8,"2","#385d8a"],[868,405,6,"7","#e82cce"],[87,412,10,"1","#fe0808"],[856,411,8,"7","#32e142"],[415,415,13,"4","#e82cce"],[1002,415,7,"8","#069bff"],[630,416,9,"6","#31e142"],[1069,415,7,"9","#ff1212"],[444,418,8,"4","#ababab"],[387,418,8,"4","#c89b43"],[564,419,8,"5","#ff6bff"],[654,420,7,"6","#e9e42b"],[35,422,8,"1","#31e141"],[190,420,6,"2","#ff0c0c"],[504,421,6,"5","#17a2ff"],[1048,422,6,"9","#0b9dff"],[881,424,8,"7","#adadad"],[1079,424,6,"9","#0b9dff"],[964,428,8,"8","#e82bcd"],[147,430,8,"2","#cc9a03"],[868,430,8,"7","#ff0606"],[307,434,8,"3","#ff0909"],[946,435,7,"8","#089cff"],[1092,435,7,"9","#2ee13e"],[891,434,6,"7","#e935d0"],[925,437,8,"8","#c2963f"],[85,438,8,"1","#656f5f"],[178,438,8,"2","#385d8a"],[997,437,7,"8","#2fe140"],[273,440,8,"3","#91ae96"],[428,447,12,"4","#c875bc"],[456,441,6,"5","#12a0ff"],[393,445,7,"4","#e92dce"],[228,445,6,"2bis","#e70d13"],[1055,447,7,"9","#ff0909"],[596,450,9,"6","#2ee13f"],[613,451,8,"6","#e8e322"],[1046,453,7,"9","#30e141"],[193,456,9,"2","#ce9d0c"],[1004,455,8,"8","#e82dcd"],[84,457,8,"1","#30e041"],[866,459,8,"7","#acacac"],[237,457,6,"2bis","#f8080a"],[1083,459,6,"9","#0c9dff"],[395,462,8,"4","#c99c43"],[514,464,8,"5","#ff6aff"],[234,468,12,"2bis","#1d85d9"],[299,463,6,"3","#8aac90"],[968,466,7,"8","#0a9dff"],[418,466,8,"4","#c89b42"],[883,466,6,"7","#e82dce"],[147,470,7,"2","#385d8a"],[277,470,7,"3","#ff0808"],[849,471,8,"7","#f80708"],[910,473,8,"7","#c89b3f"],[493,471,6,"5","#12a0ff"],[433,476,8,"4","#e829cd"],[55,477,9,"1","#ff0707"],[1052,474,6,"9","#109fff"],[594,478,7,"6","#e8e322"],[1069,480,7,"9","#ff0a0a"],[962,480,7,"8","#2de13e"],[232,480,6,"2bis","#f7090c"],[322,483,8,"3","#ff0606"],[173,485,8,"2","#385d8a"],[1103,487,7,"9","#2ee13f"],[409,490,7,"4","#e92fce"],[652,494,7,"6","#e9e42c"],[273,493,6,"3","#8aab8f"],[620,497,9,"6","#34e244"],[883,495,8,"7","#33e244"],[401,498,9,"4","#acacac"],[156,498,8,"2","#cc9a04"],[990,499,8,"8","#e82dce"],[238,499,6,"3","#f60304"],[136,502,8,"2","#385d8a"],[528,504,8,"5","#ff6aff"],[608,505,7,"6","#e8e325"],[108,507,8,"1","#31e141"],[359,509,7,"4","#e82acd"],[188,509,8,"2","#385d8a"],[376,510,7,"4","#c89b46"],[930,524,19,"8","#744fa1"],[205,513,8,"2","#ce9d0b"],[446,510,6,"5","#0d9eff"],[45,514,8,"1","#7e7948"],[281,514,8,"3","#ff0909"],[1092,513,6,"9","#14a1ff"],[1052,515,7,"9","#ff1010"],[235,516,8,"2bis","#0693f5"],[878,513,6,"7","#e829cd"],[950,517,8,"8","#c99d46"],[306,520,8,"3","#7ca683"],[394,524,8,"4","#ababab"],[35,527,8,"1","#30e141"],[233,526,6,"2bis","#ec0a0f"],[226,531,8,"2bis","#178be6"],[1007,531,7,"8","#0f9fff"],[410,532,7,"4","#e92dce"],[97,533,8,"1","#30e141"],[964,533,8,"8","#e82cce"],[140,533,8,"2","#385d8a"],[1081,535,7,"9","#33e243"],[496,537,6,"5","#0c9eff"],[82,541,10,"1","#ff0a0a"],[153,542,9,"2","#cd9b06"],[1051,542,6,"9","#0c9dff"],[264,551,8,"3","#7ea785"],[369,550,7,"4","#c79a42"],[1005,557,8,"8","#e92ece"],[203,557,7,"2","#385d8a"],[216,557,6,"2","#ff0d0d"],[69,566,8,"1","#717557"],[410,566,7,"4","#e82acd"],[1047,568,7,"9","#2fe13f"],[194,571,8,"2","#ce9d0a"],[283,572,8,"3","#ff0b0b"],[1102,572,6,"9","#0d9eff"],[1072,575,8,"9","#ff0e0e"],[306,576,8,"3","#74a47c"],[84,581,9,"1","#33e243"],[146,586,8,"2","#385d8a"],[227,594,15,"2bis","#375c89"],[57,596,10,"1","#ff0707"],[214,597,6,"2","#ff1212"],[270,599,8,"3","#ff0606"],[147,604,9,"2","#cd9c07"],[35,614,9,"1","#31e141"],[193,618,9,"2","#cd9b06"],[100,618,8,"1","#32e242"],[59,630,8,"1","#6e7357"],[77,648,7,"1","#847d47"],[287,271,10,"3","#78a57f"]],"relais":{"1":[[73.3,108.8]],"2":[[168.1,90.0]],"2bis":[[248.8,100.0]],"3":[[332.4,106.0]],"4":[[422.2,91.1]],"4bis":[[503.8,95.1]],"5":[[591.5,108.0]],"6":[[706.5,87.3]],"7":[[789.2,67.5],[837.5,64.6]],"7bis":[[902.1,57.7]],"8":[[972.6,51.8]],"9":[[1064.4,57.7]]}};const B_HOLDS=WALLMETA.holds,B_RELAIS=WALLMETA.relais;let LANE_ORDER=B_LANE_ORDER,LANE_POLY=B_LANE_POLY,HOLDS=B_HOLDS,RELAIS=B_RELAIS,CUR=null,SC=1,WALL_IMG="";
const CREF={rouge:["#ff0000","#e53935"],vert:["#2be13c"],bleu:["#0099ff","#3366ff","#0070c0","#4472c4","#385d8a"],magenta:["#e824cc"],rose:["#ff66ff","#ff3399"],gris:["#a6a6a6","#aaaaaa","#619d6b","#96a096"],brun:["#cc9900","#c69846","#ae8738"],jaune:["#e8e31d","#ffff00"],orange:["#ffc000","#ff6633"],jaunebleu:["#6e735a","#8a7f42","#7e7948","#6b725d","#91823b"]};
const GRADES=["3A","3B","3C","4A","4B","4C","5A","5B","5C","6A","6B","6C"];
const BASE=[10,15,20,30,40,50,70,90,110,140,170,200];
const COLORS={
  rouge:{hex:"#E53935",label:"Rouge"}, orange:{hex:"#FF9F1C",label:"Orange"}, jaune:{hex:"#F2E21B",label:"Jaune"}, vert:{hex:"#2BC53C",label:"Vert"}, bleu:{hex:"#1E78D8",label:"Bleu"},
  magenta:{hex:"#8B3FC7",label:"Violet"}, rose:{hex:"#FF66FF",label:"Rose"}, gris:{hex:"#9AA0A6",label:"Gris"}, brun:{hex:"#D9C4A0",label:"Beige"},
  blanc:{hex:"#FFFFFF",label:"Blanc"}, noir:{hex:"#212529",label:"Noir"},
  jaunebleu:{hex:"#FFC000",label:"Jaune entouré bleu",ring:"#2E5C9A"}, toutes:{hex:"#888",label:"Toutes couleurs"}, bicolore:{hex:"#888",label:"Bicolore"}
};
const SIMPLE_COLORS=["rouge","orange","jaune","vert","bleu","magenta","rose","gris","brun","blanc","noir"];
function c1(r){return COLORS[(r&&r.c1)||"rouge"]?.hex}function c2(r){return COLORS[(r&&r.c2)||"blanc"]?.hex}
function colLabel(r){if(!r)return"";if(r.color==="bicolore")return "Bicolore "+(COLORS[r.c1]?.label||"?").toLowerCase()+"/"+(COLORS[r.c2]?.label||"?").toLowerCase();return COLORS[r.color]?.label||r.color}
function colHex(r){if(!r)return"#888";if(r.color==="bicolore")return c1(r);return COLORS[r.color]?.hex||"#888"}
const LANE_BG={beige:["Beige sable (par défaut)","rgba(201,172,122,.42)"],gris:["Gris béton","rgba(110,118,128,.36)"],blanc:["Blanc","#ffffff"],rose:["Rose","rgba(232,92,140,.32)"],rouge:["Rouge","rgba(208,44,44,.32)"],bleu:["Bleu","rgba(28,110,205,.32)"],vert:["Vert","rgba(40,150,70,.32)"],jaune:["Jaune","rgba(240,190,20,.40)"],orange:["Orange","rgba(240,120,30,.34)"],violet:["Violet","rgba(112,72,200,.30)"],anthracite:["Anthracite","rgba(45,50,56,.55)"]};
const RAINBOW="linear-gradient(100deg,#E53935 0%,#FB8C00 17%,#FDD835 33%,#43A047 50%,#1E88E5 67%,#5E35B1 83%,#D81B60 100%)";
const RB_STOPS=["#E53935","#FB8C00","#FDD835","#43A047","#1E88E5","#5E35B1","#D81B60"];
const DARK_TXT={jaune:1,orange:1,jaunebleu:1,vert:1,rose:1,gris:1,blanc:1,brun:1};
function R(lane,color,grade,name){return {id:lane+"-"+color,lane,color,grade,name}}
const DEFAULT_ROUTES=[
  R("1","rouge","5B","Dracula"),R("1","jaunebleu","4C","Les Salles à Mandre"),R("1","vert","5A","A l’aise Blaise"),R("1","toutes","3C",""),
  R("2","bleu","5B","Lafont la forme !"),R("2","brun","4B","Tranquille Émile"),R("2","toutes","4A",""),
  R("2bis","bleu","6B","La vache qui ripe"),R("2bis","gris","6A","Les flèches"),R("2bis","rouge","5A","La Thé Cèdre"),R("2bis","toutes","4C",""),
  R("3","rouge","6A","Fontanastic"),R("3","gris","5B","Banzaï !"),R("3","toutes","5A",""),
  R("4","magenta","6A+","Ultra violet"),R("4","brun","5B+","La Triade"),R("4","toutes","5A",""),
  R("4bis","gris","6B","Hippopotame"),R("4bis","toutes","5B",""),
  R("5","rose","6B","La Martre"),R("5","bleu","5B+","La baleine bleue"),R("5","toutes","5B",""),
  R("6","vert","6C","I believe I can"),R("6","jaune","5C","La devertige"),R("6","toutes","5B",""),
  R("7","rouge","6C","Spiderman"),R("7","rose","6B","La Déterr."),R("7","gris","6A","Gris Souris"),R("7","vert","5C","La Green piste"),R("7","toutes","5A",""),
  R("7bis","brun","6A","Toute en moove"),
  R("8","vert","6A+","Une souris Verte"),R("8","bleu","6A","José vit la dent grosse"),R("8","rose","4C","La panthère rose"),R("8","toutes","4B+",""),
  R("9","vert","5C","Marouflette"),R("9","rouge","5A","En haut Dumont"),R("9","bleu","4C","En avant Guingamp"),R("9","toutes","3C","")
];
const LV=["Non acquis","En cours","Acquis","Expert"];
function defaultConfig(){return {
  wallName:"Ensemble scolaire Sacré-Cœur St Chély",
  defaultHeight:7, laneHeights:{}, routes:JSON.parse(JSON.stringify(DEFAULT_ROUTES)),
  weights:{perf:6,ass:6}, levelShare:70, floor:"4A", ceil:"6A", target:10,
  criteria:["Technique de grimpe / fluidité","Communication assureur–grimpeur"],
  permitStart:5, permitCap:5,
  reasons:["Mou dans la corde","Ne regarde pas le grimpeur","Main freineuse lâche la corde","Vérifications non faites (nœud, baudrier, mousqueton)","Mauvaise position au pied du mur","Descente trop rapide"],
  pin:"", medal:{climbs:3,belays:3}, wallV:2, noteV:2, critMax:4, assStep:1, leadBonus:50, magBonus:20, bonusV:3
}}

/* ---------- utilitaires ---------- */
const $=s=>SR.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-5);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function todayISO(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function fmtDate(iso,long){if(!iso)return"";const[y,m,d]=iso.split("-");return new Date(+y,m-1,+d).toLocaleDateString("fr-FR",long?{weekday:"long",day:"numeric",month:"long"}:{weekday:"short",day:"numeric",month:"short"})}

function fmtN(n,d=1){return (Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toLocaleString("fr-FR")}
function gIdx(g){g=String(g||"").toUpperCase().replace(/\s/g,"");const plus=g.endsWith("+");const b=GRADES.indexOf(g.replace("+",""));return b<0?-1:b+(plus?.5:0)}
function gPts(g){const i=gIdx(g);if(i<0)return 0;const f=Math.floor(i);return i>f?Math.round((BASE[f]+(BASE[f+1]||BASE[f]+30))/2):BASE[f]}
function idxLabel(i){if(i<0)return"—";const f=Math.floor(i);return GRADES[f]+(i>f?"+":"")}
function laneLabel(l){return "Couloir "+l}

/* ---------- données ---------- */
const LS_KEY="escalade_by_claude_v1";
let S={config:defaultConfig(),classes:{},sessions:{},walls:{}};
let DB=null,UID=null,persist="local";
const dirty=new Set();let flushT=null;
function mergeConfig(c){const d=defaultConfig();const hadV=c&&c.wallV;const hadN=c&&c.noteV;const hadB=c&&c.bonusV;c=Object.assign(d,c||{});if(!hadN)c.noteV=1;if((hadB||0)<3){if(c.leadBonus===30||c.leadBonus===80)c.leadBonus=50;if(c.magBonus===15)c.magBonus=20;c.bonusV=3}c.weights=Object.assign(defaultConfig().weights,c.weights||{});if(!Array.isArray(c.routes)||!c.routes.length)c.routes=defaultConfig().routes;c.laneHeights=c.laneHeights||{};c.medal=Object.assign({climbs:3,belays:3},c.medal||{});
  if(c.noteV!==2){c.noteV=2;c.weights={perf:6,ass:6};c.critMax=4;c.assStep=1;c.criteria=["Technique de grimpe / fluidité","Communication assureur–grimpeur"];c._critMig=true}
  const r1=c.routes.find(r=>r.id==="1-orange");if(r1&&r1.color==="orange")r1.color="jaunebleu";
  const r6=c.routes.find(r=>r.id==="6-vert");if(r6&&/vérifier/.test(r6.name||"")){r6.name="I believe I can";r6.grade="6C"}
  if(c&&!hadV)c.wallV=1;return c}
function loadLocal(){try{const raw=EPSStore.getItem(LS_KEY);if(raw){const o=JSON.parse(raw);S={config:mergeConfig(o.config),classes:o.classes||{},sessions:o.sessions||{},walls:o.walls||{}}}}catch(e){}}
function migrateNote(){if(!S.config._critMig)return;delete S.config._critMig;Object.values(S.classes).forEach(c=>{Object.values(c.evals||{}).forEach(e=>{const com=e[2];delete e[1];delete e[2];if(com!=null)e[1]=com});markClass(c.id)});mark("config")}
function migrateWall(){if(S.config.wallV===2)return;const A=WALL_AFFINE;
  Object.values(S.sessions).forEach(s=>{(s.climbs||[]).forEach(k=>{const x=k.x,y=k.y;k.x=Math.round(A[0][0]*x+A[0][1]*y+A[0][2]);k.y=Math.round(A[1][0]*x+A[1][1]*y+A[1][2])});markSess(s.id)});
  S.config.wallV=2;mark("config")}
function saveLocal(){try{EPSStore.setItem(LS_KEY,JSON.stringify(S))}catch(e){}}
function mark(key){RT_C=null;XP_C.clear();try{OBJ_C.clear()}catch(e){}if(window.EPS)EPS.fileSoon();SP_C.clear();dirty.add(key);saveLocal();scheduleFile();clearTimeout(flushT);flushT=setTimeout(flush,700)}
function markClass(id){mark("c_"+id)}
function markSess(id){mark("s_"+id)}
function docObj(key){if(key==="config")return S.config;if(key.startsWith("c_"))return S.classes[key.slice(2)];if(key.startsWith("s_"))return S.sessions[key.slice(2)];if(key.startsWith("w_"))return S.walls[key.slice(2)];return null}
async function flush(){
  if(!DB||!UID){dirty.clear();return}
  const keys=[...dirty];dirty.clear();
  for(const k of keys){
    const ref=DB.collection("data/users/"+UID).doc("esc_"+k);const o=docObj(k);
    if(o&&k.startsWith("w_")&&o.img&&o.img.data&&!o.img.asset){await moveToAsset(o)}
    try{ if(o) await ref.set(JSON.parse(JSON.stringify(o))); else await ref.delete(); }
    catch(e){console.warn("Enregistrement en ligne impossible",k,e);dirty.add(k)}
  }
  setSync();
}
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout")),ms))])}
async function initCloud(){
  if(!window.claude||typeof window.claude.use!=="function")return;
  try{
    const db=await withTimeout(window.claude.use("db"),10000); if(!db)return;
    const user=await withTimeout(window.claude.use("user"),10000); if(!user)return;
    const id=await user.id(); if(!id)return;
    const snap=await withTimeout(db.collection("data/users/"+id).get(),10000);
    DB=db;UID=id;persist="cloud";
    const mine=snap.docs.filter(d=>d.id.startsWith("esc_"));if(!mine.length){
      mark("config");Object.keys(S.classes).forEach(markClass);Object.keys(S.sessions).forEach(markSess);Object.keys(S.walls).forEach(k=>mark("w_"+k));
    }else{
      const n={config:defaultConfig(),classes:{},sessions:{},walls:{}};
      mine.forEach(d0=>{const v=d0.data();if(!v)return;const d={id:d0.id.slice(4)};if(d.id==="config")n.config=mergeConfig(v);else if(d.id.startsWith("c_"))n.classes[d.id.slice(2)]=v;else if(d.id.startsWith("s_"))n.sessions[d.id.slice(2)]=v;else if(d.id.startsWith("w_"))n.walls[d.id.slice(2)]=v});
      S=n;saveLocal();
    }
    migrateNote();migrateWall();render();refreshHome();
  }catch(e){console.warn("Mode hors ligne",e)}
  setSync();
}
function setSync(){const el=$("#sync");if(!el)return;el.className="sync"+(persist==="cloud"||fileState==="ok"?" cloud":"");
  el.innerHTML=`<i></i>${persist==="cloud"?"Enregistré sur ton compte":fileState==="ok"?"Sauvegarde automatique dans ton fichier":"Enregistré sur cet appareil"}${fileState==="reconnect"?` <button class="btn sm" data-act="fileReconnect">Reprendre la sauvegarde fichier</button>`:""}${fileState==="err"?` <span class="st0">· fichier inaccessible</span>`:""}`}

/* ---------- état de l’interface ---------- */
const UI={view:"home",classId:null,tab:"mur",sessionId:null,st:null,wallScope:"today",rankScope:"cycle",rankMetric:"points",sex:"all",mode:"prof",search:"",pending:null,zoom:1,keep:false,kSearch:"",kTab:"mur"};
function cls(){return S.classes[UI.classId]}
function builtinWall(){const c=S.config;const rel=Object.assign({},B_RELAIS,c.relaisOv||{});const ov=c.holdOv||{};
  const holds=B_HOLDS.map((h,i)=>ov[i]?[h[0],h[1],h[2],h[3],h[4],ov[i]]:h);
  return {id:"scsc",builtin:true,name:c.wallName,routes:c.routes,laneHeights:c.laneHeights,defaultHeight:c.defaultHeight,lanes:B_LANE_POLY,laneOrder:B_LANE_ORDER,holds,relais:rel,vb:B_VB,box:B_IMG,src:WALL_SRC}}
function wallSrc(w){return w.img&&w.img.asset?"/_blob/"+w.img.asset:((w.img&&w.img.data)||"")}
const SCH={lw:200,top:110,bot:950,relY:72,H:1000};
function schemaGeo(w){
  const L=w.laneOrder||[];const W=Math.max(1,L.length)*SCH.lw;const lanes={},relais={},holds=[],lines={};
  const hgt=l=>{const v=(w.laneHeights||{})[l];return v>0?v:(w.defaultHeight||7)};
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${SCH.H}" width="${W}" height="${SCH.H}"><defs><linearGradient id="rbl" gradientUnits="userSpaceOnUse" x1="0" y1="${SCH.bot}" x2="0" y2="${SCH.relY+14}">${RB_STOPS.map((c,i)=>`<stop offset="${(i/(RB_STOPS.length-1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient><linearGradient id="rbv" x1="0" y1="1" x2="0" y2="0">${RB_STOPS.map((c,i)=>`<stop offset="${(i/(RB_STOPS.length-1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>
    <pattern id="tn" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="12.5" cy="12.5" r="2" fill="rgba(0,0,0,.2)"/></pattern><linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient><linearGradient id="pan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F1EA"/><stop offset=".5" stop-color="#FBF9F4"/><stop offset="1" stop-color="#EFEBE2"/></linearGradient></defs>
    <rect x="0" y="0" width="${W}" height="${SCH.H}" fill="#fff"/>`;
  L.forEach((l,i)=>{const x0=i*SCH.lw,cx=x0+SCH.lw/2;
    lanes[l]=[[x0,SCH.bot],[x0,SCH.top],[x0+SCH.lw,SCH.top],[x0+SCH.lw,SCH.bot]];relais[l]=[[cx,SCH.relY]];
    const bgk=(w.laneBg||{})[l];const bgc=(LANE_BG[bgk]||LANE_BG.beige)[1];const pr=`x="${x0+3}" y="40" width="${SCH.lw-6}" height="${SCH.H-60}" rx="6"`;
    svg+=`<rect ${pr} fill="#fff"/><rect ${pr} fill="${bgc}"/><rect ${pr} fill="url(#tn)"/><rect ${pr} fill="url(#sh)"/><rect ${pr} fill="none" stroke="#495057" stroke-width="3"/>`;
    const hm=hgt(l);for(let m=1;m<hm;m++){const y=SCH.bot-(SCH.bot-SCH.top)*m/hm;svg+=`<line x1="${x0+3}" x2="${x0+15}" y1="${y}" y2="${y}" stroke="#868E96" stroke-width="2"/><text x="${x0+18}" y="${y+5}" font-size="14" font-family="Arial" fill="#868E96">${m} m</text>`}
    svg+=`<text x="${x0+14}" y="${SCH.H-34}" font-size="34" font-weight="900" font-family="Arial Narrow,Arial" fill="#13233F" stroke="#fff" stroke-width="5" paint-order="stroke">${esc(l)}</text><text x="${x0+SCH.lw-14}" y="${SCH.H-34}" font-size="16" text-anchor="end" font-family="Arial" fill="#868E96">${fmtN(hm,1)} m</text>`;
    svg+=`<g stroke="#343A40" stroke-width="4" fill="none"><circle cx="${cx-9}" cy="${SCH.relY}" r="8"/><circle cx="${cx+9}" cy="${SCH.relY}" r="8"/></g><path d="M${cx-22} ${SCH.relY-16}h44" stroke="#343A40" stroke-width="5" stroke-linecap="round"/>`;
    const rs=(w.routes||[]).filter(r=>r.lane===l).sort((a,b)=>gIdx(a.grade)-gIdx(b.grade));
    rs.forEach((r,j)=>{const x=x0+SCH.lw*(j+1)/(rs.length+1);const bi=r.color==="bicolore";const col=r.color==="toutes"?"url(#rbl)":colHex(r);const ring=COLORS[r.color]?.ring;
      lines[r.id]=[x,SCH.top,SCH.bot,l];
      const n=10;
      for(let k=0;k<n;k++){const y=SCH.bot-k*(SCH.bot-SCH.top)/n;const hx=x;const hc=r.color==="toutes"?RB_STOPS[k%RB_STOPS.length]:(COLORS[r.color]?.hex||"#888");
        svg+=bi?`<g transform="translate(${hx} ${y.toFixed(1)}) rotate(${k%2?30:-30})"><path d="M0-10A10 10 0 0 0 0 10z" fill="${c1(r)}"/><path d="M0-10A10 10 0 0 1 0 10z" fill="${c2(r)}"/><circle r="10" fill="none" stroke="#13233F" stroke-width="1.8"/></g>`:`<circle cx="${hx}" cy="${y.toFixed(1)}" r="10" fill="${hc}" stroke="${ring||"#13233F"}" stroke-width="${ring?4:1.8}"/>`;holds.push([Math.round(hx),Math.round(y),10,l,null,r.id])}
      const bg=r.color==="toutes"?"url(#rbv)":colHex(r);const fg=r.color==="toutes"||bi||!DARK_TXT[r.color]?"#fff":"#13233F";
      svg+=`<rect x="${x-24}" y="${SCH.bot+6}" width="48" height="26" rx="6" fill="${bg}" stroke="${ring||"#13233F"}" stroke-width="2"/>${bi?`<path d="M${x} ${SCH.bot+7}h23v24h-23z" fill="${c2(r)}"/><rect x="${x-24}" y="${SCH.bot+6}" width="48" height="26" rx="6" fill="none" stroke="#13233F" stroke-width="2"/>`:""}<text x="${x}" y="${SCH.bot+25}" text-anchor="middle" font-size="17" font-weight="900" font-family="Arial Narrow,Arial" fill="${fg}" ${r.color==="toutes"||bi?'stroke="#13233F" stroke-width="3" paint-order="stroke"':""}>${esc(r.grade)}</text>`});
  });
  svg+=`</svg>`;
  return {W,lanes,relais,holds,lines,src:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg)};
}
function wallById(id){const w=id&&S.walls&&S.walls[id];
  if(w&&w.kind==="schema"){const g=schemaGeo(w);const m=40;return Object.assign({},w,{lanes:g.lanes,relais:g.relais,holds:g.holds,lines:g.lines,src:g.src,vb:{x:-m,y:-m/2,w:g.W+2*m,h:SCH.H+m},box:{x:0,y:0,w:g.W,h:SCH.H}})}
  if(w){const W=w.img.w,H=w.img.h,m=Math.round(W*.03);return Object.assign({},w,{src:wallSrc(w),vb:{x:-m,y:-m,w:W+2*m,h:H+2*m},box:{x:0,y:0,w:W,h:H}})}return builtinWall()}
function rawWall(id){return id&&S.walls[id]?S.walls[id]:null}
function allWalls(){return [builtinWall(),...Object.keys(S.walls||{}).map(wallById)]}
function applyWall(w){CUR=w;LANE_ORDER=w.laneOrder;LANE_POLY=w.lanes;HOLDS=w.holds;RELAIS=w.relais;VB=w.vb;IMG=w.box;WALL_IMG=w.src;SC=Math.max(.4,w.box.w/1115);RT_C=null}
function classWall(){const c=cls();return wallById(c&&c.wallId)}
function saveWall(id){RT_C=null;if(!id||id==="scsc"||!S.walls[id])mark("config");else mark("w_"+id)}
let RT_C=null;
function RT(){if(RT_C)return RT_C;const m={};allWalls().forEach(w=>(w.routes||[]).forEach(r=>{m[r.id]=Object.assign({},r,{_w:w.id})}));return RT_C=m}
function routesOf(lane){return ((CUR||builtinWall()).routes||[]).filter(r=>r.lane===lane).sort((a,b)=>gIdx(b.grade)-gIdx(a.grade))}
function laneH(l){const w=CUR||builtinWall();const v=(w.laneHeights||{})[l];return v>0?v:(w.defaultHeight||7)}
function laneHW(wid,l){const w=wallById(wid==="scsc"?null:wid);const v=(w.laneHeights||{})[l];return v>0?v:(w.defaultHeight||7)}
function sessList(cid){return Object.values(S.sessions).filter(s=>s.classId===cid).sort((a,b)=>a.date.localeCompare(b.date)||(a.created||0)-(b.created||0))}
function curSess(){return S.sessions[UI.sessionId]||null}
function curIdx(){const l=sessList(UI.classId);const i=l.findIndex(s=>s.id===UI.sessionId);return i<0?l.length-1:i}
function students(c){return (c?.students||[]).filter(x=>!x.hidden).sort((a,b)=>(a.nom||"").localeCompare(b.nom||"","fr")||(a.prenom||"").localeCompare(b.prenom||"","fr"))}
function stName(s){return s?(`${s.prenom||""} ${(s.nom||"").toUpperCase()}`.trim()||"Élève sans nom"):"?"}
function stById(id){return (cls()?.students||[]).find(s=>s.id===id)}
const isProf=()=>UI.view!=="kiosk";
function hexRgb(h){h=String(h).replace("#","");return [0,2,4].map(i=>parseInt(h.substr(i,2),16))}
function routeForHold(lane,hex,x,y){const c=hexRgb(hex);const best=(l)=>{let b=null,bd=1e12;routesOf(l).filter(r=>r.color!=="toutes"&&CREF[r.color]).forEach(r=>CREF[r.color].forEach(h=>{const d=hexRgb(h).reduce((a,v,i)=>a+(v-c[i])**2,0);if(d<bd){bd=d;b=r}}));return [b,bd]};
  let [b,bd]=best(lane);if(b&&bd<3500)return b.id;const i=LANE_ORDER.indexOf(lane);
  let pick=null,pd=1e9;
  for(const l of [LANE_ORDER[i-1],LANE_ORDER[i+1]].filter(l=>l&&(l.endsWith("bis")||lane.endsWith("bis")))){const [b2,d2]=best(l);if(!b2||d2>=3500)continue;
    const dist=x==null?0:laneDist(l,x,y);if(dist<pd){pd=dist;pick=b2}}
  if(pick)return pick.id;return b?b.id:routeForHold0(lane,hex)}
function laneDist(l,x,y){const P=LANE_POLY[l];const xs=[];for(let i=0;i<P.length;i++){const[x1,y1]=P[i],[x2,y2]=P[(i+1)%P.length];if(y1!==y2&&y>=Math.min(y1,y2)&&y<=Math.max(y1,y2))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))}
  if(!xs.length){let m=1e9;P.forEach(([px,py])=>{m=Math.min(m,Math.hypot(px-x,py-y))});return m}const a=Math.min(...xs),b=Math.max(...xs);return x<a?a-x:x>b?x-b:0}
function routeForHold0(lane,hex){const rs=routesOf(lane);const cand=rs.filter(r=>r.color!=="toutes"&&CREF[r.color]);if(!cand.length)return rs[0]?.id;const c=hexRgb(hex);let best=cand[0],bd=1e12;cand.forEach(r=>CREF[r.color].forEach(h=>{const d=hexRgb(h).reduce((a,v,i)=>a+(v-c[i])**2,0);if(d<bd){bd=d;best=r}}));return best.id}
function relaisPos(lane,x){const arr=RELAIS[lane];if(!arr||!arr.length){const sp=vSpan(LANE_POLY[lane],x);return [x,sp?sp[0]+14:60]}return arr.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)}
function nearestHold(p,max){let best=null,bd=max*max;HOLDS.forEach(h=>{const d=(h[0]-p.x)**2+(h[1]-p.y)**2;if(d<bd){bd=d;best=h}});return best}
function canDelete(c){return isProf()||(Date.now()-c.ts<15*60*1000)}
function dayCounts(s,stId){let cl=0,be=0;if(s)s.climbs.forEach(c=>{if(c.st===stId)cl++;if(c.ass===stId)be++});return {cl,be}}
function medalDay(s,stId){const m=S.config.medal;const d=dayCounts(s,stId);return d.cl>=m.climbs&&d.be>=m.belays}
function medalCount(cid,stId,upto){let ss=sessList(cid);if(upto!=null)ss=ss.slice(0,upto+1);return ss.filter(s=>medalDay(s,stId)).length}
function crownOf(s){if(!s)return null;let best=null,bp=0;students(cls()).forEach(st=>{const p=statsFor([s],st.id).points;if(p>bp){bp=p;best=st.id}});return best}
const MEDAL_SVG=`<svg class="medal" viewBox="0 0 20 27" aria-hidden="true"><path d="M4 0h5l3 10H7z" fill="#2E67C9"/><path d="M16 0h-5L8 10h5z" fill="#C92A2A"/><circle cx="10" cy="17.5" r="7.5" fill="#F2B705" stroke="#A87900" stroke-width="1.6"/><path d="M10 13.3l1.3 2.6 2.8.4-2 2 .5 2.8-2.6-1.4-2.6 1.4.5-2.8-2-2 2.8-.4z" fill="#fff" opacity=".9"/></svg>`;
const CROWN_SVG=`<svg class="crown" viewBox="0 0 26 20" aria-hidden="true"><path d="M2 17h22l-2.2-12-5.3 5.2L13 2l-3.5 8.2L4.2 5z" fill="#F2B705" stroke="#8A6500" stroke-width="1.4" stroke-linejoin="round"/><circle cx="13" cy="2" r="1.6" fill="#F2B705"/></svg>`;
/* ---------- défis du jour, XP et niveaux ---------- */
const LEVELS=[[0,"Fourmi","🐜"],[25,"Gecko","🦎"],[60,"Écureuil","🐿️"],[110,"Bouquetin","🐐"],[180,"Panthère des neiges","🐆"],[270,"Aigle","🦅"],[400,"Légende","🐉"]];
const XP_C=new Map();
function levelOf(xp){let i=0;LEVELS.forEach((l,j)=>{if(xp>=l[0])i=j});const cur=LEVELS[i],nx=LEVELS[i+1];return {i,name:cur[1],emo:cur[2],min:cur[0],next:nx?nx[0]:null,nextName:nx?nx[1]:null,nextEmo:nx?nx[2]:null,prog:nx?(xp-cur[0])/(nx[0]-cur[0]):1}}
function defisFor(st,s,stId){
  const rt=RT();const mine=s.climbs.filter(k=>k.st===stId);const bel=s.climbs.filter(k=>k.ass===stId).length;
  const N=clamp(Math.round(st.attSess?st.att/st.attSess:2)+1,2,6);
  const list=[{id:"vol",emo:"🧗",lab:`${N} voies`,full:`Grimpe ${N} voies`,cur:Math.min(mine.length,N),goal:N}];
  if(st.maxIdx>=0){const g=Math.min(11.5,Math.floor(st.maxIdx)+1);const ok=mine.some(k=>{const r=rt[k.route];return r&&gIdx(r.grade)>=g&&(k.top||k.pct>=.5)});
    list.push({id:"dep",emo:"📈",lab:`Mi-voie ${idxLabel(g)}`,full:`Atteins la moitié d’une voie en ${idxLabel(g)} ou plus`,cur:ok?1:0,goal:1})}
  else if(st.bestPct>0){const ok=mine.some(k=>k.top||k.pct>st.bestPct+.001);list.push({id:"dep",emo:"📈",lab:`Plus haut que ${Math.round(st.bestPct*100)} %`,full:`Bats ton record : monte plus haut que ${Math.round(st.bestPct*100)} %`,cur:ok?1:0,goal:1})}
  else{const ok=mine.some(k=>k.top||k.pct>=.5);list.push({id:"dep",emo:"📈",lab:"Mi-hauteur",full:"Monte au moins à la moitié d’une voie",cur:ok?1:0,goal:1})}
  const ok3=mine.some(k=>!st.tried.has(k.route));list.push({id:"dec",emo:"🧭",lab:"Nouvelle voie",full:"Essaie une voie que tu n’as jamais tentée",cur:ok3?1:0,goal:1});
  list.push({id:"equ",emo:"🤝",lab:"2 assurages",full:"Assure 2 camarades",cur:Math.min(bel,2),goal:2});
  list.forEach(d=>d.done=d.cur>=d.goal);return list;
}
function xpData(cid,stId,upto){
  const key=cid+"|"+stId+"|"+upto;if(XP_C.has(key))return XP_C.get(key);
  const rt=RT();let ss=sessList(cid);if(upto!=null)ss=ss.slice(0,upto+1);
  const st={att:0,attSess:0,maxIdx:-1,bestPct:0,tried:new Set(),best:{}};let xp=0,records=0,defisDone=0;let last=null,lastXp=0;
  ss.forEach((s,si)=>{const x0=xp;const defis=defisFor(st,s,stId);
    const mine=s.climbs.filter(k=>k.st===stId).sort((a,b)=>a.ts-b.ts);
    mine.forEach(k=>{const r=rt[k.route];xp+=1;if(k.top)xp+=k.mode==="tete"?3:k.mode==="magique"?2.5:2;if(!st.tried.has(k.route)){xp+=2;st.tried.add(k.route)}
      const gi=r?gIdx(r.grade):-1;if(k.top&&gi>st.maxIdx){xp+=5;records++;st.maxIdx=gi}
      const pb=st.best[k.route]||0;const pc=k.top?1:k.pct;if(!k.top&&pb>0&&pc>=pb+.1){xp+=2;records++}if(pc>pb)st.best[k.route]=pc;if(pc>st.bestPct&&!k.top)st.bestPct=Math.max(st.bestPct,pc)});
    xp+=2*s.climbs.filter(k=>k.ass===stId).length;
    const nd=defis.filter(d=>d.done).length;xp+=5*nd+(nd===defis.length?10:0);defisDone+=nd;
    if(mine.length){st.att+=mine.length;st.attSess++}
    last={s,defis,gained:xp-x0}});
  const res={xp,level:levelOf(xp),records,defisDone,last};XP_C.set(key,res);return res;
}
function lvlChip(stId,upto){const d=xpData(UI.classId,stId,upto);return `<span class="lvl" title="${esc(d.level.name)} · ${d.xp} XP">${d.level.emo}</span>`}
function defisStrip(stId){
  const k=curIdx();const d=xpData(UI.classId,stId,k);const L=d.level;const defs=d.last?d.last.defis:[];const nd=defs.filter(x=>x.done).length;
  return `<div class="defis"><div class="lvlbox" title="${d.xp} XP"><span class="lvl-emo">${L.emo}</span><div><b>${esc(L.name)}</b><div class="xpbar"><i style="width:${Math.round(L.prog*100)}%"></i></div><span class="small">${d.xp} XP${L.next?` · ${L.next-d.xp} avant ${L.nextEmo} ${esc(L.nextName)}`:" · niveau max !"}</span></div></div>
   <div class="dchips"><span class="dtitle">Défis du jour <b>${nd}/${defs.length}</b></span>${defs.map(x=>`<span class="dchip ${x.done?"done":""}" title="${esc(x.full)}"><i>${x.done?"✔":x.emo}</i>${esc(x.lab)}${x.goal>1&&!x.done?` <small>${x.cur}/${x.goal}</small>`:""}</span>`).join("")}${nd===defs.length&&defs.length?`<span class="dchip perfect">🌟 Séance parfaite</span>`:""}</div></div>`;
}
function classGoalHtml(s){if(!s)return"";const c=cls();const rt=RT();const per=S.config.classGoalPer||12;const pres=Math.max(1,(s.present||[]).length);const goal=Math.max(30,Math.round(pres*per/10)*10);
  let m=0;s.climbs.forEach(k=>m+=climbM(k,rt));const pct=Math.min(1,m/goal);
  return `<div class="cgoal ${pct>=1?"won":""}"><span>${pct>=1?"🏆":"🎯"} Défi du jour de la classe</span><div class="cbar"><i style="width:${Math.round(pct*100)}%"></i></div><b>${fmtN(m,0)} / ${goal} m${pct>=1?" · réussi !":""}</b></div>`}

function medalsHtml(stId,s,upto,crown){const n=medalCount(UI.classId,stId,upto);const today=s&&medalDay(s,stId);let h=lvlChip(stId,upto);
  if(crown===stId)h+=`<span class="mtag crownt" title="Meilleur grimpeur de la séance">${CROWN_SVG}</span>`;
  if(n)h+=`<span class="mtag ${today?"today":""}" title="${n} médaille${n>1?"s":""} d’investissement${today?", dont une aujourd’hui":""}">${MEDAL_SVG}${n>1?`<b>×${n}</b>`:""}</span>`;
  h+=badgesInline(stId,upto);
  return h?`<span class="meds">${h}</span>`:""}
function medalProgress(s,stId){const m=S.config.medal;const d=dayCounts(s,stId);return `${Math.min(d.cl,m.climbs)}/${m.climbs} voies · ${Math.min(d.be,m.belays)}/${m.belays} assurages`}

/* ---------- calculs ---------- */

function cart(r,size){if(!r)return `<span class="cart" style="background:#ccc">?</span>`;const big=size&&size>20;const rb=r.color==="toutes";
  const bi=r.color==="bicolore";const bg=rb?RAINBOW:bi?`linear-gradient(90deg,${c1(r)} 50%,${c2(r)} 50%)`:(COLORS[r.color]?.hex||"#888");const fg=rb||bi?"#fff":DARK_TXT[r.color]?"#13233F":"#fff";
  const ring=COLORS[r.color]?.ring;
  return `<span class="cart${big?" big":""}${rb||bi?" rb":""}" style="background:${bg};color:${fg}${ring?`;border-color:${ring};box-shadow:0 0 0 2px ${ring} inset`:""}" title="${esc(colLabel(r)+(r.name?" · "+r.name:""))}">${esc(r.lane)}</span>`}
function rbDisc(rad){const n=RB_STOPS.length;let h="";for(let i=0;i<n;i++){const a0=i/n*2*Math.PI-Math.PI/2,a1=(i+1)/n*2*Math.PI-Math.PI/2;h+=`<path d="M0 0L${(rad*Math.cos(a0)).toFixed(2)} ${(rad*Math.sin(a0)).toFixed(2)}A${rad} ${rad} 0 0 1 ${(rad*Math.cos(a1)).toFixed(2)} ${(rad*Math.sin(a1)).toFixed(2)}z" fill="${RB_STOPS[i]}"/>`}return h}
function routeLabel(r){if(!r)return"Voie supprimée";return `${colLabel(r)}${r.name?" · "+r.name:""}`}
function leadF(m){return m==="tete"?1+(S.config.leadBonus??50)/100:m==="magique"?1+Math.min(S.config.magBonus??20,Math.max(0,(S.config.leadBonus??50)-1))/100:1}
/* part des points selon la hauteur atteinte : top = 100 %, 3/4 = 50 %, moitié = 30 %, 1/4 = 10 % */
function partF(p){const X=[0,.25,.5,.75,1],Y=[0,.1,.3,.5,.7];p=Math.max(0,Math.min(1,+p||0));for(let i=1;i<X.length;i++)if(p<=X[i])return Y[i-1]+(Y[i]-Y[i-1])*(p-X[i-1])/(X[i]-X[i-1]);return .7}
function climbScore(c,rt){const r=rt[c.route];if(!r)return 0;const p=gPts(r.grade);return Math.round((c.top?p:p*partF(c.pct))*leadF(c.mode))}
function climbM(c,rt){const r=rt[c.route];if(!r)return 0;return laneHW(r._w,r.lane)*(c.top?1:c.pct)}
const OBJ_C=new Map();
function escObjBonus(){const m=S.config.medal||{};if(Array.isArray(m.bonusQ)&&m.bonusQ.length===4)return m.bonusQ;return [10,20,30,50]}
function objQuart(s,stId){const ss=sessList(s.classId);const k=ss.indexOf(s);const key=s.classId+"|"+k;let m=OBJ_C.get(key);
  if(!m){const c=S.classes[s.classId];const prev=ss.slice(0,Math.max(0,k));const L=students(c).map(st=>({id:st.id,v:statsFor(prev,st.id,true).points})).sort((a,b)=>b.v-a.v);const n=Math.max(1,L.length);m={};
    L.forEach(x=>{const f=L.findIndex(y=>y.v===x.v);const g=L.filter(y=>y.v===x.v).length;m[x.id]=Math.min(3,Math.floor((f+(g-1)/2)*4/n))});OBJ_C.set(key,m)}
  return m[stId]??3}
function statsFor(sessions,stId,noObj){
  const rt=RT();const best={};let meters=0,n=0,allPts=0;
  for(const s of sessions)for(const c of s.climbs){if(c.st!==stId)continue;n++;meters+=climbM(c,rt);allPts+=climbScore(c,rt);
    const sc=climbScore(c,rt);const b=best[c.route];const pct=c.top?1:c.pct;
    if(!b||(c.top&&!b.top)||(c.top===b.top&&(sc>b.score||(sc===b.score&&pct>b.pct))))best[c.route]=Object.assign({top:c.top,pct,score:sc},b&&b.lead?{lead:true}:{});if(c.top&&c.mode==="tete")best[c.route].lead=true;}
  let points=allPts,tops=0,partials=0,maxIdx=-1;
  for(const[rid,b]of Object.entries(best)){if(b.top){tops++;const i=gIdx(rt[rid]?.grade);if(i>maxIdx)maxIdx=i}else partials++}
  const _c0=cls();const _sids=new Set(sessions.map(x=>x.id));const bpPts=((_c0&&_c0.bp&&_c0.bp[stId])||[]).filter(e=>_sids.has(e.sid)).reduce((a,e)=>a+e.pts*escVal(),0);points+=bpPts;
  let objN=0,objPts=0;if(!noObj){const OB=escObjBonus();if(OB.some(v=>v))for(const s of sessions)if(medalDay(s,stId)){objN++;objPts+=Number(OB[objQuart(s,stId)])||0}}points+=objPts;
  let assPts=0,assN=0;for(const s of sessions)for(const c of s.climbs){if(c.ass!==stId||c.st===stId)continue;assN++;assPts+=Math.round(climbScore(c,rt)/2)}points+=assPts;
  const eb={};for(const s of sessions)for(const e of (s.exos||[])){if(e.st!==stId)continue;const v=exoPts(e);if(!(eb[e.ex]>=v))eb[e.ex]=v}const exo=Object.values(eb).reduce((a,b)=>a+b,0);points+=exo;
  const leads=Object.values(best).filter(b=>b.lead).length;return {best,points,tops,partials,maxIdx,meters,n,leads,exo,exN:Object.keys(eb).length,assPts,assN,objPts,objN,bpPts};
}
function modeMax(ss,stId,lead){const rt=RT();let mi=-1,n=0;for(const s of ss)for(const c of s.climbs){if(c.st!==stId||!c.top||(c.mode==="tete")!==lead)continue;const i=gIdx(rt[c.route]?.grade);if(i<0)continue;if(i>mi){mi=i;n=1}else if(i===mi)n++}return {mi,n}}
function progression(ss,stId){let first=null;for(const s of ss){const t=statsFor([s],stId);if(t.tops>0){first=t.maxIdx;break}}if(first===null)return 0;return statsFor(ss,stId).maxIdx-first}
function confirmsOf(c,stId){const cf=(c&&c.confirm||{})[stId];if(cf)return cf;const ch=((c&&c.checks||{})[stId]||[]);return ch.length>=3?[{ts:ch[2].ts,sid:ch[2].sid}]:[]}
function permit(cid,stId,upto){
  const cfg=S.config;const c=S.classes[cid];const cf=confirmsOf(c,stId);
  let ss=sessList(cid);if(upto!=null)ss=ss.slice(0,upto+1);
  const lastS=ss[ss.length-1];const limit=lastS?Math.max(lastS.created||0,Date.now()):Date.now();
  const conf=cf.filter(x=>upto==null||!lastS||ss.some(s=>s.id===x.sid)||x.ts<=limit).slice(-1)[0];
  if(!conf)return {pts:null,hist:[],validated:false,confirmed:false,revoked:false,everConfirmed:cf.length>0};
  const vts=conf.ts;let pts=cfg.permitStart;const hist=[];let started=false,revoked=false;
  for(const s of ss){if(!started){if(s.id===conf.sid||(s.created||0)>=vts)started=true;else continue}
    const r=s.remarks.filter(x=>x.st===stId&&(x.ts||0)>=vts).sort((a,b)=>a.ts-b.ts);
    const present=(s.present||[]).includes(stId)||r.length||s.climbs.some(c2=>c2.st===stId||c2.ass===stId);
    if(!present){hist.push({s,absent:true,pts});continue}
    const before=pts;pts=Math.max(0,pts-r.length);let bonus=0;
    if(pts===0){hist.push({s,r,before,pts,bonus,revoked:true});revoked=true;break}
    if(cfg.permitBonus!==false&&!r.length&&s.closed&&pts<cfg.permitCap){pts++;bonus=1}
    hist.push({s,r,before,pts,bonus,pending:cfg.permitBonus!==false&&!r.length&&!s.closed});}
  return {pts,hist,validated:!revoked,confirmed:true,revoked,since:vts,everConfirmed:true};
}
const PI={
  ok:`<svg class="pico" viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1l10 4v7c0 7-4.5 11.5-10 13C6.5 23.5 2 19 2 12V5z" fill="#11894A"/><path d="M7 13l3.5 3.5L17.5 9" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  warn:`<svg class="pico" viewBox="0 0 26 24" aria-hidden="true"><path d="M13 1.5L25 22.5H1z" fill="#F08C00" stroke="#9A5500" stroke-width="1.2" stroke-linejoin="round"/><path d="M13 8.5v7" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><circle cx="13" cy="19" r="1.7" fill="#fff"/></svg>`,
  danger:`<svg class="pico pulse" viewBox="0 0 26 26" aria-hidden="true"><path d="M8.2 1h9.6L25 8.2v9.6L17.8 25H8.2L1 17.8V8.2z" fill="#D7261E" stroke="#7A0F0A" stroke-width="1.2"/><path d="M13 6.5v8.5" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="13" cy="19.3" r="2" fill="#fff"/></svg>`,
  off:`<svg class="pico" viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1l10 4v7c0 7-4.5 11.5-10 13C6.5 23.5 2 19 2 12V5z" fill="#4A5361"/><path d="M8 9l8 8M16 9l-8 8" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>`,
  none:`<svg class="pico" viewBox="0 0 24 26" aria-hidden="true"><path d="M12 1l10 4v7c0 7-4.5 11.5-10 13C6.5 23.5 2 19 2 12V5z" fill="none" stroke="#8A97A8" stroke-width="2" stroke-dasharray="3 2.5"/></svg>`
};
function permitStatus(pm){if(!pm.confirmed)return pm.everConfirmed?["st0","Permis retiré · à revalider",PI.off]:["stN","Pas encore assureur confirmé",PI.none];
  if(pm.revoked)return["st0","Permis retiré · à revalider",PI.off];
  if(pm.pts>=4)return["st5","Assureur confirmé",PI.ok];if(pm.pts>=2)return["st1","Vigilance",PI.warn];return["st0","Dernier point !",PI.danger]}
function karas(p,big){const cap=S.config.permitCap;let h="";for(let i=0;i<cap;i++)h+=`<svg class="kara ${i<p?"on":"off"}" viewBox="0 0 20 34" aria-hidden="true"><path d="M7 3h6a5 5 0 0 1 5 5v16a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7V8a5 5 0 0 1 5-5z" stroke-width="3"/><path d="M14 9v13" stroke-width="2.2"/></svg>`;return `<span class="karas${big?" big":""}" role="img" aria-label="${p} point${p>1?"s":""} sur ${cap}">${h}</span>`}
function pIco(stId){if(!stId||!UI.classId)return"";const pm=permit(UI.classId,stId);const[,lb,ic]=permitStatus(pm);return `<span class="nico" title="${esc(lb)}${pm.validated?" · "+pm.pts+" pt"+(pm.pts>1?"s":""):""}">${ic}</span>`}
function canRetrait(stId){if(!(isProf()||UI.view==="kiosk"))return false;const s=curSess();if(!s||s.closed)return false;return permit(UI.classId,stId).validated}
function retBtn(stId,label){return canRetrait(stId)?`<button class="btn sm danger rbtn" data-act="remark" data-id="${stId}" title="Retirer un point d’assurage" aria-label="Retirer un point d’assurage à ${esc(stName(stById(stId)))}">${label||"−1 assurage"}</button>`:""}
function permitIcons(cid,stId,upto,big){const pm=permit(cid,stId,upto);const[cl,lb,ic]=permitStatus(pm);return `<span class="pstat${big?" big":""}" title="${esc(lb)}">${pm.validated?karas(pm.pts,big):`<span class="small ${cl}">${big?esc(lb):pm.confirmed?"":pm.everConfirmed?"retiré":"non confirmé"}</span>`}</span>`}
function assCount(cid,stId){let n=0;sessList(cid).forEach(s=>s.climbs.forEach(c=>{if(c.ass===stId)n++}));return n}
function retraitsCount(cid,stId){const c=S.classes[cid];const cf=confirmsOf(c,stId);if(!cf.length)return 0;const t0=cf[0].ts;let n=0;sessList(cid).forEach(s=>s.remarks.forEach(r=>{if(r.st===stId&&(r.ts||0)>=t0)n++}));return n}
function noteFor(c,stId){
  const cfg=S.config;const ss=sessList(c.id);const st=statsFor(ss,stId);
  const fl=gIdx(cfg.floor),ce=gIdx(cfg.ceil);const lvl=st.maxIdx<0?0:clamp((st.maxIdx-fl)/Math.max(.5,ce-fl),0,1);
  const adv=ss.map(x=>window.EPS_ADON?EPS_ADON(c.atpId,stId,x.date):"");const nA=adv.filter(v=>v==="A").length,nD=adv.filter(v=>v==="D").length;const pr=ss.length?(ss.length-nA-nD)/ss.length:1;const neutral=ss.length>0&&pr===0&&!st.n;
  const vol=clamp(st.tops/Math.max(1,cfg.target*pr),0,1);const share=clamp(cfg.levelShare,0,100)/100;
  const W=cfg.weights;const perf=(lvl*share+vol*(1-share))*W.perf;
  const pmo=permit(c.id,stId);const pm=pmo.pts;const nr=retraitsCount(c.id,stId);
  const ass=confirmsOf(c,stId).length?Math.max(0,W.ass-nr*(cfg.assStep??1)):0;
  const ev=(c.evals||{})[stId]||{};const vals=cfg.criteria.map((_,i)=>ev[i]);const done=vals.filter(v=>v!=null).length;
  const cm=cfg.critMax||4;const crit=vals.map(v=>v==null?0:(v+1)/4*cm);const prof=crit.reduce((a,v)=>a+v,0);
  const max=W.perf+W.ass+cm*cfg.criteria.length||1;const total=neutral?(ass+prof)/Math.max(1,max-W.perf)*20:(perf+ass+prof)/max*20;
  return {perf,ass,prof,crit,total,done,vals,st,pm,nr,max,nA,nD,neutral};
}
const BG=(bg,ring,g)=>`<svg class="bdg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.2" fill="${bg}" stroke="${ring}" stroke-width="1.3"/>${g}</svg>`;
const BADGES=[
  {id:"fire",n:"En feu",d:"5 tops dans une même séance",icon:BG("#FFE3E3","#E03131",`<path d="M12 3.6c1 3.6 5.5 5 5.5 10a5.5 5.5 0 0 1-11 0c0-2.8 1.8-4 2.2-6.2 1 1 1.7 2 1.8 3.2C11.6 8.6 12.4 6.7 12 3.6z" fill="#FF6B00"/><path d="M12 11c.5 1.8 2.6 2.5 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.3.9-2 1.1-3 .6.5.9 1 .9 1.6.5-.9.8-1.9.6-3.2z" fill="#FFD43B"/>`),t:x=>x.maxTopsDay>=5},
  {id:"n6",n:"Niveau 6",d:"Un top en 6A ou plus",icon:BG("#FFF3BF","#F08C00",`<path d="M13.6 3.2L6.4 13.3h4.7l-1.4 7.5 7.9-10.4h-4.8z" fill="#FAB005" stroke="#D9480F" stroke-width="1.1" stroke-linejoin="round"/>`),t:x=>x.st.maxIdx>=gIdx("6A")},
  {id:"prog",n:"Fusée",d:"Un niveau gagné depuis ta première séance",icon:BG("#E5DBFF","#7048E8",`<path d="M10.5 15.6c.3 2 1 3.4 1.5 4.7.5-1.3 1.2-2.7 1.5-4.7z" fill="#FF922B"/><path d="M8.7 12.4L6.4 15.9l3-.6zM15.3 12.4l2.3 3.5-3-.6z" fill="#F03E3E"/><path d="M12 3.2c3 2.2 4 5.6 3.4 9.5L12 15.6l-3.4-2.9C8 8.8 9 5.4 12 3.2z" fill="#fff" stroke="#5F3DC4" stroke-width="1.1"/><circle cx="12" cy="8.8" r="1.8" fill="#4DABF7" stroke="#5F3DC4" stroke-width=".9"/>`),t:x=>x.prog>=1},
  {id:"col",n:"Collectionneur",d:"10 voies différentes réussies",icon:BG("#FFF9DB","#F59F00",`<path d="M12 4.2l2.3 4.7 5.2.8-3.8 3.6.9 5.2L12 16l-4.6 2.5.9-5.2-3.8-3.6 5.2-.8z" fill="#FCC419" stroke="#E67700" stroke-width="1.1" stroke-linejoin="round"/><circle cx="18.6" cy="5.4" r="1.3" fill="#FAB005"/><circle cx="5.3" cy="6.4" r=".9" fill="#FAB005"/><circle cx="19" cy="17.5" r=".8" fill="#FAB005"/>`),t:x=>x.st.tops>=10},
  {id:"m100",n:"Centenaire",d:"100 m grimpés depuis le début du cycle",icon:BG("#D0EBFF","#1C7ED6",`<path d="M3.6 18.6l6-9.6 3 4.3 2-2.8 6 8.1z" fill="#495057"/><path d="M9.6 9l2 2.9-1.2-.6-.8.9-.9-.8-1.1.4z" fill="#fff"/><path d="M9.6 9V4.3" stroke="#212529" stroke-width="1.1"/><path d="M9.6 4.3l3.4 1.2-3.4 1.2z" fill="#F03E3E"/>`),t:x=>x.st.meters>=100},
  {id:"lanes",n:"Explorateur",d:"Des tops dans 6 couloirs différents",icon:BG("#E6FCF5","#0CA678",`<circle cx="12" cy="12" r="7" fill="#fff" stroke="#0CA678" stroke-width="1.6"/><path d="M12 6.6l1.9 5.4h-3.8z" fill="#F03E3E"/><path d="M12 17.4L10.1 12h3.8z" fill="#343A40"/><circle cx="12" cy="12" r="1" fill="#fff" stroke="#343A40" stroke-width=".7"/>`),t:x=>x.lanes>=6},
  {id:"full",n:"Couloir complet",d:"Toutes les voies d’un couloir réussies",icon:BG("#FFF0F6","#C2255C",`<path d="M8 6.1H5.6a2.6 2.6 0 0 0 2.7 3.7M16 6.1h2.4a2.6 2.6 0 0 1-2.7 3.7" fill="none" stroke="#E67700" stroke-width="1.3"/><path d="M8 4.8h8v4.4a4 4 0 0 1-8 0z" fill="#FCC419" stroke="#E67700" stroke-width="1.1"/><path d="M11 13.2h2v2.5h-2z" fill="#E67700"/><rect x="8.3" y="15.6" width="7.4" height="2.8" rx=".8" fill="#C2255C"/>`),t:x=>x.full},
  {id:"ange",n:"Ange gardien",d:"10 assurages notés avec un permis valide",icon:BG("#EBFBEE","#2B8A3E",`<ellipse cx="12" cy="5.3" rx="3.4" ry="1.2" fill="none" stroke="#FAB005" stroke-width="1.5"/><path d="M10.4 12.5C7.6 9.3 4.2 10 4.1 13c2 .1 3.6.6 6.3 1.4zM13.6 12.5c2.8-3.2 6.2-2.5 6.3.5-2 .1-3.6.6-6.3 1.4z" fill="#fff" stroke="#2B8A3E" stroke-width=".9"/><path d="M12 18.8s-3.7-2.4-3.7-5.1a2 2 0 0 1 3.7-1.2 2 2 0 0 1 3.7 1.2c0 2.7-3.7 5.1-3.7 5.1z" fill="#F06595"/>`),t:x=>x.belays>=10&&x.permitOk},
  {id:"fidele",n:"Assidu",d:"A grimpé à chaque séance (3 minimum)",icon:BG("#F4FCE3","#5C940D",`<rect x="5" y="6.2" width="14" height="12.8" rx="2" fill="#fff" stroke="#5C940D" stroke-width="1.3"/><path d="M5 8.2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1.6H5z" fill="#74B816"/><path d="M8.5 4.6v3M15.5 4.6v3" stroke="#5C940D" stroke-width="1.5" stroke-linecap="round"/><path d="M8.8 13.8l2.2 2.2 4.2-4.4" fill="none" stroke="#2B8A3E" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`),t:x=>x.nSess>=3&&x.attended===x.nSess},
  {id:"tenace",n:"Infatigable",d:"8 voies tentées dans une même séance, réussies ou non",icon:BG("#FFF4E6","#E8590C",`<path d="M7.6 9.2c-1.6 0-2.9 1.3-2.9 2.8s1.3 2.8 2.9 2.8c2.6 0 6.2-5.6 8.8-5.6 1.6 0 2.9 1.3 2.9 2.8s-1.3 2.8-2.9 2.8c-2.6 0-6.2-5.6-8.8-5.6z" fill="none" stroke="#FD7E14" stroke-width="2.3" stroke-linecap="round"/>`),t:x=>x.maxTriesDay>=8},
  {id:"lead",n:"Premier de cordée",d:"3 voies différentes réussies en tête",icon:BG("#FFE8CC","#E8590C",`<rect x="7" y="3.6" width="5.4" height="8.4" rx="2.7" fill="none" stroke="#E8590C" stroke-width="1.8"/><rect x="11.6" y="12" width="5.4" height="8.4" rx="2.7" fill="none" stroke="#E8590C" stroke-width="1.8"/><path d="M10 11.4l4 1.8" stroke="#343A40" stroke-width="2.6" stroke-linecap="round"/>`),t:x=>x.st.leads>=3}
];

function badgeData(c,stId,upto){
  let ss=sessList(c.id);if(upto!=null)ss=ss.slice(0,upto+1);const st=statsFor(ss,stId);const rt=RT();
  let maxTopsDay=0,attended=0,belays=0,maxTriesDay=0;ss.forEach(s=>{const d=statsFor([s],stId);maxTriesDay=Math.max(maxTriesDay,d.n);maxTopsDay=Math.max(maxTopsDay,s.climbs.filter(k=>k.st===stId&&k.top).length);if(d.n)attended++;s.climbs.forEach(k=>{if(k.ass===stId)belays++})});
  const topLanes=new Set();Object.entries(st.best).forEach(([rid,b])=>{if(b.top&&rt[rid])topLanes.add(rt[rid].lane)});
  const full=LANE_ORDER.some(l=>{const rs=routesOf(l);return rs.length>1&&rs.every(r=>st.best[r.id]?.top)});
  const x={st,maxTopsDay,maxTriesDay,prog:progression(ss,stId),lanes:topLanes.size,full,belays,permitOk:permit(c.id,stId,upto).validated,attended,nSess:ss.length};
  return BADGES.map(b=>({...b,ok:!!b.t(x)}));
}
function badgePop(){const c=cls();const id=UI.st;if(!id||!c||!window.EPS_BPOP){window.EPS_BPOP&&EPS_BPOP(SR,null);return}const row=SR.querySelector(`.mrow[data-id="${id}"],.k-name[data-id="${id}"]`);if(!row){EPS_BPOP(SR,null);return}
  const L=badgeData(c,id,curIdx());EPS_BPOP(SR,row,stName(stById(id)),L.map(b=>({ico:b.icon,t:b.n,d:b.d,got:b.ok})))}
function badgesInline(stId,upto){const c=cls();if(!c)return"";return badgeData(c,stId,upto).filter(b=>b.ok).map(b=>`<span class="bdgw" title="${esc(b.n+" : "+b.d)}">${b.icon}</span>`).join("")}
/* ---------- rendu général ---------- */
function brandSvg(){return `<svg viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="8" fill="#13233F"/><path d="M11 6h8a5 5 0 0 1 5 5v8a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6v-8a5 5 0 0 1 5-5z" fill="none" stroke="#F2B705" stroke-width="2.6"/><path d="M19 10v10" stroke="#F2B705" stroke-width="2"/></svg>`}
function murCards(c,s,q){const crown=crownOf(s);const k0=curIdx();
  const ranked=rankData(c,k0,"cycle","points","all");const pos=positions(ranked);
  let prevPos=null;if(k0>0)prevPos=positions(rankData(c,k0-1,"cycle","points","all"));
  return ranked.filter(x=>!q||stName(x.st).toLowerCase().includes(q)).map(x=>{const st=x.st;const t=statsFor([s],st.id);const md=medalDay(s,st.id);const absent=!(s.present||[]).includes(st.id)&&!t.n;const r=pos[st.id];
    let mv="";if(prevPos&&prevPos[st.id]){const d=prevPos[st.id]-r;mv=d>0?`<i class="mv up">▲${d}</i>`:d<0?`<i class="mv dn">▼${-d}</i>`:""}
    const cl="mrow"+(r<=3&&x.v>0?" p"+r:"")+(st.id===crown?" king":"")+(UI.st===st.id?" on":"")+(absent?" absent":"")+(md?" objok":"");
    return `<button class="${cl}" data-act="pick" data-id="${st.id}"><span class="rk">${r}${mv}</span>
      <span class="pn"><span class="n"><span class="nm"><b>${esc((st.nom||"").toUpperCase())}</b> ${esc(st.prenom||"")}</span>${pIco(st.id)}</span><span class="ic">${medalsHtml(st.id,s,k0,crown)}</span>
      <span class="mt"><span class="pmw"><span class="ipb plus" role="button" tabindex="0" data-act="escplus" data-id="${st.id}" title="Ajouter des points (code enseignant)">＋</span><span class="ipb minus" role="button" tabindex="0" data-act="escminus" data-id="${st.id}" title="Retirer des points (code enseignant)">−</span>${escBpV(st.id)}</span>${t.n?`📏 ${fmtN(t.meters,0)} m · `:""}${x.t.leads?modeTag("tete",true)+" "+x.t.leads+" · ":""}${md?"🏅 médaille du jour":medalProgress(s,st.id)}</span></span>
      <span class="exob" role="button" tabindex="0" data-act="exo" data-id="${st.id}" title="Exercices de progression">🎯 Exo${x.t.exN?` <i>${x.t.exN}</i>`:""}</span><span class="pt">${x.t.points}<small>pts</small></span></button>`}).join("")}

function rankCards(c,s,q){const crown=crownOf(s);const k0=curIdx();
  const ranked=rankData(c,k0,"cycle","points","all");const pos=positions(ranked);
  let prevPos=null;if(k0>0)prevPos=positions(rankData(c,k0-1,"cycle","points","all"));
  const html=ranked.filter(x=>!q||stName(x.st).toLowerCase().includes(q)).map(x=>{const st=x.st;const t=statsFor([s],st.id);const md=medalDay(s,st.id);const absent=!(s.present||[]).includes(st.id)&&!t.n;
    let mv="";if(prevPos&&prevPos[st.id]){const d=prevPos[st.id]-pos[st.id];mv=d>0?`<i class="mv up">▲${d}</i>`:d<0?`<i class="mv dn">▼${-d}</i>`:""}
    return `<button class="k-name ${UI.st===st.id?"on":""} ${pos[st.id]===1&&x.v>0?"lead":""} ${absent?"absent":""} ${md?"objok":""}" data-act="pick" data-id="${st.id}"><span class="k-pos">${pos[st.id]}${mv}</span>
      <span class="k-who"><b>${pIco(st.id)} ${esc(st.prenom||"")} <span class="k-nom">${esc((st.nom||"").toUpperCase())}</span></b>${medalsHtml(st.id,s,k0,crown)}
      <em>${t.n?fmtN(t.meters,0)+" m · ":""}${x.t.leads?modeTag("tete",true)+" "+x.t.leads+" · ":""}${md?"médaille du jour !":medalProgress(s,st.id)}</em></span><span class="k-pts">${x.t.points}<small>pts</small></span></button>`}).join("");
  return {pos,crown,html}}
function saveScroll(){const sels=[".ed-side",".k-names",".k-wall",".plist .items",".sheet"];return {w:HOST.scrollTop,e:sels.map(sel=>{const el=SR.querySelector(sel);return [sel,el?el.scrollTop:0,el?el.scrollLeft:0]})}}
function restoreScroll(o){o.e.forEach(([sel,t,l])=>{const el=SR.querySelector(sel);if(el&&(t||l)){el.scrollTop=t;el.scrollLeft=l}});if(Math.abs(HOST.scrollTop-o.w)>2)HOST.scrollTop=o.w}
function render(){XP_C.clear();SP_C.clear();if(window.EPS)UI.noteOK=!!EPS.isUnl();const _s=saveScroll();eCheck();renderInner();restoreScroll(_s)}
function renderInner(){
  const app=$("#app");hideRelais();hideTip();
  applyWall(UI.view==="editor"?wallById(UI.edWall):(UI.view!=="home"&&cls())?classWall():builtinWall());
  if(UI.view==="editor"){app.innerHTML=renderEditor();mountEditor();return}
  if(UI.view==="kiosk"&&cls()){app.innerHTML=renderKiosk();if(curSess()&&UI.kTab==="mur"&&$("#wallscroll"))mountWall();return}
  if(UI.view==="kiosk")UI.view="class";
  if(!cls()){app.innerHTML=`<div class="empty" style="margin:40px auto;max-width:520px"><h3>Aucune classe ouverte</h3><button class="btn primary" data-act="home">Retour à l’accueil</button></div>`;return}
  UI.view="class";const _ss=sessList(cls().id);const _s=curSess();const arch=_s&&_s.closed&&_ss.length&&_s.id!==_ss[_ss.length-1].id;
  const body=(arch?`<div class="archbar">📚 <b>Archive : séance ${curIdx()+1} du ${fmtDate(_s.date,true)}</b><span>Consultation et corrections : une voie ajoutée ici compte pour cette séance.</span><button class="btn sm primary" data-act="sessLast">Aller à la dernière séance</button></div>`:"")+renderClass();
  app.innerHTML=escHeader()+`<main>${body}</main>`;
  setSync();
  if(UI.view==="class"&&cls()&&UI.tab==="mur")mountWall();
}

function openClassMenu(id){
  const c=S.classes[id];if(!c)return;const ss=sessList(id);const last=ss[ss.length-1];UI.classId=id;
  const ranked=last?rankData(c,ss.length-1,"cycle","points","all").slice(0,3):[];
  openModal(`<div class="sheet-h"><h2 style="font-size:2.6rem">${esc(c.name)}</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <div class="cm-meta"><span><b>${c.students.length}</b> élèves</span><span><b>${ss.length}</b> séance${ss.length>1?"s":""}</span>${c.cycle?`<span>${esc(c.cycle)}</span>`:""}</div>
  ${ranked.length&&ranked[0].v>0?`<div class="cm-podium">${ranked.map((x,i)=>`<div class="cm-p p${i+1}"><span>${i+1}</span>${pIco(x.st.id)} <b>${esc(x.st.prenom||"")} ${esc((x.st.nom||"").slice(0,1))}.</b>${medalsHtml(x.st.id,last,ss.length-1,null)}<em>${x.t.points} pts</em></div>`).join("")}</div>`:""}
  <label class="cm-wall">Mur utilisé (SAE) ${wallSelect(c)}</label>
  <div class="cm-choices">
    ${last?`<button class="cm-btn go" data-act="cmContinue" data-id="${id}"><b>Poursuivre la séance</b><span>Séance ${ss.length} du ${fmtDate(last.date,true)}${last.closed?" · elle sera rouverte":" · en cours"}</span></button>`:""}
    <div class="cm-btn new"><b>Nouvelle séance</b><span>${last?"La séance précédente sera clôturée.":"Première séance du cycle."}</span>
      <div class="cm-new"><input type="date" id="nsDate" value="${todayISO()}" aria-label="Date de la séance"><button class="btn primary" data-act="cmNew" data-id="${id}">Démarrer</button></div></div>
  </div>
  <label class="cm-k"><input type="checkbox" id="cmKiosk"> Ouvrir directement le mur en plein écran</label>
  <div class="actions"><button class="btn ghost" data-act="cmView" data-id="${id}">Consulter la classe sans démarrer</button></div>`);
}
function renderClass(){
  const c=cls();const ss=sessList(c.id);
  if(!S.sessions[UI.sessionId]||S.sessions[UI.sessionId].classId!==c.id)UI.sessionId=ss.length?ss[ss.length-1].id:null;
  const s=curSess();
  const tabs=[["mur","Mur"],["classement","Classement"],["eleves","Élèves"],["permis","Permis d’assurer"]];
  if(isProf())tabs.push(["note","Note"],["classe","Classe"]);tabs.push(["prof",""]);
  if(!tabs.some(t=>t[0]===UI.tab)&&UI.tab!=="inviter")UI.tab="mur";
  const sessUI=ss.length?`<div class="sessbox"><label class="small muted" for="sessSel">Séance</label>
     <select id="sessSel" data-chg="sess">${ss.map((x,i)=>`<option value="${x.id}" ${x.id===UI.sessionId?"selected":""}>${i+1}. ${fmtDate(x.date)}</option>`).join("")}</select>
     <span class="pill ${s&&!s.closed?"open":""}">${s&&!s.closed?"En cours":"Clôturée"}</span>
     ${isProf()?(s&&!s.closed?`<button class="btn sm" data-act="closeSess">Clôturer</button>`:`<button class="btn sm ghost" data-act="reopenSess">Rouvrir</button>`)+`<button class="btn sm primary" data-act="newSess">Nouvelle séance</button>`:""}
    </div>`:(isProf()?`<button class="btn primary" data-act="newSess">Démarrer la première séance</button>`:"");
  let content="";
  switch(UI.tab){case"inviter":content=`<div class="inv-root esc-inv">${window.EPS&&c.atpId?EPS.inviteHtml(c.atpId):""}</div>`;break;case"mur":content=tabMur();break;case"classement":content=tabRank();break;case"eleves":content=tabEleves();break;case"permis":content=tabPermis();break;case"note":content=tabNote();break;case"classe":content=tabClasse();break;case"prof":content=tabProf();break}
  return content;
}

/* ---------- onglet Mur ---------- */
function tabMur(){
  const c=cls();const s=curSess();
  if(!c.students.length)return `<div class="empty"><h3>Aucun élève dans cette classe</h3><p class="muted">${isProf()?"Ajoute les élèves ou importe un fichier Excel dans l’onglet Classe.":"Demande à ton enseignant d’ajouter la liste de la classe."}</p>${isProf()?`<button class="btn primary" data-act="tab" data-tab="classe">Ajouter des élèves</button>`:""}</div>`;
  if(!s)return `<div class="empty"><h3>Pas encore de séance</h3><p class="muted">Démarre la séance du jour pour noter les voies.</p>${isProf()?`<button class="btn primary" data-act="newSess">Démarrer la séance du jour</button>`:""}</div>`;
  const rt=RT();const q=UI.search.toLowerCase();
  const items=murCards(c,s,q);
  const sel=stById(UI.st);
  let climber="";
  if(sel){const t=statsFor([s],sel.id);const cy=statsFor(sessList(c.id).slice(0,curIdx()+1),sel.id);
    const pmS=permit(c.id,sel.id,curIdx());const[stcS,stlS,sicS]=permitStatus(pmS);
    climber=`<div class="climber"><div class="kb-who"><div class="small muted">Grimpeur</div><div class="kb-line"><button class="who" style="border:0;background:none;padding:0" data-act="fiche" data-id="${sel.id}">${esc(stName(sel))}</button>
      <div class="k-permit"><span class="pico-big" title="${esc(stlS)}">${sicS}</span>${pmS.validated?karas(pmS.pts):`<span class="status ${stcS}">${stlS}</span>`}<label class="confbox ${pmS.validated?"on":""}"><input type="checkbox" ${pmS.validated?"checked":""} data-chg="confirm" data-id="${sel.id}"> Assureur confirmé</label>${retBtn(sel.id,"−1 point")}</div></div>${defisStrip(sel.id)}</div>
    <div class="kpis"><div class="kpi"><b>${t.n}</b><span>voies aujourd’hui</span></div><div class="kpi"><b>${t.tops}</b><span>tops aujourd’hui</span></div><div class="kpi"><b>${fmtN(t.meters,1)} m</b><span>grimpés aujourd’hui</span></div><div class="kpi"><b>${cy.points}</b><span>points du cycle</span></div><div class="kpi"><b>${idxLabel(t.maxIdx)}</b><span>meilleur top aujourd’hui</span></div><div class="kpi"><b>${idxLabel(cy.maxIdx)}</b><span>meilleur top</span></div></div>
    <div class="spacer"></div><button class="btn vfiche" data-act="fiche" data-id="${sel.id}">👤 Voir la fiche</button></div>`}
  const list=sel?climbList(s,sel.id):"";
  return `<div class="wallgrid ${eOn()?"hasobj":""}">
    <aside class="plist"><input type="text" placeholder="Chercher un élève" data-chg="search" value="${esc(UI.search)}" aria-label="Chercher un élève"><div class="items">${items}</div></aside>
    <section>${climber}
      <div class="wallbar"><label class="wallpick" style="order:9">Mur ${wallSelect(c)}<button class="btn sm" data-act="edOpen" data-id="${CUR.id}">Modifier ce mur</button></label><div class="seg" role="group" aria-label="Affichage des voies"><button class="${UI.wallScope==="today"?"on":""}" data-act="scope" data-v="today">Aujourd’hui</button><button class="${UI.wallScope==="cycle"?"on":""}" data-act="scope" data-v="cycle">Tout le cycle</button></div>
      <span class="small muted">${sel?"Prise touchée = hauteur atteinte · anneau jaune = top":"Les points gris montrent ce que la classe a grimpé."}</span></div>
      <div class="g2">${classGoalHtml(s)}${eLine()}</div><div class="wallcard"><div class="wallscroll" id="wallscroll"></div>${sel?"":`<div class="wallhint">Choisis d’abord le grimpeur dans la liste</div>`}</div>
      ${list}
    </section>${eOn()?ePanel():""}</div>`;
}
function climbList(s,stId){
  const rt=RT();const cs=s.climbs.filter(c=>c.st===stId).sort((a,b)=>b.ts-a.ts);
  if(!cs.length)return `<p class="muted small" style="margin-top:12px">Aucune voie notée pour cet élève aujourd’hui.</p>`;
  return `<div class="climbs">${cs.map(c=>{const r=rt[c.route];const a=c.ass?stById(c.ass):null;const canDel=canDelete(c);
    return `<div class="crow">${cart(r)}<span class="grade">${esc(r?.grade||"?")}</span><span class="rn">${esc(r?laneLabel(r.lane)+" · "+routeLabel(r):"Voie supprimée")}${a?`<br><span class="small muted">Assuré par ${esc(stName(a))} ${pIco(a.id)}</span>`:""}</span>
    <span class="res ${c.top?"toprow":"partrow"}">${c.top?"Top":Math.round(c.pct*100)+" %"}</span>${modeTag(c.mode)}<span class="small muted">${fmtN(climbM(c,rt),1)} m · ${climbScore(c,rt)} pts</span>
    ${canDel?`<button class="btn sm ghost" data-act="delClimb" data-id="${c.id}" aria-label="Supprimer">✕</button>`:""}</div>`}).join("")}</div>`;
}
function vSpan(poly,x){const ys=[];for(let i=0;i<poly.length;i++){const[x1,y1]=poly[i],[x2,y2]=poly[(i+1)%poly.length];if(x1!==x2&&x>=Math.min(x1,x2)&&x<=Math.max(x1,x2))ys.push(y1+(x-x1)*(y2-y1)/(x2-x1))}return ys.length?[Math.min(...ys),Math.max(...ys)]:null}
function inPoly(p,poly){let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,yi]=poly[i],[xj,yj]=poly[j];if(((yi>p.y)!==(yj>p.y))&&(p.x<(xj-xi)*(p.y-yi)/(yj-yi)+xi))ins=!ins}return ins}
let HOLD_ROUTE=[];
function climbPaths(scopeSess,rt,stId){if(!stId)return "";if(HOLD_ROUTE.length!==HOLDS.length)HOLD_ROUTE=HOLDS.map(h=>h[5]||(h[4]?routeForHold(h[3],h[4],h[0],h[1]):null));
  const best={};scopeSess.forEach(x=>x.climbs.forEach(k=>{if(k.st!==stId)return;const r=rt[k.route];if(!r||r._w!==CUR.id)return;const b=best[r.id]=best[r.id]||{top:false,y:1e9};if(k.top)b.top=true;else if(k.y!=null&&k.y<b.y)b.y=k.y}));
  let out="";Object.entries(best).forEach(([rid,b])=>{const P=[];let col=null;HOLDS.forEach((h,i)=>{if(HOLD_ROUTE[i]!==rid)return;if(!col&&h[4])col=h[4];if(b.top||h[1]>=b.y-6*SC)P.push([h[0],h[1]])});
    if(b.top&&CUR&&CUR.lines&&CUR.lines[rid])P.push([CUR.lines[rid][0],SCH.relY+14]);
    if(P.length<2)return;P.sort((a,c)=>c[1]-a[1]);const pts=P.map(q=>q.join(",")).join(" ");if(!col){const rr=rt[rid];try{col=rr?(rr.color==="toutes"?"#7048E8":colHex(rr)):null}catch(e){}}col=col&&!/^url/.test(col)?col:"#1E4F8F";
    out+=`<g class="cpath" pointer-events="none"><polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${7*SC}" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${3.6*SC}" stroke-linecap="round" stroke-linejoin="round"/>${P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${3.4*SC}" fill="${col}" stroke="#fff" stroke-width="${1.4*SC}"/>`).join("")}</g>`});
  return out}
function topBadges(scopeSess,s,rt){
  const byLane={};
  scopeSess.forEach(x=>x.climbs.forEach(k=>{if(k.st!==UI.st||!k.top)return;const r=rt[k.route];if(!r||r._w!==CUR.id||!LANE_POLY[r.lane])return;
    const L=byLane[r.lane]=byLane[r.lane]||{};const e=L[r.id]=L[r.id]||{r,n:0,today:false,fresh:false,mode:null};e.n++;if(k.mode==="tete")e.mode="tete";else if(k.mode==="magique"&&e.mode!=="tete")e.mode="magique";else if(k.mode&&!e.mode)e.mode="moulinette";if(x.id===s.id)e.today=true;if(k.id===UI.pending)e.fresh=true}));
  let h="";
  Object.entries(byLane).forEach(([lane,L])=>{const items=Object.values(L).sort((a,b)=>gIdx(b.r.grade)-gIdx(a.r.grade));const rel=RELAIS[lane]||[];
    const cx=rel.length?rel.reduce((a,p)=>a+p[0],0)/rel.length:(LANE_POLY[lane][0][0]+LANE_POLY[lane][1][0])/2;
    const cy=rel.length?Math.max(...rel.map(p=>p[1]))+30*SC:vSpan(LANE_POLY[lane],cx)[0]+30*SC;
    const step=25*SC,perRow=Math.max(2,Math.floor(laneWidthAt(lane,cy)/step));
    items.forEach((e,i)=>{const row=Math.floor(i/perRow),col=i%perRow,inRow=Math.min(perRow,items.length-row*perRow);
      const x=cx+(col-(inRow-1)/2)*step,y=cy+row*step;
      const fill=colHex(e.r);
      h+=`<g transform="translate(${x.toFixed(1)},${y}) scale(${SC})" opacity="${e.today||UI.wallScope!=="cycle"?1:.55}"><g class="${e.fresh?"mk-pop":""}">
        <circle r="12.5" fill="${COLORS[e.r.color]?.ring||"#13233F"}"/>${e.r.color==="toutes"?`<g>${rbDisc(10.5)}</g>`:e.r.color==="bicolore"?`<path d="M0-10.5A10.5 10.5 0 0 0 0 10.5z" fill="${c1(e.r)}"/><path d="M0-10.5A10.5 10.5 0 0 1 0 10.5z" fill="${c2(e.r)}"/>`:`<circle r="10.5" fill="${fill}"/>`}
        <path d="M-5 .5l3.4 3.6L5.5-4" fill="none" stroke="${DARK_TXT[e.r.color]?"#13233F":"#fff"}" stroke-width="3" ${e.r.color==="bicolore"?'style="stroke:#fff;filter:drop-shadow(0 0 1px #13233F)"':""} stroke-linecap="round" stroke-linejoin="round"/>
        ${e.n>1?`<circle cx="10" cy="-10" r="7" fill="#F2B705" stroke="#13233F" stroke-width="1.5"/><text x="10" y="-6.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="#13233F">${e.n}</text>`:""}
        ${modeSvg(e.mode,-10,10)}<title>${esc(laneLabel(lane)+" · "+routeLabel(e.r)+" "+e.r.grade+(e.mode==="tete"?" · en tête":e.mode==="magique"?" · avec nœud magique":e.mode?" · en moulinette":""))}</title></g></g>`});
  });
  return h;
}
function laneWidthAt(lane,y){const P=LANE_POLY[lane];const xs=[];for(let i=0;i<P.length;i++){const[x1,y1]=P[i],[x2,y2]=P[(i+1)%P.length];if(y1!==y2&&y>=Math.min(y1,y2)&&y<=Math.max(y1,y2))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))}return xs.length>1?Math.max(...xs)-Math.min(...xs)-6:60}
function focusRoute(rid,lane,hoverIdx){
  const svg=$("#wallsvg");if(!svg)return;const holes=$("#maskHoles");const dim=$("#dimmer");
  svg.querySelectorAll(".hold.hl").forEach(e=>e.classList.remove("hl"));svg.querySelectorAll(".rl.hlr").forEach(e=>e.classList.remove("hlr"));
  if(!rid){holes.innerHTML="";dim.setAttribute("opacity","0");hideTip();return}
  const r=RT()[rid];const all=r&&r.color==="toutes";let h="";
  HOLDS.forEach((p,i)=>{if(all?p[3]!==lane:HOLD_ROUTE[i]!==rid)return;h+=`<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]+4}" fill="#000"/>`;svg.querySelector(`.hold[data-h="${i}"]`)?.classList.add("hl")});
  (RELAIS[(r&&r.lane)||lane]||[]).forEach(p=>h+=`<circle cx="${p[0]}" cy="${p[1]}" r="${22*SC}" fill="#000"/>`);
  if(r&&!all)(RELAIS[r.lane]||[]).forEach(p=>{const g=svg.querySelector(`.rl[data-lane="${r.lane}"]`);if(g)g.classList.add("hlr")});
  holes.innerHTML=h;dim.setAttribute("opacity",".62");
}
function showTip(el,html){const t=$("#holdtip");t.innerHTML=html;t.hidden=false;const r=el.getBoundingClientRect();const w=t.offsetWidth;t.style.left=clamp(r.left+r.width/2-w/2,6,innerWidth-w-6)+"px";t.style.top=Math.max(6,r.top-t.offsetHeight-8)+"px"}
function hideTip(){const t=$("#holdtip");if(t)t.hidden=true}
function mountWall(){
  const host=$("#wallscroll");if(!host)return;
  const c=cls();const s=curSess();if(!s)return;const rt=RT();
  HOLD_ROUTE=HOLDS.map(h=>h[5]||(h[4]?routeForHold(h[3],h[4],h[0],h[1]):null));
  const polys=LANE_ORDER.map(l=>`<polygon class="lane ${UI.st?"":"dim"}" data-lane="${l}" points="${LANE_POLY[l].map(p=>p.join(",")).join(" ")}"></polygon>`).join("");
  let marks="";
  const scopeSess=UI.wallScope==="cycle"?sessList(c.id).slice(0,curIdx()+1):[s];
  if(UI.st){
    scopeSess.forEach(x=>x.climbs.filter(k=>k.st===UI.st&&!k.top).forEach(k=>{const r=rt[k.route];if(!r||r._w!==CUR.id)return;const old=x.id!==s.id;
      marks+=`<g opacity="${old?.5:1}" transform="translate(${k.x},${k.y}) scale(${SC})"><g class="${k.id===UI.pending?"mk-pop":""}">
        <circle r="12" fill="none" stroke="#13233F" stroke-width="3"/><circle r="12" fill="none" stroke="#fff" stroke-width="1.2"/>
        ${modeSvg(k.mode,-13,-12)}<rect x="-15" y="13" width="30" height="13" rx="6.5" fill="#2E67C9"/><text y="22.7" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${Math.round(k.pct*100)}%</text></g></g>`}));
    marks=climbPaths(scopeSess,rt,UI.st)+marks;marks+=topBadges(scopeSess,s,rt);
  }else{
    scopeSess.forEach(x=>x.climbs.forEach(k=>{if(!k.top&&rt[k.route]?._w===CUR.id)marks+=`<circle cx="${k.x}" cy="${k.y}" r="${5*SC}" fill="#13233F" opacity=".35"/>`}));
  }
  host.innerHTML=`<svg id="wallsvg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Mur d’escalade : touche une prise ou un relais pour noter une voie">
    <defs><mask id="focusMask" maskUnits="userSpaceOnUse" x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}"><rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/><g id="maskHoles"></g></mask></defs>
    <rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/><image href="${WALL_IMG}" x="${IMG.x}" y="${IMG.y}" width="${IMG.w}" height="${IMG.h}"/>${polys}
    <rect id="dimmer" x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff" opacity="0" mask="url(#focusMask)" pointer-events="none"/>
    <g class="holds">${HOLDS.map((h,i)=>`<circle class="hold ${UI.st?"":"dim"}" cx="${h[0]}" cy="${h[1]}" r="${Math.max(h[2]+2,9*SC)}" data-h="${i}"/>`).join("")}</g>
    <g>${Object.entries(RELAIS).map(([l,arr])=>arr.map(([x,y])=>`<g class="rl ${UI.st?"":"dim"}" data-lane="${l}" data-x="${x}" data-y="${y}" transform="translate(${x},${y}) scale(${SC})"><circle r="21" class="rlc"/></g>`).join("")).join("")}</g>
    <g pointer-events="none">${marks}</g></svg>`;
  UI.pending=null;
  if(UI.view==="kiosk")svg0Zoom();
  const hover=matchMedia("(hover:hover)").matches;
  host.querySelectorAll(".rl").forEach(g=>{g.addEventListener("mouseenter",()=>{if(hover)showRelais(g)});g.addEventListener("mouseleave",()=>{if(hover)hideRelaisSoon()})});
  if(hover)host.querySelectorAll(".hold").forEach(el=>{
    el.addEventListener("mouseenter",()=>{const i=+el.dataset.h;const h=HOLDS[i];const r=rt[HOLD_ROUTE[i]];if(!r)return;focusRoute(r.id,h[3]);
      showTip(el,`${cart(r)} <b>${esc(r.name||colLabel(r))}</b> <span class="grade">${esc(r.grade)}</span>${r.lane!==h[3]?` <span class="small">→ relais ${esc(r.lane)}</span>`:""}`)});
    el.addEventListener("mouseleave",()=>{if($("#relpop").hidden)focusRoute(null);hideTip()})});
  const svg=$("#wallsvg");
  svg.addEventListener("click",e=>{
    if(!UI.st){toast(UI.view==="kiosk"?"Touche d’abord le nom du grimpeur":"Choisis d’abord le grimpeur dans la liste");return}
    const rl=e.target.closest(".rl");
    if(rl){showRelais(rl);return}
    hideTip();
    const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;let p=pt.matrixTransform(svg.getScreenCTM().inverse());
    const hd=e.target.closest(".hold");let hold=hd?HOLDS[+hd.dataset.h]:nearestHold(p,22*SC);
    if(!hold&&CUR.lines){let best=null,bd=28;Object.entries(CUR.lines).forEach(([rid,ln])=>{const d=Math.abs(ln[0]-p.x);if(d<bd&&p.y>=ln[1]-20&&p.y<=ln[2]+20){bd=d;best=rid}});
      if(best){const ln=CUR.lines[best];const pct=clamp((ln[2]-p.y)/(ln[2]-ln[1]),.02,.99);openClimb({lane:ln[3],pct,x:ln[0],y:p.y,top:false,route:best});return}}
    if(hold)p={x:hold[0],y:hold[1]};
    const polyLane=hold?hold[3]:LANE_ORDER.find(l=>inPoly(p,LANE_POLY[l]));if(!polyLane)return;
    const LP=LANE_POLY[polyLane];const sp=vSpan(LP,p.x);if(!sp)return;const ysL=LP.map(q=>q[1]),yT=Math.min(...ysL),yB=Math.max(...ysL),tol=(yB-yT)*.15;const bB=sp[1]<yB-tol?yB:sp[1],bT=sp[0]>yT+tol?yT:sp[0];
    const pct=clamp((bB-p.y)/(bB-bT),0.02,1);
    const rid=hold?HOLD_ROUTE[HOLDS.indexOf(hold)]:null;const lane=(rid&&rt[rid]?.lane)||polyLane;
    openClimb({lane,pct,x:p.x,y:p.y,top:false,holdHex:hold?hold[4]:null,route:rid||undefined});
  });
}

/* ---------- saisie d’une voie ---------- */
let CL=null,relT=null;
function showRelais(rl){
  if(!UI.st){toast(UI.view==="kiosk"?"Touche d’abord le nom du grimpeur":"Choisis d’abord le grimpeur dans la liste");return}
  clearTimeout(relT);const l=rl.dataset.lane;const rs=routesOf(l);const pop=$("#relpop");
  const cyc=statsFor(sessList(UI.classId),UI.st).best;
  if(!pop.hidden&&pop.dataset.lane===l&&pop.dataset.x===rl.dataset.x)return;
  pop.dataset.lane=l;pop.dataset.x=rl.dataset.x;
  pop.innerHTML=`<div class="rp-h"><span>Top ${laneLabel(l).toLowerCase()} : quelle voie as-tu réussie ?</span><button class="x sm" data-act="closeRel" aria-label="Fermer">✕</button></div><div class="rp-c col">${rs.map(x=>`<button class="rp-b" data-act="relRoute" data-lane="${l}" data-id="${x.id}" data-x="${rl.dataset.x}" data-y="${rl.dataset.y}">${cart(x,26)}<span class="grade">${esc(x.grade)}</span><span class="rp-n">${esc(x.name||colLabel(x))}</span>${cyc[x.id]?.top?`<i>✓ déjà</i>`:""}</button>`).join("")}</div>`;
  pop.querySelectorAll(".rp-b").forEach(b=>{b.addEventListener("mouseenter",()=>focusRoute(b.dataset.id,l));b.addEventListener("mouseleave",()=>focusRoute(null))});
  pop.hidden=false;const r=rl.getBoundingClientRect();const w=pop.offsetWidth,h=pop.offsetHeight;
  let left=r.left-w-10;if(left<8)left=r.right+10;if(left+w>innerWidth-8)left=clamp(r.left+r.width/2-w/2,8,innerWidth-w-8);
  let top=clamp(r.top-4,8,innerHeight-h-8);
  pop.style.left=left+"px";pop.style.top=top+"px";
}
function hideRelaisSoon(){clearTimeout(relT);relT=setTimeout(hideRelais,280)}
function hideRelais(){const p=$("#relpop");if(p&&!p.hidden){p.hidden=true;focusRoute(null)}}
function openClimb(o){
  const rs=routesOf(o.lane);if(!rs.length){toast("Aucune voie définie pour ce couloir");return}
  let route=o.route;const unknown=!route&&!o.holdHex&&o.src!=="relais";
  if(!route)route=o.holdHex?routeForHold(o.lane,o.holdHex):(rs.find(r=>r.color==="toutes")||rs[0]).id;
  CL={...o,route,top:o.src==="relais",pct:o.src==="relais"?1:Math.min(.99,Math.round(o.pct*100)/100),ass:"",mode:UI.lastMode||"moulinette",showRoutes:unknown};
  drawClimb();
}
function drawClimb(){
  const o=CL;const h=laneH(o.lane);const c=cls();const r=RT()[o.route];
  const asses=students(c).filter(x=>x.id!==UI.st);
  const pct=o.top?1:o.pct;const sc=r?Math.round((o.top?gPts(r.grade):gPts(r.grade)*partF(pct))*leadF(o.mode)):0;
  const cyc=statsFor(sessList(c.id),UI.st).best[o.route];
  const others=routesOf(o.lane);
  openModal(`<div class="sheet-h"><h2>${o.top?"Top !":"Prise atteinte"}</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
   <div class="recap ${o.top?"is-top":""}">
     <div class="rc-sw">${cart(r,46)}</div>
     <div class="rc-main"><div class="small muted">${esc(stName(stById(UI.st)))} ${pIco(UI.st)} · ${laneLabel(o.lane)}</div>
       <div class="rc-name">${esc(r?.name||"Voie "+colLabel(r).toLowerCase())}</div>
       <div class="small">${esc(colLabel(r))} · difficulté <b class="grade">${esc(r?.grade||"?")}</b></div></div>
     <div class="rc-pct"><b>${Math.round(pct*100)} %</b><span>${fmtN(h*pct,1)} m · ${sc} pts</span></div>
   </div>
   ${cyc?.top&&!o.top?`<p class="small muted" style="margin:6px 0 0">Voie déjà réussie au top pendant le cycle.</p>`:""}
   ${o.showRoutes?`<div class="rp-c" style="margin-top:10px">${others.map(x=>`<button class="rp-b ${x.id===o.route?"on":""}" data-act="clRoute" data-id="${x.id}" title="${esc(routeLabel(x))}">${cart(x,24)}<span class="grade">${esc(x.grade)}</span></button>`).join("")}</div>`:`<button class="linkbtn" data-act="clShowRoutes">Ce n’est pas la bonne voie ?</button>`}
   ${(()=>{const s0=curSess();const ex=s0?s0.climbs.filter(k=>k.st===UI.st&&k.route===o.route):[];return ex.length?`<div class="clex"><div class="f">Déjà noté aujourd’hui sur cette voie</div>${ex.map(k=>`<div class="clex-r"><span><b>${k.top?"Top":Math.round(k.pct*100)+" %"}</b> · ${fmtN(laneH(o.lane)*(k.top?1:k.pct),1)} m · ${modeTag(k.mode,true)} · ${new Date(k.ts).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}</span><button class="btn sm cl-del" data-act="clDel" data-id="${k.id}">🗑 Supprimer</button></div>`).join("")}<p class="small muted">Erreur de saisie ? Supprime-la, puis enregistre la bonne valeur ci-dessous.</p></div>`:""})()}
   <div class="f" style="margin-top:14px">Comment ?</div>
   <div class="modesel" role="radiogroup" aria-label="Mode de grimpe"><button class="modebtn ${o.mode!=="tete"&&o.mode!=="magique"?"on":""} m" role="radio" aria-checked="${o.mode!=="tete"&&o.mode!=="magique"}" data-act="clMode" data-v="moulinette"><b>Moulinette</b><span>corde déjà en haut</span></button><button class="modebtn ${o.mode==="magique"?"on":""} g" role="radio" aria-checked="${o.mode==="magique"}" data-act="clMode" data-v="magique"><b>Nœud magique</b><span>moulinette avec nœud magique ou élastique · +${Math.min(S.config.magBonus??20,Math.max(0,(S.config.leadBonus??50)-1))} % de points</span></button><button class="modebtn ${o.mode==="tete"?"on":""} t" role="radio" aria-checked="${o.mode==="tete"}" data-act="clMode" data-v="tete"><b>En tête</b><span>le grimpeur mousquetonne · +${S.config.leadBonus??50} % de points</span></button></div>
   <div class="assq">🤝 Qui t’a assuré ?</div>
   <div class="asscb"><div class="asscur">${o.ass&&stById(o.ass)?`${pIco(o.ass)} <b>${esc(stName(stById(o.ass)))}</b><button class="assx" data-act="clAss" data-id="" aria-label="Retirer l’assureur">✕</button>`:`<span class="muted">Personne / je ne sais pas</span>`}</div>
    <input type="search" id="assQ" placeholder="🔎 Tape une lettre du nom de l’assureur…" autocomplete="off" aria-label="Chercher l’assureur">
    <div class="asslist" id="assList" hidden><button class="assit ${!o.ass?"on":""}" data-act="clAss" data-id="" data-nm="personne je ne sais pas">Personne / je ne sais pas</button>${asses.map(a=>{const pmA=permit(c.id,a.id);const pv=pmA.validated;return `<button class="assit ${o.ass===a.id?"on":""}" data-act="clAss" data-id="${a.id}" data-nm="${esc(assNorm(stName(a)))}">${pIco(a.id)} ${esc(stName(a))}${pv?"":` <small>${pmA.revoked||pmA.everConfirmed?"permis retiré":"non confirmé"}</small>`}</button>`}).join("")}</div></div>
   <div class="actions"><button class="btn ghost" data-act="closeModal">Annuler</button><button class="btn primary" data-act="clSave">Enregistrer</button></div>`);
  {const sh=$("#modal .sheet");if(sh)sh.classList.add("climbsheet")}wireAss();
}
function assNorm(x){return String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function wireAss(){const q=$("#assQ"),L=$("#assList");if(!q||!L)return;let act=-1;
  const vis=()=>[...L.querySelectorAll(".assit")].filter(b=>!b.hidden);
  const hi=()=>{vis().forEach((b,i)=>b.classList.toggle("kb",i===act));const b=vis()[act];if(b)b.scrollIntoView({block:"nearest"})};
  const filt=()=>{const v=assNorm(q.value.trim());L.querySelectorAll(".assit").forEach(b=>{const n=b.dataset.nm||"";b.hidden=!!v&&!(n.split(/\s+/).some(w=>w.startsWith(v))||n.includes(v))});act=v?0:-1;hi();L.hidden=false};
  q.addEventListener("input",filt);q.addEventListener("focus",()=>{L.hidden=false});
  q.addEventListener("blur",()=>setTimeout(()=>{if(L.isConnected)L.hidden=true},250));
  q.addEventListener("keydown",e=>{const V=vis();if(e.key==="ArrowDown"){e.preventDefault();act=Math.min(V.length-1,act+1);hi()}else if(e.key==="ArrowUp"){e.preventDefault();act=Math.max(0,act-1);hi()}else if(e.key==="Enter"){e.preventDefault();const b=V[act>=0?act:0];if(b)b.click()}else if(e.key==="Escape"){L.hidden=true}})}
const MODE_COL={tete:"#E8590C",magique:"#7048E8",moulinette:"#0B7285"};
function modeTag(m,short){if(!m)return"";return `<span class="modetag ${m}" title="${m==="tete"?"En tête":m==="magique"?"En moulinette avec nœud magique":"En moulinette"}">${m==="tete"?(short?"T":"Tête"):m==="magique"?(short?"N":"Nœud magique"):(short?"M":"Moulinette")}</span>`}
function modeSvg(m,x,y){if(!m)return"";return `<g transform="translate(${x},${y})"><rect x="-6.5" y="-6.5" width="13" height="13" rx="3.5" fill="${MODE_COL[m]}" stroke="#fff" stroke-width="1.6"/><text y="3.4" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Arial" fill="#fff">${m==="tete"?"T":m==="magique"?"N":"M"}</text></g>`}
function escPMdef(){return {steps:[1,2,3],val:10,plus:ESC_PLUS.map(t=>({t,pts:null})),minus:ESC_MOINS.map(t=>({t,pts:null}))}}
function escCfg(){const c=S.config.pm;return c&&c.plus?c:escPMdef()}
function escVal(){return +escCfg().val||0}
function escPMcfg(){window.EPS_PMCFG.open({title:"Escalade",cfg:escCfg(),defaults:escPMdef(),valHelp:"Points de classement donnés (ou retirés) pour 1 point. Exemple : 10 → un bonus de +2 donne 20 points au classement.",valUnit:"point(s) au classement",valStep:1,onSave:c=>{S.config.pm=c;mark("config");try{XP_C.clear()}catch(e){}render()}})}
const ESC_PLUS=["Entraide","Parade / aide d’un camarade","Vérifications de sécurité bien faites","Rangement du matériel","Encourage les autres","Conseille un camarade"];const ESC_MOINS=["Non-respect de la sécurité","Bavardage","Perturbe les autres","Matériel mal rangé","Ne s’investit pas","Refuse d’assurer"];
function escBpL(id){const c=cls();return (c&&c.bp&&c.bp[id])||[]}
function escBpV(id){const v=escBpL(id).reduce((a,e)=>a+e.pts,0);return v?`<i class="ipv ${v>0?"pos":"neg"}">${v>0?"+":""}${v}</i>`:""}
function escPM(id,sg){const st=stById(id);if(!st)return;const C=escCfg();window.EPS_PM.open({name:stName(st),sign:sg,plus:C.plus,minus:C.minus,steps:C.steps,onCfg:escPMcfg,stepNote:`1 point = ${fmtN(C.val,1)} pts au classement`,
  get:()=>({total:escBpL(id).reduce((a,e)=>a+e.pts,0),hist:escBpL(id)}),
  onAdd:(reason,pts)=>{const c=cls();const s=curSess();if(!s){toast("Démarre d’abord une séance");return}c.bp=c.bp||{};const _f=rowsPos();(c.bp[id]=c.bp[id]||[]).push({ts:Date.now(),sid:s.id,pts,reason});markClass(c.id);try{XP_C.clear()}catch(e){}render();animRows(_f,id,pts>0);window.EPS_SND&&EPS_SND(pts>0?"ok":"lose");toast(`${stName(st)} : ${pts>0?"+":""}${pts} (${reason}) · ${pts>0?"+":""}${pts*escVal()} pts`)},
  onDel:ts=>{const c=cls();c.bp=c.bp||{};c.bp[id]=(c.bp[id]||[]).filter(e=>String(e.ts)!==String(ts));markClass(c.id);render()}})}
function escAbs(id){const c=cls();if(c&&window.EPS_ADON&&EPS_ADON(c.atpId,id,todayISO())==="A"){toast("⛔ "+stName(stById(id))+" est coché absent (A) aujourd’hui : on ne peut rien lui noter.");return true}if(c&&window.EPS_ISD&&EPS_ISD(c.atpId,id)){EPS_DISPOP(stName(stById(id)),"escalade");return true}return false}
function saveClimb(){
  const s=curSess();const o=CL;if(!s||!o)return;if(escAbs(UI.st)){closeModal();return}const _f0=rowsPos();const rt=RT();
  const rp=o.top?(o.src==="relais"?[o.x,o.y]:relaisPos(rt[o.route]?.lane||o.lane,o.x)):[o.x,o.y];
  const k={id:uid(),st:UI.st,route:o.route,top:!!o.top,pct:o.top?1:o.pct,x:Math.round(rp[0]),y:Math.round(rp[1]),ass:o.ass||null,mode:o.mode||"moulinette",ts:Date.now(),by:UI.view==="kiosk"?"kiosk":UI.mode};
  const before=statsFor(sessList(UI.classId),UI.st);const kk=curIdx();XP_C.clear();
  const myAll=sessList(UI.classId).flatMap(x=>x.climbs.filter(c=>c.st===UI.st));const prevLead=myAll.some(c=>c.mode==="tete"),prevLeadTop=myAll.some(c=>c.mode==="tete"&&c.top),firstEver=myAll.length===0,routeTried=myAll.some(c=>c.route===k.route),prevBestRoute=myAll.filter(c=>c.route===k.route).reduce((m,c)=>Math.max(m,c.top?1:c.pct),0);
  const xb=xpData(UI.classId,UI.st,kk);const ab=k.ass?xpData(UI.classId,k.ass,kk):null;const eoB=eLevels(UI.st),eoA=k.ass?eLevels(k.ass):null;const bdB=badgeData(cls(),UI.st,kk).filter(q=>q.ok).map(q=>q.id);
  s.climbs.push(k);if(!(s.present||[]).includes(UI.st)){s.present=s.present||[];s.present.push(UI.st)}
  markSess(s.id);UI.pending=k.id;UI.lastMode=k.mode;closeModal();window.EPS_SND&&EPS_SND(k.top?"win":"ok");
  const after=statsFor(sessList(UI.classId),UI.st);const gain=after.points-before.points;XP_C.clear();
  const xa=xpData(UI.classId,UI.st,kk);const aa=k.ass?xpData(UI.classId,k.ass,kk):null;const cel=[];const nm=stById(k.st)?.prenom||"";
  const newDef=(b,a)=>a.last.defis.filter(d=>d.done&&!b.last.defis.find(x=>x.id===d.id&&x.done));
  newDef(xb,xa).forEach(d=>cel.push({emo:"🎯",t:`${nm} : défi réussi !`,d:d.full+" · +5 XP"}));
  if(xa.last.defis.every(d=>d.done)&&!xb.last.defis.every(d=>d.done))cel.push({emo:"🌟",t:"Séance parfaite !",d:"Les 4 défis du jour réussis · +10 XP",big:true});
  if(xa.records>xb.records)cel.push({emo:"🚀",t:`${nm} : record personnel !`,d:"Plus haut ou plus dur qu’avant"});
  if(xa.level.i>xb.level.i)cel.push({emo:xa.level.emo,t:`${nm} passe ${xa.level.name} !`,d:"Nouveau niveau de grimpeur",big:true});
  if(aa){const an=stById(k.ass)?.prenom||"";newDef(ab,aa).forEach(d=>cel.push({emo:"🤝",t:`${an} : défi réussi !`,d:d.full}));if(aa.level.i>ab.level.i)cel.push({emo:aa.level.emo,t:`${an} passe ${aa.level.name} !`,big:true})}
  const r=rt[k.route];const xpG=xa.xp-xb.xp;const pick=x=>x[Math.floor(Math.random()*x.length)];
  let emo=k.top?(k.mode==="tete"?"🔥":"🏆"):"💪",title;
  if(k.top&&before.tops===0){title="Premier top !";emo="🎉"}
  else if(k.top&&k.mode==="tete"&&!prevLeadTop){title="Premier top en tête !";emo="🔥"}
  else if(k.top)title=pick(["Bravo, top !","Superbe !","Voie réussie !"]);
  else if(k.mode==="tete"&&!prevLead){title="Première en tête, bravo !";emo="🧗"}
  else if(firstEver){title="Bienvenue sur le mur !";emo="👋"}
  else if(prevBestRoute>0&&k.pct>prevBestRoute)title="Plus haut qu’avant !";
  else title=pick(["Bel effort !","Continue !","Ça grimpe !"]);
  const bdA=badgeData(cls(),UI.st,kk).filter(x=>x.ok&&!bdB.includes(x.id));let badge=null;
  if(bdA.length)badge={icon:bdA[0].icon,label:"Badge "+bdA[0].n};
  else if(xa.level.i>xb.level.i)badge={icon:`<span class="bv-lvlemo">${xa.level.emo}</span>`,label:"Niveau "+xa.level.name};
  else{const nd=newDef(xb,xa);if(nd.length)badge={icon:`<span class="bv-lvlemo">🎯</span>`,label:"Défi réussi : "+nd[0].lab}}
  if(!badge){const eg=eGains(UI.st,eoB,nm).concat(eoA?eGains(k.ass,eoA,stById(k.ass)?.prenom||""):[]);if(eg.length)badge={icon:`<span class="bv-lvlemo">${eg[0].emo}</span>`,label:eg[0].t+" "+eg[0].d}}
  const g=r?gIdx(r.grade):-1;let tip;
  if(k.top&&k.mode!=="tete"&&g>=gIdx("4C"))tip=pick(["Prochaine étape : essaie-la en tête !","Tente une voie un cran plus dure."]);
  else if(k.top&&k.mode==="tete")tip=pick(["Mousquetonne toujours à hauteur de taille.","Essaie une voie plus dure en tête !"]);
  else if(k.top)tip=pick(["Tente une voie un cran plus dure.","Essaie une couleur que tu ne connais pas."]);
  else if(k.pct>=.7)tip=pick(["Tu y es presque : souffle et retente !","Repère la prise difficile avant de repartir."]);
  else tip=pick(["Pousse sur les jambes, bras tendus.","Regarde tes pieds avant de bouger.","Repose-toi bras tendus, puis repars."]);
  render();animRows(_f0,UI.st,true);showBravo({emo,title,pts:gain,xp:xpG,badge,tip,big:!!badge||k.top});if((k.top||badge)&&window.EPS_CONFETTI)setTimeout(()=>EPS_CONFETTI(),400);
}
function showBravo(o){const b=$("#bravo");
  b.innerHTML=`<div class="bravo-card ${o.big?"big":""}" role="status" aria-live="polite"><div class="bv-head"><span class="bv-emo">${o.emo}</span><h2>${esc(o.title)}</h2></div>
   <div class="bv-pts"><b>+${o.pts>0?o.pts:0}</b> pts <span>· +${o.xp} XP</span></div>
   ${o.badge?`<div class="bv-badge">${o.badge.icon}<b>${esc(o.badge.label)}</b></div>`:""}
   <p class="bv-tip">💡 ${esc(o.tip)}</p></div>`;
  b.hidden=false;clearTimeout(b._t);b._t=setTimeout(()=>{b.hidden=true},4000)}

/* ---------- mode mur plein écran ---------- */
function svg0Zoom(){const svg=$("#wallsvg");if(svg){svg.style.width=(UI.zoom*100)+"%";svg.style.minWidth=UI.zoom>=1?(UI.zoom*720)+"px":"0";svg.style.margin="0 auto"}}
function renderKiosk(){
  const c=cls();const s=curSess();UI.kTab="mur";
  const top=`<div class="k-top">${brandSvg()}<div class="k-title"><b>${window.EPS&&c.atpId&&EPS.emo(c.atpId)?EPS.emo(c.atpId)+" ":""}${esc(c.name)}</b><span>${s?"Séance du "+fmtDate(s.date,true):"Pas de séance en cours"}</span></div><div class="spacer"></div>
    <label class="wallpick">Mur ${wallSelect(c)}</label><div class="seg k-zoom" role="group" aria-label="Zoom sur le mur"><button data-act="zoom" data-v="-1" aria-label="Dézoomer">−</button><button data-act="zoom" data-v="0" title="Revenir à 100 %">${Math.round(UI.zoom*100)} %</button><button data-act="zoom" data-v="1" aria-label="Zoomer">+</button></div>
    <button class="btn sm" data-act="fullscreen">Plein écran</button><button class="btn sm" data-act="kioskQuit">Quitter</button></div>`;
  if(!s||s.closed)return `<div class="kiosk">${top}<div class="empty" style="margin:40px auto;max-width:520px"><h3>Pas de séance en cours</h3><p class="muted">Demande à l’enseignant de démarrer la séance du jour.</p></div></div>`;
  const q=UI.kSearch.toLowerCase();const k0=curIdx();const RC=rankCards(c,s,q);const pos=RC.pos;const crown=RC.crown;const names=RC.html;
  const sel=stById(UI.st);const rt=RT();
  const recent=s.climbs.slice().sort((a,b)=>b.ts-a.ts).slice(0,8).map(k=>{const r=rt[k.route];const st=stById(k.st);
    return `<div class="k-rec">${cart(r)}<span>${st?pIco(st.id):""}<b>${esc(st?.prenom||"?")} ${esc((st?.nom||"").slice(0,1))}.</b> ${esc(r?.grade||"")} ${k.top?"Top":Math.round(k.pct*100)+" %"}</span>${modeTag(k.mode,true)}${canDelete(k)?`<button class="btn sm ghost" data-act="delClimb" data-id="${k.id}" aria-label="Annuler cette saisie">✕</button>`:""}</div>`}).join("");
  const banner=sel?(()=>{const t=statsFor([s],sel.id);const pm=permit(c.id,sel.id,k0);const[stc,stl,sic]=permitStatus(pm);
    const rem=pm.confirmed?s.remarks.filter(x=>x.st===sel.id&&(x.ts||0)>=pm.since):[];
    return `<div class="k-banner on"><div class="kb-who"><span class="small">Au mur · ${pos[sel.id]}<sup>${pos[sel.id]===1?"er":"e"}</sup> du classement ${medalsHtml(sel.id,s,k0,crown)}</span><div class="kb-line"><b class="kb-name">${esc(stName(sel))}</b>
      <div class="k-permit"><span class="pico-big" title="${esc(stl)}">${sic}</span>${pm.validated?karas(pm.pts):`<span class="status ${stc}">${stl}</span>`}
      <label class="confbox ${pm.validated?"on":""}"><input type="checkbox" ${pm.validated?"checked":""} data-chg="confirm" data-id="${sel.id}"> Assureur confirmé</label>${retBtn(sel.id,"−1 point")}</div></div>
      ${rem.length?`<div class="rmk">${rem.map(x=>`<span>−1 · ${esc(x.reason)}</span>`).join("")}</div>`:""}${defisStrip(sel.id)}</div>
    <div class="kpis"><div class="kpi"><b>${t.n}</b><span>voies</span></div><div class="kpi"><b>${t.tops}</b><span>tops</span></div><div class="kpi"><b>${fmtN(t.meters,1)} m</b><span>aujourd’hui</span></div><div class="kpi"><b>${dayCounts(s,sel.id).be}</b><span>assurages</span></div></div>
    <div class="spacer"></div><button class="btn sm" data-act="pick" data-id="${sel.id}">Changer</button></div>`})()
    :`<div class="k-banner"><b>Qui grimpe ?</b><span>Touche le nom du grimpeur dans le classement, puis la prise la plus haute atteinte sur le mur.</span></div>`;
  return `<div class="kiosk">${top}<div class="k-body">
    <aside class="k-names"><div class="k-nh"><b>Classement</b><input type="text" placeholder="Chercher un nom" value="${esc(UI.kSearch)}" data-chg="kSearch" aria-label="Chercher un nom"></div><div class="k-grid">${names}</div></aside>
    <section class="k-main">${banner}${classGoalHtml(s)}<div class="k-wall"><div class="wallscroll" id="wallscroll"></div></div>
    ${recent?`<div class="k-recent"><span class="small muted">Dernières saisies</span>${recent}</div>`:""}</section></div></div>`;
}
function enterKiosk(){const c=cls();const open=sessList(c.id).filter(x=>!x.closed);if(open.length)UI.sessionId=open[open.length-1].id;UI.prevMode=UI.mode;UI.view="kiosk";UI.st=null;UI.zoom=.9;UI.kSearch="";closeModal();render();
  try{const el=document.documentElement;if(!document.fullscreenElement&&el.requestFullscreen)el.requestFullscreen().catch(()=>{})}catch(e){}}
function leaveKiosk(){UI.view="class";UI.st=null;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});render()}

/* ---------- classement ---------- */
function rankData(c,upto,scope,metric,sex){
  const ss=sessList(c.id).slice(0,upto+1);const use=scope==="today"?ss.slice(-1):ss;
  return students(c).filter(st=>sex==="all"||st.sexe===sex).map(st=>{
    const t=statsFor(use,st.id);const pmR=permit(c.id,st.id,upto);const p=pmR.validated?pmR.pts:-1;const prog=progression(ss,st.id);
    const v={points:t.points,meters:t.meters,tops:t.tops,level:t.maxIdx,prog,permit:p,tete:t.leads,xp:scope==="today"?xpData(c.id,st.id,upto).xp-(upto>0?xpData(c.id,st.id,upto-1).xp:0):xpData(c.id,st.id,upto).xp,medals:scope==="today"?(medalDay(use[use.length-1],st.id)?1:0):medalCount(c.id,st.id,upto)}[metric];
    return {st,t,p,prog,v};
  }).sort((a,b)=>b.v-a.v||b.t.points-a.t.points||b.t.meters-a.t.meters);
}
function positions(list){const m={};let pos=0,prev=null;list.forEach((x,i)=>{if(prev===null||x.v!==prev)pos=i+1;prev=x.v;m[x.st.id]=pos});return m}
const METRICS={points:["Points","Chaque grimpe rapporte des points, même sur une voie déjà réussie. Plus la voie est dure, plus elle rapporte, et une voie réussie en tête rapporte davantage qu’en moulinette. Arriver au top compte beaucoup : sans le top, 1/4 de la voie donne 10 % des points, la moitié 30 %, les 3/4 50 %. Chaque assurage rapporte la moitié des points de la grimpe, et l’objectif de séance rempli donne un bonus."],meters:["Mètres","Total des mètres grimpés, essais partiels compris."],tops:["Tops","Nombre de voies différentes réussies jusqu’au sommet."],level:["Niveau","Cotation de la voie la plus dure réussie."],prog:["Progression","Niveaux gagnés depuis la première séance."],xp:["XP","Points d’effort : chaque essai, chaque top, chaque assurage, chaque nouvelle voie, chaque record personnel et chaque défi du jour rapportent des XP. Tout le monde peut monter de niveau, de la fourmi à la légende."],tete:["En tête","Nombre de voies différentes réussies en tête : une compétence et une difficulté supérieures à la moulinette."],permit:["Assurage","Points du permis d’assurer."],medals:["Médailles","Une médaille d’investissement par séance où l’élève a grimpé et assuré assez de voies (réglable). Elle récompense l’engagement, pas le niveau."]};
function fmtMetric(m,v){if(m==="permit"&&v<0)return"—";if(m==="meters")return fmtN(v,0)+" m";if(m==="level")return idxLabel(v);if(m==="prog")return (v>0?"+":"")+fmtN(v,1);return String(v)}
const SP_C=new Map();
function sessPts(c,stId,upto){const key=c.id+"|"+stId+"|"+upto;if(SP_C.has(key))return SP_C.get(key);
  const ss=sessList(c.id).slice(0,upto+1);let prev=0;const out=ss.map((s,i)=>{const t=statsFor(ss.slice(0,i+1),stId).points;const d=t-prev;prev=t;return {n:i+1,d,t,date:s.date,id:s.id,here:s.climbs.some(k=>k.st===stId)}});SP_C.set(key,out);return out}
function sbars(sp,curId){const last=sp.slice(-8);const mx=Math.max(1,...last.map(x=>x.d));
  return `<span class="sbars" title="Points gagnés à chaque séance">${last.map(x=>`<i class="${x.id===curId?"cur":""} ${x.d?"":"zero"}" style="height:${Math.max(10,Math.round(100*x.d/mx))}%" title="Séance ${x.n} : ${x.d?"+"+x.d:"0"} pt${x.d>1?"s":""}"></i>`).join("")}</span>`}
function tabRank(){
  const c=cls();const ss=sessList(c.id);if(!ss.length)return `<div class="empty"><h3>Le classement apparaîtra après la première séance</h3></div>`;
  const k=curIdx();const s=ss[k];const crown=crownOf(s);const list=rankData(c,k,UI.rankScope,UI.rankMetric,UI.sex);const pos=positions(list);
  let prevPos=null;if(UI.rankScope==="cycle"&&k>0)prevPos=positions(rankData(c,k-1,"cycle",UI.rankMetric,UI.sex));
  const q=(UI.rankQ||"").toLowerCase();const shown=list.filter(x=>!q||stName(x.st).toLowerCase().includes(q));
  const nToday=s.climbs.length,nAll=ss.reduce((a,x)=>a+x.climbs.length,0);
  const chips=(act,cur,opts)=>`<div class="chips">${opts.map(([v,l])=>`<button class="chip" aria-pressed="${cur===v}" data-act="${act}" data-v="${v}">${l}</button>`).join("")}</div>`;
  const head=`<div class="board-head"><div><h2>Classement</h2><div class="lead">${list.length} grimpeur${list.length>1?"s":""} · ${nAll} voie${nAll>1?"s":""} notée${nAll>1?"s":""} · ${nToday} aujourd’hui</div></div>
   <div class="board-tools">${chips("rankView",UI.rankView||"board",[["board","🏆 Classement"],["seances","📅 Points par séance"]])}${chips("rankScope",UI.rankScope,[["today","Séance"],["cycle","Cycle"]])}${chips("sex",UI.sex,[["all","Tous"],["F","Filles"],["G","Garçons"]])}<input type="search" placeholder="Chercher un nom…" value="${esc(UI.rankQ||"")}" data-chg="rankQ" aria-label="Chercher un élève"></div></div>`;
  if(UI.rankView==="seances"){
    const rows=rankData(c,k,"cycle","points",UI.sex).filter(x=>!q||stName(x.st).toLowerCase().includes(q));const pp=positions(rankData(c,k,"cycle","points",UI.sex));
    return `<div class="erank">${head}<p class="small muted">Points gagnés à chaque séance et total cumulé. Le total donne le classement général.</p>
     <div class="panel" style="padding:0"><div class="tblwrap"><table class="smat"><thead><tr><th>Rang</th><th>Élève</th>${ss.slice(0,k+1).map((x,i)=>`<th class="${x.id===s.id?"cur":""}">S${i+1}<small>${fmtDate(x.date)}</small></th>`).join("")}<th class="tot">Total</th></tr></thead><tbody>
     ${rows.map(x=>{const sp=sessPts(c,x.st.id,k);const r=pp[x.st.id];return `<tr data-act="fiche" data-id="${x.st.id}"><td class="rkc r${r<=3?r:""}">${r}</td><td class="nmc">${pIco(x.st.id)} <b>${esc((x.st.nom||"").toUpperCase())}</b> ${esc(x.st.prenom||"")}</td>${sp.map(p=>`<td class="${p.id===s.id?"cur":""} ${p.d>0?"pos":""}">${p.d>0?"+"+p.d:(p.here?"0":"–")}</td>`).join("")}<td class="tot">${x.t.points}</td></tr>`}).join("")}</tbody></table></div></div></div>`;
  }
  const rows=shown.map(x=>{const r=pos[x.st.id];const sp=sessPts(c,x.st.id,k);const today=sp[sp.length-1]?.d||0;
    let d="";if(prevPos&&prevPos[x.st.id]){const dv=prevPos[x.st.id]-r;d=`<span class="delta ${dv>0?"up":dv<0?"down":"eq"}" title="Depuis la séance précédente">${dv>0?"▲ "+dv:dv<0?"▼ "+(-dv):"="}</span>`}else d=`<span class="delta eq">=</span>`;
    const cls2="prow"+(r<=3&&x.v>0?" p"+r:"")+(x.st.id===crown?" king":"")+(s&&medalDay(s,x.st.id)?" objok":"");
    return `<li class="${cls2}" data-act="fiche" data-id="${x.st.id}" role="button" tabindex="0" aria-label="${esc(stName(x.st))}, ${r}e">
     <span class="rk">${r}</span>
     <span class="pname"><span class="n"><span class="nm">${esc((x.st.nom||"").toUpperCase())} <span>${esc(x.st.prenom||"")}</span></span><span class="pmw"><span class="ipb plus" role="button" tabindex="0" data-act="escplus" data-id="${x.st.id}" title="Ajouter des points (code enseignant)">＋</span><span class="ipb minus" role="button" tabindex="0" data-act="escminus" data-id="${x.st.id}" title="Retirer des points (code enseignant)">−</span>${escBpV(x.st.id)}</span>${medalsHtml(x.st.id,s,k,crown)}</span>
       <span class="meta">${pIco(x.st.id)}${x.st.sexe?`<span class="sx">${x.st.sexe}</span>`:""}<span>⛰️ ${x.t.tops} top${x.t.tops>1?"s":""}</span><span>${x.t.partials} partiel${x.t.partials>1?"s":""}</span><span>📏 ${fmtN(x.t.meters,0)} m</span><span>⭐ ${idxLabel(x.t.maxIdx)}</span>${x.t.leads?`<span>${modeTag("tete",true)} ${x.t.leads}</span>`:""}${today>0?`<span class="today">+${today} aujourd’hui</span>`:""}</span></span>
     ${sbars(sp,s.id)}${d}
     <span class="pts">${fmtMetric(UI.rankMetric,x.v)}<small>${METRICS[UI.rankMetric][0].toLowerCase()}</small></span><span></span></li>`}).join("");
  // panneaux latéraux
  const todayStats=list.map(x=>({x,t:statsFor([s],x.st.id),pts:(sessPts(c,x.st.id,k).slice(-1)[0]||{}).d||0,bel:dayCounts(s,x.st.id).be}));
  const best=(f,fmt,ico,t)=>{const o=todayStats.filter(y=>f(y)>0).sort((a,b)=>f(b)-f(a))[0];return `<li><span>${ico} ${t}</span><span><b>${o?esc(shortNm(o.x.st)):"—"}</b>${o?` <span class="muted small">${fmt(f(o))}</span>`:""}</span></li>`};
  const prog=todayStats.filter(y=>y.pts>0).sort((a,b)=>b.pts-a.pts).slice(0,6);
  const side=`<aside class="side"><div class="panel"><h3>🏅 À l’honneur aujourd’hui</h3><ul class="mini-list">
     ${best(y=>y.pts,v=>"+"+v+" pts","👑","Meilleur grimpeur")}${best(y=>y.t.meters,v=>fmtN(v,0)+" m","📏","Le plus de mètres")}${best(y=>y.t.tops,v=>v+" tops","⛰️","Le plus de tops")}${best(y=>y.t.maxIdx+1,v=>idxLabel(v-1),"⭐","Voie la plus dure")}${best(y=>y.bel,v=>v+" assurage"+(v>1?"s":""),"🤝","Meilleur assureur")}${best(y=>y.t.n,v=>v+" essais","🧗","Le plus actif")}</ul></div>
   <div class="panel"><h3>📈 Progression de la séance</h3><ul class="mini-list">${prog.map(y=>`<li><span>${esc(stName(y.x.st))}</span><span class="v up-t">▲ ${y.pts}</span></li>`).join("")||`<li><span class="muted">Personne n’a encore marqué de points aujourd’hui.</span></li>`}</ul></div></aside>`;
  return `<div class="erank">${head}${chips("rankMetric",UI.rankMetric,Object.entries(METRICS).map(([k2,v])=>[k2,v[0]]))}
   <p class="small muted" style="margin:8px 0 12px">${METRICS[UI.rankMetric][1]}${UI.rankScope==="cycle"&&k>0?" Les flèches comparent avec la séance précédente ; les barres montrent les points gagnés à chaque séance.":""}</p>
   <div class="grid2"><ol class="board">${rows||`<li class="panel empty">Aucun élève ne correspond.</li>`}</ol>${side}</div></div>`;
}
function shortNm(st){return `${st.prenom||""} ${(st.nom||"").slice(0,1)}.`.trim()}

/* ---------- élèves ---------- */
function tabEleves(){
  const c=cls();if(!c.students.length)return `<div class="empty"><h3>Aucun élève</h3></div>`;
  const ss=sessList(c.id);const k=curIdx();const s=curSess();const crown=crownOf(s);
  return `<div class="scards">${students(c).map(st=>{const cy=statsFor(ss.slice(0,k+1),st.id);const t=s?statsFor([s],st.id):{n:0,meters:0};
   return `<div role="button" tabindex="0" class="scard" data-act="fiche" data-id="${st.id}"><div class="row"><span class="nm">${pIco(st.id)} ${esc(stName(st))}${medalsHtml(st.id,s,k,crown)}</span>${permitIcons(c.id,st.id,k)}</div>
   <div class="mini"><div><b>${cy.points}</b><span>points</span></div><div><b>${cy.tops}</b><span>tops</span></div><div><b>${fmtN(cy.meters,0)}</b><span>mètres</span></div><div><b>${idxLabel(cy.maxIdx)}</b><span>max</span></div></div>
   <div class="row"><span class="small muted">Aujourd’hui : ${t.n} voie${t.n>1?"s":""} · ${fmtN(t.meters,1)} m</span></div></div>`}).join("")}</div>`;
}
function ficheWall(stId,scope,s,rt){const keep=UI.st,kp=UI.pending;UI.st=stId;UI.pending=null;let marks="";
  try{scope.forEach(x=>x.climbs.filter(k=>k.st===stId&&!k.top).forEach(k=>{const r=rt[k.route];if(!r||r._w!==CUR.id)return;
    marks+=`<g transform="translate(${k.x},${k.y}) scale(${SC*1.5})"><circle r="12" fill="none" stroke="#13233F" stroke-width="3"/><circle r="12" fill="none" stroke="#fff" stroke-width="1.2"/>${modeSvg(k.mode,-13,-12)}<rect x="-15" y="13" width="30" height="13" rx="6.5" fill="#2E67C9"/><text y="22.7" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${Math.round(k.pct*100)}%</text></g>`}));
    marks=climbPaths(scope,rt,stId)+marks;marks+=topBadges(scope,s||{id:null},rt)}finally{UI.st=keep;UI.pending=kp}
  return `<svg viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Voies du cycle sur le mur"><rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/><image href="${WALL_IMG}" x="${IMG.x}" y="${IMG.y}" width="${IMG.w}" height="${IMG.h}"/>${marks}</svg>`}
function openFiche(stId){
  const c=cls();const st=stById(stId);if(!st)return;const ss=sessList(c.id);const k=curIdx();const s=curSess();const rt=RT();
  const today=s?statsFor([s],stId):statsFor([],stId);const scope=ss.slice(0,k+1);const cy=statsFor(scope,stId);const pm=permit(c.id,stId,k);const[stc,stl,sic]=permitStatus(pm);
  const bd=badgeData(c,stId,k);const okB=bd.filter(b=>b.ok);const topB=okB[okB.length-1];const prog=progression(scope,stId);const d=xpData(c.id,stId,k);const L=LEVELS[d.level.i];const nxt=LEVELS[d.level.i+1];
  const n=noteFor(c,stId);const sp=sessPts(c,stId,k);
  const F2IC={"points":["⭐","#F59F00"],"tops":["🏔️","#109A4C"],"partielles":["🧗","#1C7ED6"],"grimpés":["📏","#7048E8"],"meilleur top en tête":["🔝","#E8590C"],"meilleur top en moulinette":["🪢","#0B7285"],"en tête":["⚡","#E8590C"],"niveaux gagnés":["🚀","#7048E8"],"pts exos":["🎯","#D6336C"],"voies":["🧗","#1C7ED6"],"pts assurage":["🤝","#2F9E44"],"pts bonus":["➕","#2F9E44"]};
  const T=(v,l)=>{const q=F2IC[l]||["•","#1E4F8F"];return `<div class="f2t" style="--k:${q[1]}"><i class="f2i">${q[0]}</i><b>${v}</b><span>${l}</span></div>`};if(!document.getElementById("escRoot").shadowRoot.getElementById("mxnSt")){const z=document.createElement("style");z.id="mxnSt";z.textContent="@css:modules/escalade-voies.css";document.getElementById("escRoot").shadowRoot.appendChild(z)}
  openModal(`<div class="f2-h"><h2>${esc(stName(st))} <span class="nico-big">${pIco(stId)}</span></h2>
    <div class="f2-lvl"><span class="f2-li">${L[2]}</span><div><b>${esc(L[1])}</b><span>${d.xp} XP${nxt?` · prochain niveau : ${esc(nxt[1])} à ${nxt[0]} XP`:" · niveau maximum"}</span></div></div>
    <div class="f2-bdg">${topB?`${topB.icon}<div><b>${topB.n}</b><span>Badge maximum · ${okB.length}/${bd.length} badges</span></div>`:`<div><b>Aucun badge</b><span>0/${bd.length} badges</span></div>`}</div>
    <span class="spacer"></span>${retBtn(stId,"Retrait −1 point")}<button class="btn tosalle" data-act="fback">🧗 Retour au mur</button><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
   <div class="f2-body"><div class="f2-wall">${ficheWall(stId,scope,s,rt)}<div class="f2-leg">Depuis le début du cycle : badges = voies réussies au top · cercles = hauteur atteinte (%)</div></div>
    <div class="f2-side">
     ${(()=>{const nb=bd.find(b=>!b.ok);const ok=bd.filter(b=>b.ok).length;const tt=today.tops;const head=tt>=3?"🔥 En feu aujourd’hui : "+tt+" tops !":tt>0?"👍 Bien parti : "+tt+" top"+(tt>1?"s":"")+" aujourd’hui":today.n?"💪 Continue, le top n’est pas loin !":"🧗 À toi de jouer : vise ton premier top !";
       return `<div class="f2-mot"><span class="f2m-i">${nb?nb.icon:bd[0]?bd[0].icon:""}</span><div style="flex:1;min-width:0"><b>${head}</b><span>${nb?`Prochain badge : <b style="display:inline;font-family:inherit;font-size:inherit">${esc(nb.n)}</b> · ${esc(nb.d)}`:"Tous les badges sont débloqués : tu es une légende du mur ! 🏆"}</span><div class="f2m-bar"><i style="width:${bd.length?Math.round(ok/bd.length*100):0}%"></i></div></div></div>`})()}
     <div class="f2-sec"><h4>Cycle</h4><div class="f2-tiles">${T(cy.points,"points")}${T(cy.tops,"tops")}${T(cy.partials,"partielles")}${T(fmtN(cy.meters,0)+" m","grimpés")}${(()=>{const L=modeMax(scope,stId,true),M=modeMax(scope,stId,false);const v=x=>x.mi<0?"—":`${idxLabel(x.mi)}<sup class="mxn" title="Nombre de fois">×${x.n}</sup>`;return T(v(L),"meilleur top en tête")+T(v(M),"meilleur top en moulinette")})()}${T(cy.leads,"en tête")}${T((prog>0?"+":"")+fmtN(prog,1),"niveaux gagnés")}${cy.exo?T(cy.exo,"pts exos"):""}${cy.assPts?T(cy.assPts,"pts assurage"):""}${cy.bpPts?T((cy.bpPts>0?"+":"")+cy.bpPts,"pts bonus"):""}</div></div>
     <div class="f2-sec"><h4>${s?"Séance du "+fmtDate(s.date):"Aujourd’hui"}</h4><div class="f2-tiles">${T(today.n,"voies")}${T(today.tops,"tops")}${T(fmtN(today.meters,1)+" m","grimpés")}${T(today.points,"points")}</div></div>
     <div class="f2-sec"><h4>Points par séance</h4><div class="f2-sp">${sp.map(x=>`<span class="${x.d>0?"pos":""}"><b>S${x.n}</b> ${x.d>0?"+"+x.d:(x.here?"0":"abs.")}</span>`).join("")||"<span class='muted'>—</span>"}</div></div>
     <div class="f2-sec f2-row"><span class="pico-big">${sic}</span><div><div class="status ${stc}">${stl}</div><span class="small muted">${pm.validated?pm.pts+"/"+S.config.permitCap+" pts":"Permis non validé"} · ${assCount(c.id,stId)} assurage${assCount(c.id,stId)>1?"s":""}</span></div></div>
     <div class="f2-sec f2-row">${MEDAL_SVG}<div><b>${medalCount(c.id,stId,k)} médaille${medalCount(c.id,stId,k)>1?"s":""}</b><span class="small muted">${s?(medalDay(s,stId)?"Médaille gagnée à cette séance !":medalProgress(s,stId)):""}</span></div>${crownOf(s)===stId?`<span title="Meilleur grimpeur de la séance">${CROWN_SVG}</span>`:""}</div>
     <div class="f2-sec"><h4>Badges</h4><div class="f2-badges">${bd.map(b=>`<span class="f2-b ${b.ok?"":"lock"}" title="${esc(b.n)} : ${esc(b.d)}">${b.icon}</span>`).join("")}</div></div>
     ${UI.noteOK?`<div class="f2-sec"><h4>Note provisoire</h4><b class="f2-note">${fmtN(n.total,1)}/20</b> <span class="small muted">Difficulté ${fmtN(n.perf,1)}/${S.config.weights.perf} · Assurage ${fmtN(n.ass,1)}/${S.config.weights.ass}</span></div>`:""}
     <button class="btn primary" data-act="climbFor" data-id="${stId}">Noter une voie pour cet élève</button>
    </div></div>`,true);
  const sh=$("#modal .sheet");if(sh)sh.classList.add("fiche2");
}

/* ---------- permis ---------- */
function permisList(){
  const c=cls();const s=curSess();const k=curIdx();const edit=isProf()||UI.view==="kiosk";
  if(!c.students.length)return `<div class="empty"><h3>Aucun élève</h3></div>`;
  const cap=S.config.permitCap;
  return `<p class="muted small" style="margin-top:0">Coche « Assureur confirmé » quand l’élève sait assurer : il obtient alors ${S.config.permitStart} points. Chaque remarque retire 1 point${S.config.permitBonus!==false?", une séance sans remarque en redonne 1 à la clôture (maximum "+cap+")":""}. À 0 point, le permis est retiré : il faut le revalider.</p>
  <div class="plegend">${PI.ok} 4 ou 5 points ${PI.warn} 2 ou 3 points ${PI.danger} dernier point ${PI.off} permis retiré</div>
  <div class="ranktable permgrid">${students(c).map(st=>{const p=permit(c.id,st.id,k);const[stc,stl,sic]=permitStatus(p);
   const r=s&&p.confirmed?s.remarks.filter(x=>x.st===st.id&&(x.ts||0)>=p.since):[];const absent=s&&!(s.present||[]).includes(st.id);const nb=dayCounts(s,st.id).be;
   return `<div class="prow ${p.revoked?"revoked":""}"><div class="pr-l"><span class="pico-big">${sic}</span><div><button class="nm" style="border:0;background:none;padding:0;text-align:left" data-act="fiche" data-id="${st.id}">${esc(stName(st))}</button> <span class="status ${stc}">${stl}</span>
     ${r.length?`<div class="rmk">${r.map(x=>`<span>−1 · ${esc(x.reason)}</span>`).join("")}</div>`:`<div class="small muted">${absent?"Absent à cette séance":nb?nb+" assurage"+(nb>1?"s":"")+" noté"+(nb>1?"s":"")+" aujourd’hui":""}</div>`}</div></div>
     <div class="pr-r">${p.validated?karas(p.pts,true):""}
     ${edit?`<label class="confbox ${p.validated?"on":""}"><input type="checkbox" ${p.validated?"checked":""} data-chg="confirm" data-id="${st.id}"> Assureur confirmé</label>`:""}
     ${edit&&s&&p.validated?`<button class="btn sm danger" data-act="remark" data-id="${st.id}" ${s.closed?"disabled":""}>Retrait −1</button>`:(!edit?`<span class="grade">${p.validated?p.pts+"/"+cap:"—"}</span>`:"")}</div></div>`}).join("")}</div>`;
}
function tabPermis(){return permisList()}
function openRemark(stId){
  const st=stById(stId);
  openModal(`<div class="sheet-h"><h2>Retrait de point</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <p class="muted">${pIco(stId)} ${esc(stName(st))} perd 1 point (${permit(UI.classId,stId).pts} → ${Math.max(0,permit(UI.classId,stId).pts-1)}).${permit(UI.classId,stId).pts===1?" <b class=\"st0\">C’était son dernier point : le permis sera retiré.</b>":""} Choisis la raison, elle sera affichée sur le permis :</p>
  <div class="reasons">${S.config.reasons.map((r,i)=>`<button class="btn" data-act="remarkGo" data-id="${stId}" data-i="${i}">${esc(r)}</button>`).join("")}
  <div style="display:flex;gap:8px"><input type="text" id="rmkOther" placeholder="Autre raison" style="flex:1"><button class="btn" data-act="remarkGo" data-id="${stId}" data-i="-1">Valider</button></div></div>`);
}

/* ---------- note ---------- */
function noteLock(){return `<div class="empty" style="max-width:460px;margin:20px auto"><h3>${tPin()?"Onglet réservé à l’enseignant":"Crée ton code enseignant"}</h3>
  <p class="muted">${tPin()?"Entre ton code pour ouvrir cet onglet.":"Ce code protégera les onglets Note et Classe, et la modification des murs."}</p>
  <div style="display:flex;gap:8px;justify-content:center"><input type="password" inputmode="numeric" id="noteCode" placeholder="Code" style="max-width:180px" aria-label="Code enseignant"><button class="btn primary" data-act="noteUnlock">${tPin()?"Ouvrir":"Enregistrer le code"}</button></div></div>`}
function tabNote(){
  const c=cls();const cfg=S.config;const W=cfg.weights;const cm=cfg.critMax||4;
  if(!UI.noteOK)return noteLock();
  if(!c.students.length)return `<div class="empty"><h3>Aucun élève</h3></div>`;
  const max=W.perf+W.ass+cm*cfg.criteria.length;
  return `<details class="box"><summary>Barème de la note (${max} points${max!==20?", ramenés sur 20":""})</summary>
   <p class="small muted">Difficulté : niveau de la voie la plus dure réussie (entre le plancher et le plafond) et nombre de voies réussies. Assurage : maximum si le permis est confirmé sans aucun retrait, puis on enlève des points à chaque retrait. Critères enseignant : NA = 1, EC = 2, A = 3, E = 4 (sur ${cm}). Élève coché A (absent) ou D (dispensé) : l’objectif de voies est réduit en proportion des séances manquées ; s’il n’a pu grimper à aucune séance, la note est calculée sans la difficulté.</p>
   <div class="formgrid">
    <label class="f">Difficulté (points)<input type="number" min="0" step="0.5" value="${W.perf}" data-chg="w" data-k="perf"></label>
    <label class="f">Assurage (points)<input type="number" min="0" step="0.5" value="${W.ass}" data-chg="w" data-k="ass"></label>
    <label class="f">Points perdus par retrait<input type="number" min="0" step="0.25" value="${cfg.assStep??1}" data-chg="cfgNum" data-k="assStep"></label>
    <label class="f">Chaque critère enseignant (points)<input type="number" min="0" step="0.5" value="${cm}" data-chg="cfgNum" data-k="critMax"></label>
    <label class="f">Niveau plancher (0)<select data-chg="cfgSel" data-k="floor">${GRADES.map(g=>`<option ${g===cfg.floor?"selected":""}>${g}</option>`).join("")}</select></label>
    <label class="f">Niveau plafond (max)<select data-chg="cfgSel" data-k="ceil">${GRADES.map(g=>`<option ${g===cfg.ceil?"selected":""}>${g}</option>`).join("")}</select></label>
    <label class="f">Objectif de voies réussies<input type="number" min="1" value="${cfg.target}" data-chg="cfgNum" data-k="target"></label>
    <label class="f">Poids du niveau dans la difficulté (%)<input type="number" min="0" max="100" value="${cfg.levelShare}" data-chg="cfgNum" data-k="levelShare"></label>
   </div><p class="small muted">Les noms des critères enseignant se modifient dans Réglages, depuis l’accueil.</p></details>
  <div class="note-tools"><button class="btn" data-act="exportXlsx">Exporter en Excel</button><span class="spacer"></span><button class="btn ghost" data-act="noteLockNow">Verrouiller l’onglet</button></div>
  <div class="tblwrap"><table class="ntable"><thead><tr><th>Élève</th><th>Difficulté /${W.perf}</th><th>Assurage /${W.ass}</th>${cfg.criteria.map(cr=>`<th>${esc(cr)} /${cm}</th>`).join("")}<th>Note /20</th></tr></thead>
  <tbody>${students(c).map(st=>{const n=noteFor(c,st.id);
   return `<tr><td><button style="border:0;background:none;padding:0;font-weight:700;text-align:left" data-act="fiche" data-id="${st.id}">${esc(stName(st))}</button> ${pIco(st.id)} ${retBtn(st.id,"−1 pt")}<div class="small muted">${n.st.tops} tops · max ${idxLabel(n.st.maxIdx)}${n.nA?` · <b style="color:#E03131">${n.nA} abs.</b>`:""}${n.nD?` · <b style="color:#1C7ED6">${n.nD} disp.</b>`:""}${n.neutral?" · difficulté neutralisée":""}</div></td>
   <td class="num">${fmtN(n.perf,1)}</td><td class="num">${fmtN(n.ass,1)} <span class="small muted">(${confirmsOf(c,st.id).length?n.nr+" retrait"+(n.nr>1?"s":""):"non confirmé"})</span></td>
   ${cfg.criteria.map((_,i)=>`<td><div class="lv" role="group" aria-label="${esc(cfg.criteria[i])}">${LV.map((l,j)=>`<button class="${n.vals[i]===j?"on l"+j:""}" title="${l} : ${fmtN((j+1)/4*cm,1)} pt" data-act="eval" data-id="${st.id}" data-i="${i}" data-v="${j}">${["NA","EC","A","E"][j]}</button>`).join("")}</div><div class="small muted">${n.vals[i]==null?"—":fmtN(n.crit[i],1)+" pt"}</div></td>`).join("")}
   <td class="tot">${fmtN(n.total,1)}${n.done<cfg.criteria.length?`<div class="small muted" style="font-family:var(--fb);font-weight:400">à évaluer</div>`:""}</td></tr>`}).join("")}</tbody></table></div>
  <p class="small muted">NA : non acquis · EC : en cours d’acquisition · A : acquis · E : expert.</p>`;
}


/* ---------- gestion de la classe ---------- */
function requireTeacher(fn){if(UI.noteOK){fn();return}UI.afterUnlock=fn;
  openModal(`<div class="sheet-h"><h2>${tPin()?"Code enseignant":"Crée ton code enseignant"}</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <p class="muted">${tPin()?"Cette action est réservée à l’enseignant.":"Ce code protégera les onglets Note et Classe, et la modification des murs."}</p>
  <div style="display:flex;gap:8px"><input type="password" inputmode="numeric" id="tcode" placeholder="Code" style="max-width:200px" aria-label="Code enseignant"><button class="btn primary" data-act="tUnlock">${tPin()?"Valider":"Enregistrer le code"}</button></div>`);setTimeout(()=>$("#tcode")?.focus(),30)}
function tabClasse(){if(!UI.noteOK)return noteLock();
  const c=cls();const s=curSess();
  return `<div class="formgrid" style="margin-top:0;margin-bottom:16px">
    <label class="f">Nom de la classe<input type="text" value="${esc(c.name)}" disabled></label>
    <label class="f">Mur utilisé (SAE)${wallSelect(c)}</label>
    <label class="f">Cycle<input type="text" value="${esc(c.cycle||"")}" data-chg="clsCycle"></label></div>
  <div class="note-tools"><button class="btn" data-act="escEditList">Modifier la liste des élèves (classe commune)</button><button class="btn" data-act="exportXlsx">Exporter les résultats</button></div><p class="small muted">La liste des élèves est commune au badminton et à l’escalade : elle se modifie depuis l’accueil (✏️ sur la classe).</p>
  ${c.students.length?`<div class="tblwrap"><table class="ntable stable"><thead><tr>${s?"<th>Présent</th>":""}<th>Nom</th><th>Prénom</th><th>Sexe</th><th>Date de naissance</th><th></th></tr></thead><tbody>
  ${students(c).map(st=>`<tr>${s?`<td><input type="checkbox" aria-label="Présent" ${(s.present||[]).includes(st.id)?"checked":""} data-chg="present" data-id="${st.id}"></td>`:""}
   <td><input type="text" value="${esc(st.nom)}" disabled data-chg="stf" data-id="${st.id}" data-k="nom" aria-label="Nom"></td>
   <td><input type="text" value="${esc(st.prenom)}" disabled data-chg="stf" data-id="${st.id}" data-k="prenom" aria-label="Prénom"></td>
   <td><select disabled data-chg="stf" data-id="${st.id}" data-k="sexe" aria-label="Sexe"><option value="" ${!st.sexe?"selected":""}>—</option><option value="F" ${st.sexe==="F"?"selected":""}>F</option><option value="G" ${st.sexe==="G"?"selected":""}>G</option></select></td>
   <td><input type="text" value="${esc(st.naissance||"")}" placeholder="jj/mm/aaaa" disabled data-chg="stf" data-id="${st.id}" data-k="naissance" aria-label="Date de naissance"></td>
   <td></td></tr>`).join("")}
  </tbody></table></div>`:`<div class="empty"><h3>La classe est vide</h3><p class="muted">Importe la liste depuis Excel (nom, prénom, sexe, date de naissance…) ou ajoute les élèves un par un.</p></div>`}`;
}

/* ---------- import Excel ---------- */
let IMP=null;
const IMP_FIELDS=[["","Ignorer"],["nom","Nom"],["prenom","Prénom"],["full","Nom et prénom"],["sexe","Sexe"],["naissance","Date de naissance"]];
function guessField(h){h=String(h||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  if(/pre ?nom|first/.test(h))return"prenom";if(/^nom|name|nom de famille/.test(h)&&!/prenom/.test(h))return h.includes("prenom")?"full":"nom";
  if(/sexe|genre|^s$|sex/.test(h))return"sexe";if(/naiss|ne le|birth|date/.test(h))return"naissance";if(/eleve|identite/.test(h))return"full";return""}
function openImport(){
  if(typeof XLSX==="undefined"){toast("Le module Excel n’a pas pu démarrer. Recharge la page.");return}
  IMP={rows:null,header:true,map:[]};
  openModal(`<div class="sheet-h"><h2>Importer des élèves</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
   <div class="dropzone"><p>Choisis un fichier Excel ou CSV contenant la liste de la classe.</p><input type="file" accept=".xlsx,.xls,.csv,.ods" data-chg="impFile" aria-label="Fichier Excel"></div>
   <div id="impPrev"></div>`,true);
}
function drawImport(){
  const el=$("#impPrev");if(!el||!IMP.rows)return;
  const rows=IMP.rows;const ncol=Math.max(...rows.slice(0,30).map(r=>r.length));
  const data=IMP.header?rows.slice(1):rows;const prev=data.slice(0,5);
  el.innerHTML=`<label style="display:flex;gap:8px;align-items:center;margin-top:14px"><input type="checkbox" ${IMP.header?"checked":""} data-chg="impHeader"> La première ligne contient les titres des colonnes</label>
  <p class="small muted">Aperçu des 5 premières lignes. Indique au-dessus de chaque colonne à quoi elle correspond.</p>
  <div class="prev"><table><thead><tr>${Array.from({length:ncol},(_,i)=>`<th><select data-chg="impMap" data-i="${i}" aria-label="Colonne ${i+1}">${IMP_FIELDS.map(f=>`<option value="${f[0]}" ${IMP.map[i]===f[0]?"selected":""}>${f[1]}</option>`).join("")}</select>${IMP.header?`<div class="small muted">${esc(rows[0][i]??"")}</div>`:""}</th>`).join("")}</tr></thead>
  <tbody>${prev.map(r=>`<tr>${Array.from({length:ncol},(_,i)=>`<td>${esc(cellStr(r[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
  <div class="actions"><span class="spacer small muted" style="align-self:center">${data.filter(r=>r.some(v=>v!==""&&v!=null)).length} lignes à importer</span><button class="btn primary" data-act="impGo">Importer les élèves</button></div>`;
}
function cellStr(v){if(v instanceof Date)return v.toLocaleDateString("fr-FR");return v==null?"":String(v)}
function normSex(v){v=String(v||"").trim().toLowerCase();if(!v)return"";if(/^(f|fille|féminin|feminin|femme|w)/.test(v))return"F";if(/^(g|m|garçon|garcon|masculin|homme|h)/.test(v))return"G";return""}
function doImport(){
  const c=cls();const rows=IMP.header?IMP.rows.slice(1):IMP.rows;let n=0,dup=0;
  const key=s=>(s.nom+"|"+s.prenom).toLowerCase();const have=new Set(c.students.map(key));
  rows.forEach(r=>{const st={id:uid(),nom:"",prenom:"",sexe:"",naissance:""};
    IMP.map.forEach((f,i)=>{const v=r[i];if(!f||v==null||v==="")return;
      if(f==="full"){const parts=String(v).trim().split(/\s+/);const up=parts.filter(p=>p===p.toUpperCase()&&/[A-Z]/.test(p));if(up.length&&up.length<parts.length){st.nom=up.join(" ");st.prenom=parts.filter(p=>!up.includes(p)).join(" ")}else{st.nom=parts[0];st.prenom=parts.slice(1).join(" ")}}
      else if(f==="sexe")st.sexe=normSex(v);else if(f==="naissance")st.naissance=cellStr(v);else st[f]=String(v).trim();});
    if(!st.nom&&!st.prenom)return;if(have.has(key(st))){dup++;return}have.add(key(st));c.students.push(st);n++;
    const s=curSess();if(s&&!s.closed){s.present=s.present||[];s.present.push(st.id);markSess(s.id)}});
  markClass(c.id);closeModal();toast(`${n} élève${n>1?"s":""} importé${n>1?"s":""}${dup?` · ${dup} déjà présent${dup>1?"s":""}`:""}`);render();
}

/* ---------- export ---------- */
async function saveFile(name,data){
  if(/\.json$/i.test(name)&&!confirm(`⚠️ Sauvegarde « ${name} »\n\nLe fichier précédent sera remplacé par le nouveau : tu n’auras qu’un seul fichier de sauvegarde.\n\nContinuer ?`))return;
  try{const dl=window.claude&&window.claude.use?await withTimeout(window.claude.use("downloads"),4000):null;
    if(dl){await dl.save({filename:name,data});return}}catch(e){if(e&&e.code==="declined")return;console.warn(e)}
  const blob=data instanceof Blob?data:new Blob([data]);const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
function exportXlsx(){
  if(typeof XLSX==="undefined"){toast("Le module Excel n’a pas pu se charger.");return}
  const c=cls();const ss=sessList(c.id);const rt=RT();const cfg=S.config;
  const notes=students(c).map(st=>{const n=noteFor(c,st.id);const o={Nom:st.nom,Prénom:st.prenom,Sexe:st.sexe,Points:n.st.points,"Voies réussies":n.st.tops,"Voies partielles":n.st.partials,"Mètres grimpés":Math.round(n.st.meters*10)/10,"Meilleur top":idxLabel(n.st.maxIdx),"Permis (points)":(()=>{const q=permit(c.id,st.id);return q.validated?q.pts:q.everConfirmed?"Retiré":"Non confirmé"})()};
    if(UI.noteOK){o["Difficulté /"+cfg.weights.perf]=Math.round(n.perf*10)/10;o["Retraits d’assurage"]=n.nr;o["Assurage /"+cfg.weights.ass]=Math.round(n.ass*10)/10;cfg.criteria.forEach((cr,i)=>{o[cr]=n.vals[i]==null?"":LV[n.vals[i]];o[cr+" /"+(cfg.critMax||4)]=n.vals[i]==null?"":Math.round(n.crit[i]*10)/10});o["Note /20"]=Math.round(n.total*10)/10}return o});
  const climbs=[];ss.forEach((s,i)=>s.climbs.forEach(k=>{const st=stById(k.st);const r=rt[k.route];const a=k.ass?stById(k.ass):null;climbs.push({Séance:i+1,Date:s.date,Élève:stName(st),Couloir:r?.lane||"",Voie:r?routeLabel(r):"",Cotation:r?.grade||"",Résultat:k.top?"Top":Math.round(k.pct*100)+" %",Mode:k.mode==="magique"?"Moulinette nœud magique":k.mode==="tete"?"En tête":k.mode?"Moulinette":"",Mètres:Math.round(climbM(k,rt)*10)/10,Points:climbScore(k,rt),"Assuré par":a?stName(a):""})}));
  const rem=[];ss.forEach((s,i)=>s.remarks.forEach(r=>rem.push({Séance:i+1,Date:s.date,Élève:stName(stById(r.st)),Remarque:r.reason})));
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(notes),"Bilan");
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(climbs.length?climbs:[{Info:"Aucune voie notée"}]),"Voies");
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rem.length?rem:[{Info:"Aucune remarque"}]),"Assurage");
  const out=XLSX.write(wb,{bookType:"xlsx",type:"array"});
  saveFile(`Escalade_${(c.name||"classe").replace(/[^\w-]+/g,"_")}.xlsx`,new Blob([out]));
}

/* ---------- fenêtres ---------- */
function openModal(html,wide){$("#modal").innerHTML=`<div class="overlay" data-act="overlay"><div class="sheet ${wide?"wide":""}" role="dialog" aria-modal="true">${html}</div></div>`;const f=$("#modal .sheet button, #modal .sheet input");if(f)f.focus({preventScroll:true})}
function closeModal(){$("#modal").innerHTML="";CL=null}
let toastT=null;
function toast(msg,good){if(window.EPS_TOAST)return EPS_TOAST(msg,good);const t=$("#toast");t.innerHTML=`<div class="toast ${good?"top":""}" role="status">${esc(msg)}</div>`;clearTimeout(toastT);toastT=setTimeout(()=>t.innerHTML="",2800)}
SR.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="noteCode"){e.preventDefault();ACT.noteUnlock();return}if(e.key==="Enter"&&e.target.id==="tcode"){e.preventDefault();ACT.tUnlock();return}if(e.key==="Enter"&&e.target.id==="pinIn"){(ACT.pinQuit||ACT.pinGo)();return}if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches('[role="button"][data-act]')){e.preventDefault();e.target.click();return}if(e.key==="Escape"){if(UI.view==="editor"&&UI.edPts){UI.edPts=null;render();return}hideRelais();if($("#modal").innerHTML)closeModal()}});

function openRoutesCfg(){
  const cfg=S.config;
  openModal(`<div class="sheet-h"><h2>Voies et hauteurs</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <div class="formgrid" style="margin-top:0"><label class="f">Nom du mur<input type="text" value="${esc(cfg.wallName)}" data-chg="cfgText" data-k="wallName"></label>
  <label class="f">Hauteur par défaut (m)<input type="number" min="2" max="30" step="0.1" value="${cfg.defaultHeight}" data-chg="cfgNum" data-k="defaultHeight"></label></div>
  <p class="small muted">La hauteur sert à calculer les mètres grimpés. Laisse vide un couloir pour utiliser la hauteur par défaut.</p>
  ${LANE_ORDER.map(l=>`<div class="lanecfg"><div class="lh"><h4>${laneLabel(l)}</h4><label class="small muted">Hauteur <input type="number" min="0" step="0.1" style="width:80px" value="${cfg.laneHeights[l]||""}" placeholder="${cfg.defaultHeight}" data-chg="laneH" data-k="${l}"> m</label></div>
   ${cfg.routes.filter(r=>r.lane===l).map(r=>`<div class="rcfg"><select data-chg="rf" data-id="${r.id}" data-k="color" aria-label="Couleur">${Object.entries(COLORS).map(([k,v])=>`<option value="${k}" ${k===r.color?"selected":""}>${v.label}</option>`).join("")}</select>
   <input type="text" value="${esc(r.grade)}" data-chg="rf" data-id="${r.id}" data-k="grade" aria-label="Cotation"><input type="text" value="${esc(r.name)}" placeholder="Nom de la voie" data-chg="rf" data-id="${r.id}" data-k="name" aria-label="Nom de la voie"><button class="btn sm ghost danger" data-act="delRoute" data-id="${r.id}" aria-label="Supprimer la voie">✕</button></div>`).join("")}
   <button class="btn sm" data-act="addRoute" data-k="${l}">Ajouter une voie</button></div>`).join("")}
  <div class="actions"><button class="btn ghost" data-act="resetRoutes">Revenir aux voies d’origine</button><button class="btn primary" data-act="closeModal">Terminé</button></div>`,true);
}
function openSettings(){
  const cfg=S.config;
  openModal(`<div class="sheet-h"><h2>Réglages</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <h3 class="sub" style="margin-top:0">Critères de l’enseignant</h3>
  ${cfg.criteria.map((c,i)=>`<div style="display:flex;gap:6px;margin-bottom:6px"><input type="text" style="flex:1" value="${esc(c)}" data-chg="crit" data-i="${i}" aria-label="Critère ${i+1}"><button class="btn sm ghost danger" data-act="delCrit" data-i="${i}" aria-label="Supprimer le critère">✕</button></div>`).join("")}
  <button class="btn sm" data-act="addCrit">Ajouter un critère</button>
  <h3 class="sub">Permis d’assurer</h3>
  <div class="formgrid" style="margin-top:0"><label class="f">Points au départ<input type="number" min="1" max="10" value="${cfg.permitStart}" data-chg="cfgNum" data-k="permitStart"></label>
  <label class="f">Maximum<input type="number" min="1" max="10" value="${cfg.permitCap}" data-chg="cfgNum" data-k="permitCap"></label></div>
  <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" ${cfg.permitBonus!==false?"checked":""} data-chg="permitBonus"> Regagner 1 point après une séance sans remarque</label>
  <label class="f" style="margin-top:10px">Raisons de retrait (une par ligne)<textarea data-chg="reasons">${esc(cfg.reasons.join("\n"))}</textarea></label>
  <h3 class="sub">Défi de la classe</h3>
  <label class="f">Objectif collectif : mètres à grimper par élève présent<input type="number" min="2" max="100" value="${cfg.classGoalPer||12}" data-chg="cfgNum" data-k="classGoalPer"></label>
  <h3 class="sub">Grimpe en tête</h3>
  <label class="f">Bonus de points pour une voie grimpée en tête (%)<input type="number" min="0" max="200" step="5" value="${cfg.leadBonus??50}" data-chg="cfgNum" data-k="leadBonus"></label>
  <label class="f">Bonus pour une voie en moulinette avec nœud magique ou élastique (%, plus petit que la tête)<input type="number" min="0" max="200" step="5" value="${cfg.magBonus??20}" data-chg="cfgNum" data-k="magBonus"></label>
  <h3 class="sub">➕➖ Boutons ＋/−</h3><p class="small muted" style="margin-top:0">Nombres proposés au clic, valeur d’un point (actuellement ${fmtN(escVal(),1)} pts au classement) et liste des raisons.</p><button class="btn" data-act="pmcfg">⚙️ Régler les boutons ＋/−</button>
  <h3 class="sub">🎯 Objectif individuel de séance</h3>
  <p class="small muted" style="margin-top:0">Rempli quand l’élève atteint ces deux nombres dans la séance : son nom passe en vert dans le classement, il gagne la médaille d’investissement et le bonus de points.</p>
  <div class="formgrid" style="margin-top:0"><label class="f">Tentatives d’ascension par séance<input type="number" min="0" max="30" value="${cfg.medal.climbs}" data-chg="medal" data-k="climbs"></label>
  <label class="f">Assurages par séance<input type="number" min="0" max="30" value="${cfg.medal.belays}" data-chg="medal" data-k="belays"></label>
  </div><p class="small muted" style="margin:6px 0 2px">Bonus de points quand l’objectif est rempli, selon la place au classement au début de la séance :</p>
  <div class="formgrid" style="margin-top:0">${["1er quart (25 % les mieux classés)","2e quart","3e quart","Dernier quart (25 % les moins bien classés)"].map((l,i)=>`<label class="f">${l}<input type="number" min="0" max="500" step="5" value="${escObjBonus()[i]}" data-chg="objq" data-i="${i}"></label>`).join("")}</div>
  <h3 class="sub">Code enseignant</h3><p class="small muted">Le code enseignant est commun au badminton et à l’escalade. Il se change depuis l’espace enseignant du badminton.</p>
  <div class="actions"><button class="btn primary" data-act="closeModal">Terminé</button></div>`);
}
function openBackup(){
  openModal(`<div class="sheet-h"><h2>Sauvegarde</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <p class="muted">${persist==="cloud"?"Version en ligne : chaque saisie est enregistrée automatiquement sur ton compte Claude (et dans ce navigateur). Tu retrouves tout depuis un autre ordinateur ou une tablette connectés à ton compte.":"Fichier téléchargé : chaque saisie est enregistrée automatiquement dans ce navigateur, sur cet appareil uniquement."}</p>
  ${FSA_OK&&persist!=="cloud"?`<div class="fsabox"><b>Sauvegarde automatique dans un fichier</b><p class="small muted">Choisis un fichier (sur une clé USB ou un dossier synchronisé comme OneDrive ou Google Drive) : il sera réécrit à chaque modification.${fileState==="ok"?" Actif.":""}</p>
    <button class="btn ${fileState==="ok"?"":"primary"}" data-act="filePick">${fileState==="ok"?"Changer de fichier":"Choisir le fichier de sauvegarde"}</button>${fileState==="reconnect"?` <button class="btn" data-act="fileReconnect">Reprendre le fichier précédent</button>`:""}</div>`:""}
  <div class="note-tools"><button class="btn primary" data-act="expJson">Exporter une sauvegarde maintenant</button></div>
  <label class="f">Restaurer une sauvegarde (remplace tout)<input type="file" accept=".json,application/json" data-chg="impJson"></label>`);
}

/* ---------- murs (SAE) ---------- */
function wallSelect(c){const cur=c.wallId&&S.walls[c.wallId]?c.wallId:"scsc";return `<select data-chg="clsWall" data-id="${c.id}">${allWalls().map(w=>`<option value="${w.id}" ${w.id===cur?"selected":""}>${esc(w.name||"Mur sans nom")}</option>`).join("")}</select>`}
function wallUsers(id){return Object.values(S.classes).filter(c=>(c.wallId||"scsc")===id).map(c=>c.name)}
function openWalls(){
  openModal(`<div class="sheet-h"><h2>Murs (SAE) et topos</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
  <p class="muted small" style="margin-top:0">Chaque classe utilise un mur. Modifie le topo d’un mur (couloirs, voies, cotations, hauteurs, relais, prises) ou ajoute une nouvelle SAE à partir d’une photo.</p>
  <div class="note-tools" style="margin-bottom:10px"><button class="btn primary" data-act="wImp">📥 Importer un mur (fichier d’un collègue)</button></div>
  <div class="walls">${allWalls().map(w=>{const u=wallUsers(w.id);return `<div class="wcard"><div class="wthumb" style="background-image:url('${w.src}')"></div><div class="wbody"><b>${esc(w.name||"Mur sans nom")}</b>
    <span class="small muted">${w.laneOrder.length} couloir${w.laneOrder.length>1?"s":""} · ${(w.routes||[]).length} voie${(w.routes||[]).length>1?"s":""}${w.builtin?" · mur d’origine":w.kind==="schema"?" · schématique":" · photo"}</span>
    <span class="small muted">${u.length?"Classes : "+esc(u.join(", ")):"Aucune classe"}</span>
    <div class="wact"><button class="btn sm primary" data-act="edOpen" data-id="${w.id}">Modifier le topo</button><button class="btn sm" data-act="wExp" data-id="${w.id}">📤 Exporter</button>${w.builtin?"":`<button class="btn sm ghost danger" data-act="wDel" data-id="${w.id}">Supprimer</button>`}</div></div></div>`}).join("")}</div>
  <h3 class="sub">Créer un mur schématique</h3>
  <p class="small muted" style="margin-top:0">Le mur est dessiné automatiquement : un panneau par couloir, une ligne de progression par voie à la couleur des prises (arc-en-ciel pour « toutes couleurs ») et un relais en haut pour le top. Idéal pour adapter les voies à chaque séance.</p>
  <div class="formgrid" style="margin-top:0"><label class="f">Nom du mur<input type="text" id="nsName" placeholder="ex. Mur de la séance"></label>
  <label class="f">Hauteur (m)<input type="number" id="nsH" min="2" max="30" step="0.5" value="7"></label>
  <label class="f">Nombre de couloirs<input type="number" id="nsN" min="1" max="16" value="6"></label></div>
  <div class="actions"><button class="btn primary" data-act="wCreateSchema">Créer le mur schématique</button></div>
  <h3 class="sub">Ajouter une SAE à partir d’une photo</h3>
  <div class="formgrid" style="margin-top:0"><label class="f">Nom du mur<input type="text" id="nwName" placeholder="ex. Gymnase municipal"></label>
  <label class="f">Photo du mur<input type="file" id="nwFile" accept="image/*"></label></div>
  <p class="small muted">Prends la photo bien de face, tout le mur visible. Ensuite tu traceras les couloirs, puis tu ajouteras les voies et les relais.</p>
  <div class="actions"><button class="btn primary" data-act="wCreate">Créer la SAE</button></div>`,true);
}
function loadImage(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}
function toJpeg(im,maxW,q){const k=Math.min(1,maxW/im.naturalWidth);const c=document.createElement("canvas");c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(b=>{const fr=new FileReader();fr.onload=()=>r({blob:b,data:fr.result,w:c.width,h:c.height});fr.readAsDataURL(b)},"image/jpeg",q))}
async function getAssets(){try{if(window.claude&&typeof window.claude.use==="function")return await withTimeout(window.claude.use("assets"),5000)}catch(e){}return null}
async function moveToAsset(w){const as=await getAssets();if(!as)return;try{const b=await (await fetch(w.img.data)).blob();const r=await as.upload(b,{type:"image/jpeg"});w.img.asset=r.id;delete w.img.data;saveLocal()}catch(e){console.warn(e)}}
/* partage d’un mur : fichier autonome (photo, couloirs, voies, prises, relais), sans aucun élève */
async function exportWall(id){
  try{let o;
    if(S.walls[id]){o=JSON.parse(JSON.stringify(S.walls[id]));
      if(o.img&&o.img.asset){if(!o.img.data){const b=await (await fetch("/_blob/"+o.img.asset)).blob();o.img.data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}delete o.img.asset}
    }else{const w=builtinWall(),dx=B_IMG.x,dy=B_IMG.y;if(!S.config.shareId){S.config.shareId="w"+uid();mark("config")}const nid=S.config.shareId;
      const mvp=p=>[p[0]-dx,p[1]-dy],rid=r=>nid+"~"+r;const prev=CUR;let holds;applyWall(w);
      try{holds=w.holds.map(h=>{const r=h[5]||(h[4]?routeForHold(h[3],h[4],h[0],h[1]):null);return [h[0]-dx,h[1]-dy,h[2],h[3],h[4],r?rid(r):null]})}finally{if(prev)applyWall(prev)}
      const mvAll=m=>Object.fromEntries(Object.entries(m).map(([l,a])=>[l,a.map(mvp)]));
      o={id:nid,name:w.name,created:Date.now(),img:{w:B_IMG.w,h:B_IMG.h,data:WALL_SRC},lanes:mvAll(w.lanes),laneOrder:w.laneOrder.slice(),holds,relais:mvAll(w.relais),routes:w.routes.map(r=>({...r,id:rid(r.id)})),laneHeights:{...w.laneHeights},defaultHeight:w.defaultHeight}}
    EPS.shareSave("mur",o.name,JSON.parse(JSON.stringify(o)));
  }catch(e){console.warn(e);toast("Ce mur n’a pas pu être exporté")}
}
function cleanWall(o){
  const bad=m=>{throw new Error(m)};const tx=(s,n)=>String(s??"").replace(/[<>"'`&]/g," ").trim().slice(0,n);const num=v=>Number.isFinite(+v)?+v:0;
  const pid=s=>String(s??"").replace(/[^\p{L}\p{N}_~+.\- ]/gu,"_").slice(0,90);const sch=o.kind==="schema";
  if(!Array.isArray(o.laneOrder)||!Array.isArray(o.routes))bad("mur illisible");
  let id=String(o.id||"");if(!/^w[\w]{3,40}$/.test(id))id="w"+uid();
  const L=[...new Set(o.laneOrder.map(l=>tx(l,20)).filter(l=>l&&l!=="__proto__"))];
  const pts=m=>{const r={};Object.entries(m||{}).forEach(([l,a])=>{l=tx(l,20);if(L.includes(l)&&Array.isArray(a))r[l]=a.filter(Array.isArray).map(p=>[num(p[0]),num(p[1])])});return r};
  const w={id,name:tx(o.name,80)||"Mur importé",created:num(o.created)||Date.now(),img:null,lanes:pts(o.lanes),laneOrder:L,relais:pts(o.relais),laneHeights:{},defaultHeight:clamp(num(o.defaultHeight)||7,2,30)};
  Object.entries(o.laneHeights||{}).forEach(([l,v])=>{l=tx(l,20);if(L.includes(l)&&num(v)>0)w.laneHeights[l]=num(v)});
  const col=c=>COLORS[c]||c==="toutes"||c==="bicolore"?c:"gris";
  w.routes=o.routes.filter(r=>r&&L.includes(tx(r.lane,20))).map(r=>{const x={id:pid(r.id)||id+"~"+uid(),lane:tx(r.lane,20),color:col(r.color),grade:tx(r.grade,6),name:tx(String(r.name??"").replace(/'/g,"’"),80)};if(r.c1)x.c1=col(r.c1);if(r.c2)x.c2=col(r.c2);return x});
  w.holds=(Array.isArray(o.holds)?o.holds:[]).filter(Array.isArray).map(h=>[num(h[0]),num(h[1]),num(h[2]),tx(h[3],20),/^#[0-9a-f]{3,8}$/i.test(h[4]||"")?h[4]:null,h[5]?pid(h[5]):null]);
  if(sch){w.kind="schema";if(o.laneBg){w.laneBg={};Object.entries(o.laneBg).forEach(([l,v])=>{l=tx(l,20);if(L.includes(l)&&LANE_BG[v])w.laneBg[l]=v})}}
  else{const im=o.img||{};if(!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(im.data||"")||!(num(im.w)>0)||!(num(im.h)>0))bad("photo du mur absente");w.img={w:num(im.w),h:num(im.h),data:im.data}}
  return w}
function importWall(o){
  const w=cleanWall(o),ex=S.walls[w.id];const n=w.routes.length;
  if(!confirm(ex?`📥 Le mur « ${ex.name} » est déjà dans le logiciel.\n\nLe mettre à jour avec ce fichier (${w.laneOrder.length} couloirs, ${n} voies) ? Les grimpes notées sont conservées.`:`📥 Ajouter le mur « ${w.name} » (${w.laneOrder.length} couloirs, ${n} voies) ?\n\nTes autres murs et toutes tes données sont conservés.`))return false;
  S.walls[w.id]=w;saveWall(w.id);if(persist==="cloud"&&w.img)moveToAsset(w);
  const c=!HOST.hidden&&cls(),L=(c?[c]:Object.values(S.classes)).filter(x=>x.wallId!==w.id);
  if(L.length&&confirm(c?`Utiliser ce mur pour la classe « ${c.name} » ?`:`Utiliser ce mur pour toutes tes classes d’escalade (${L.length}) ?\n\n« Annuler » : le mur est ajouté et se choisit classe par classe.`))L.forEach(x=>{x.wallId=w.id;markClass(x.id)});
  if(!HOST.hidden){closeModal();render()}toast(`✅ Mur « ${w.name} » installé`);return true}
async function createWall(){
  const f=$("#nwFile").files[0];const name=($("#nwName").value||"").trim()||"Nouvelle SAE";if(!f){toast("Choisis une photo du mur");return}
  toast("Préparation de la photo…");
  try{const im=await loadImage(f);const as=persist==="cloud"?await getAssets():null;
    let j=await toJpeg(im,1600,.82);
    const id="w"+uid();const w={id,name,created:Date.now(),img:{w:j.w,h:j.h},lanes:{},laneOrder:[],holds:[],relais:{},routes:[],laneHeights:{},defaultHeight:7};
    if(as){try{const r=await as.upload(j.blob,{type:"image/jpeg"});w.img.asset=r.id}catch(e){}}
    if(!w.img.asset){if(persist==="cloud"){let q=.75,mw=1400;while(j.data.length>230000&&mw>600){j=await toJpeg(im,mw,q);mw-=200;q=Math.max(.55,q-.05)}w.img.w=j.w;w.img.h=j.h}w.img.data=j.data}
    S.walls[id]=w;saveWall(id);closeModal();UI.edWall=id;UI.edMode="couloirs";UI.edPts=[];UI.edLane=null;UI.edRoute=null;UI.edBack=UI.view==="editor"?"home":UI.view;UI.view="editor";render();
    toast("Trace le premier couloir : touche ses 4 coins sur la photo");
  }catch(e){console.warn(e);toast("Impossible de lire cette photo")}
}
function edRoutesRaw(){const w=rawWall(UI.edWall);return w?w.routes:S.config.routes}
function edHeightsRaw(){const w=rawWall(UI.edWall);return w?w.laneHeights:S.config.laneHeights}
const ED_HELP={couloirs:"Touche les 4 coins du couloir sur la photo (en bas à gauche, en haut à gauche, en haut à droite, en bas à droite). Touche un couloir existant pour le sélectionner.",
  relais:"Sélectionne un couloir dans la liste, puis touche l’emplacement de son relais sur la photo.",
  prises:"Sélectionne une voie dans la liste, puis touche ses prises sur la photo. Touche à nouveau une prise de cette voie pour la retirer."};
function openBicolor(rid){const r=edRoutesRaw().find(x=>x.id===rid);if(!r)return;const a=r.color==="bicolore"?r.c1:(SIMPLE_COLORS.includes(r.color)?r.color:"rouge"),b=r.color==="bicolore"?r.c2:"blanc";
  const sel=(id,v)=>`<div class="bico" role="radiogroup">${SIMPLE_COLORS.map(k=>`<label class="bc"><input type="radio" name="${id}" value="${k}" ${k===v?"checked":""}><span class="sw" style="background:${COLORS[k].hex};width:22px;height:22px;border:2px solid #13233F"></span>${COLORS[k].label}</label>`).join("")}</div>`;
  openModal(`<div class="sheet-h"><h2>Prises bicolores</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
   <h3 class="sub" style="margin-top:0">Couleur 1</h3>${sel("bc1",a)}<h3 class="sub">Couleur 2</h3>${sel("bc2",b)}
   <div class="actions"><button class="btn ghost" data-act="closeModal">Annuler</button><button class="btn primary" data-act="bicoGo" data-id="${rid}">Valider</button></div>`)}
function renderEditor(){
  const w=CUR;const raw=rawWall(w.id);const sch=w.kind==="schema";const modes=sch?[]:w.builtin?[["prises","Prises"],["relais","Relais"]]:[["couloirs","Couloirs"],["relais","Relais"],["prises","Prises"]];
  if(modes.length&&!modes.some(m=>m[0]===UI.edMode))UI.edMode=modes[0][0];if(sch)UI.edMode=null;
  const lanes=w.laneOrder.map(l=>{const rs=(w.routes||[]).filter(r=>r.lane===l).sort((a,b)=>gIdx(b.grade)-gIdx(a.grade));const hv=(w.laneHeights||{})[l];
    return `<div class="lanecfg ${UI.edLane===l?"sel":""}"><div class="lh"><button class="edlane" data-act="edLane" data-k="${esc(l)}"><h4>${laneLabel(l)}</h4></button>${w.builtin?"":`<input type="text" class="lname" value="${esc(l)}" data-chg="wLaneName" data-k="${esc(l)}" aria-label="Numéro du couloir" title="Renommer le couloir (ex. 2bis)">`}
      <label class="small muted">Hauteur <input type="number" min="0" step="0.1" style="width:72px" value="${hv||""}" placeholder="${w.defaultHeight||7}" data-chg="wLaneH" data-k="${esc(l)}"> m</label>
      ${sch?`<label class="small muted lbg">Fond <select data-chg="wLaneBg" data-k="${esc(l)}" aria-label="Couleur de fond du couloir">${Object.entries(LANE_BG).map(([k,v])=>`<option value="${k}" ${((w.laneBg||{})[l]||"beige")===k?"selected":""}>${v[0]}</option>`).join("")}</select></label>`:""}
      ${sch?`<button class="btn sm ghost" data-act="edLaneMove" data-k="${esc(l)}" data-v="-1" aria-label="Déplacer à gauche">◀</button><button class="btn sm ghost" data-act="edLaneMove" data-k="${esc(l)}" data-v="1" aria-label="Déplacer à droite">▶</button>`:""}
      ${w.builtin?"":`<button class="btn sm dellane" data-act="edDelLane" data-k="${esc(l)}" title="Supprimer ce couloir et toutes ses voies">🗑 Supprimer le couloir</button>`}</div>
      ${rs.map(r=>`<div class="rcfg ${UI.edRoute===r.id?"sel":""}"><button class="edpick" data-act="edRoute" data-id="${r.id}" title="Choisir cette voie pour placer ses prises">${cart(r)}</button>
        <select data-chg="wRf" data-id="${r.id}" data-k="color" aria-label="Couleur des prises">${[...SIMPLE_COLORS,"jaunebleu","toutes","bicolore"].map(k=>`<option value="${k}" ${k===r.color?"selected":""}>${k==="bicolore"?(r.color==="bicolore"?esc(colLabel(r))+"…":"Bicolore…"):COLORS[k].label}</option>`).join("")}</select>
        <select data-chg="wRf" data-id="${r.id}" data-k="grade" aria-label="Cotation">${GRADES.flatMap(g=>[g,g+"+"]).map(g=>`<option ${g===r.grade?"selected":""}>${g}</option>`).join("")}</select>
        <button class="btn sm ghost danger" data-act="edDelRoute" data-id="${r.id}" aria-label="Supprimer la voie">✕</button>
        <input type="text" value="${esc(r.name)}" placeholder="Nom de la voie" data-chg="wRf" data-id="${r.id}" data-k="name" aria-label="Nom de la voie"></div>`).join("")}
      <button class="btn sm" data-act="edAddRoute" data-k="${esc(l)}">+ Ajouter une voie</button></div>`}).join("");
  return `<div class="kiosk editor"><div class="k-top">${brandSvg()}<div class="k-title"><b>Topo</b><span>Éditeur de mur</span></div>
    <input type="text" class="ed-name" value="${esc(w.name||"")}" data-chg="wName" aria-label="Nom du mur">
    <div class="spacer"></div>
    <div class="seg k-zoom" role="group" aria-label="Zoom"><button data-act="edZoom" data-v="-1" aria-label="Dézoomer">−</button><button data-act="edZoom" data-v="0">${Math.round((UI.edZoom||1)*100)} %</button><button data-act="edZoom" data-v="1" aria-label="Zoomer">+</button></div>
    <button class="btn sm" data-act="edDone">Terminer</button></div>
   <div class="k-body ed-body"><aside class="k-names ed-side">
     ${sch?`<p class="ed-help">Mur schématique : il se redessine tout seul. Pour chaque couloir, choisis la couleur des prises (ou « Toutes couleurs ») et la difficulté de chaque voie. Le relais en haut sert à noter le top.</p>`:`<div class="seg">${modes.map(m=>`<button class="${UI.edMode===m[0]?"on":""}" data-act="edMode" data-v="${m[0]}">${m[1]}</button>`).join("")}</div>
     <p class="ed-help">${ED_HELP[UI.edMode]}${UI.edMode==="prises"?(UI.edRoute&&RT()[UI.edRoute]?`<br><b>Voie choisie :</b> ${cart(RT()[UI.edRoute])} ${esc(RT()[UI.edRoute].name||RT()[UI.edRoute].grade)}`:"<br><b>Aucune voie choisie.</b>"):UI.edMode==="relais"?(UI.edLane?`<br><b>Couloir choisi :</b> ${esc(UI.edLane)}`:"<br><b>Aucun couloir choisi.</b>"):(UI.edPts&&UI.edPts.length?`<br><b>${UI.edPts.length}/4 coins placés</b> <button class="btn sm ghost" data-act="edCancelPts">Annuler</button>`:"")}</p>`}
     <label class="f">Hauteur par défaut des couloirs (m)<input type="number" min="2" max="30" step="0.1" value="${w.defaultHeight||7}" data-chg="wDefH"></label>
     ${w.builtin?"":sch?`<button class="btn primary" data-act="edAddLaneSchema">+ Ajouter un couloir</button>`:`<button class="btn primary" data-act="edNewLane">+ Tracer un nouveau couloir</button>`}
     ${lanes||`<div class="empty small">Aucun couloir pour l’instant. Trace le premier sur la photo.</div>`}
     <div class="actions">${w.builtin?`<button class="btn sm ghost" data-act="resetRoutes">Voies d’origine</button><button class="btn sm ghost" data-act="edResetOv">Prises et relais d’origine</button>`:`<button class="btn sm ghost danger" data-act="wDel" data-id="${w.id}">Supprimer ce mur</button>`}</div>
   </aside><section class="k-main"><div class="k-wall"><div id="edhost"></div></div></section></div></div>`;
}
function mountEditor(){
  const w=CUR;const host=$("#edhost");if(!host)return;const rt=RT();const sc=SC;
  const polys=w.laneOrder.map(l=>{const P=w.lanes[l];if(!P)return"";if(w.kind==="schema")return UI.edLane===l?`<polygon points="${P.map(p=>p.join(",")).join(" ")}" class="edpoly sel"/>`:"";const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cy=P.reduce((a,p)=>a+p[1],0)/P.length;
    return `<polygon points="${P.map(p=>p.join(",")).join(" ")}" class="edpoly ${UI.edLane===l?"sel":""}" data-lane="${esc(l)}"/><text x="${cx}" y="${cy}" class="edlbl" font-size="${26*sc}" text-anchor="middle">${esc(l)}</text>`}).join("");
  const holds=w.kind==="schema"?"":w.holds.map((h,i)=>{const rid=h[5]||(h[4]?routeForHold(h[3],h[4],h[0],h[1]):null);const r=rt[rid];const isSel=rid&&rid===UI.edRoute;
    const col=r?(r.color==="toutes"?"#fff":colHex(r)):"#888";
    return `<circle cx="${h[0]}" cy="${h[1]}" r="${Math.max(h[2]+2,8*sc)}" class="edhold ${isSel?"sel":""} ${w.builtin&&!h[5]?"auto":""}" style="--c:${col}" data-h="${i}"/>`}).join("");
  const rel=w.kind==="schema"?"":Object.entries(w.relais||{}).map(([l,arr])=>arr.map(([x,y])=>`<g transform="translate(${x},${y}) scale(${sc})" class="edrel ${UI.edLane===l?"sel":""}"><circle r="21"/><text y="5" text-anchor="middle" font-size="13" font-weight="700">${esc(l)}</text></g>`).join("")).join("");
  const pts=(UI.edPts||[]).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${7*sc}" fill="#F2B705" stroke="#13233F" stroke-width="${2*sc}"/>`).join("")+((UI.edPts||[]).length>1?`<polyline points="${UI.edPts.map(p=>p.join(",")).join(" ")}" fill="none" stroke="#F2B705" stroke-width="${3*sc}" stroke-dasharray="${8*sc} ${5*sc}"/>`:"");
  host.innerHTML=`<svg id="edsvg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" style="width:${(UI.edZoom||1)*100}%;display:block;margin:0 auto"><rect x="${VB.x}" y="${VB.y}" width="${VB.w}" height="${VB.h}" fill="#fff"/><image href="${WALL_IMG}" x="${IMG.x}" y="${IMG.y}" width="${IMG.w}" height="${IMG.h}"/>${polys}${holds}${rel}${pts}</svg>`;
  const svg=$("#edsvg");
  svg.addEventListener("click",e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(svg.getScreenCTM().inverse());const p={x:Math.round(q.x),y:Math.round(q.y)};edClick(p,e)});
}
function laneAt(p){return LANE_ORDER.find(l=>LANE_POLY[l]&&inPoly(p,LANE_POLY[l]))}
function edClick(p,e){
  const w=CUR;const raw=rawWall(w.id);const m=UI.edMode;
  if(w.kind==="schema"){const l=laneAt(p);if(l){UI.edLane=l;render()}return}
  if(m==="couloirs"){
    if(UI.edPts){UI.edPts.push([p.x,p.y]);if(UI.edPts.length<4){render();return}
      const P=UI.edPts;const cx=P.reduce((a,q)=>a+q[0],0)/4,cy=P.reduce((a,q)=>a+q[1],0)/4;P.sort((a,b)=>Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx));
      let n=1;while(raw.lanes[String(n)])n++;const name=String(n);raw.lanes[name]=P;raw.laneOrder.push(name);
      const top=P.slice().sort((a,b)=>a[1]-b[1]).slice(0,2);raw.relais[name]=[[Math.round((top[0][0]+top[1][0])/2),Math.round((top[0][1]+top[1][1])/2+raw.img.h*.035)]];
      UI.edPts=null;UI.edLane=name;saveWall(raw.id);render();toast(`Couloir ${name} créé. Ajoute ses voies dans la liste, vérifie son relais.`);return}
    const l=laneAt(p);if(l){UI.edLane=l;render()}else toast("Touche « Tracer un nouveau couloir » pour en dessiner un");return}
  if(m==="relais"){const l=UI.edLane||laneAt(p);if(!l){toast("Choisis d’abord un couloir dans la liste");return}
    if(raw){raw.relais[l]=[[p.x,p.y]]}else{S.config.relaisOv=S.config.relaisOv||{};S.config.relaisOv[l]=[[p.x,p.y]]}saveWall(w.id);UI.edLane=l;render();return}
  if(m==="prises"){const rid=UI.edRoute;const r=RT()[rid];if(!r){toast("Choisis d’abord une voie dans la liste (touche son cartouche)");return}
    let best=-1,bd=1e12;w.holds.forEach((h,i)=>{const d=(h[0]-p.x)**2+(h[1]-p.y)**2;const lim=Math.max(h[2]+4,12*SC)**2;if(d<lim&&d<bd){bd=d;best=i}});
    if(raw){if(best>=0){const h=raw.holds[best];if(h[5]===rid)raw.holds.splice(best,1);else h[5]=rid}else raw.holds.push([p.x,p.y,Math.round(raw.img.w/130),laneAt(p)||r.lane,null,rid])}
    else{if(best<0){toast("Touche une prise dessinée sur le mur");return}S.config.holdOv=S.config.holdOv||{};if(S.config.holdOv[best]===rid)delete S.config.holdOv[best];else S.config.holdOv[best]=rid}
    saveWall(w.id);render();return}
}

/* ---------- sauvegarde automatique dans un fichier ---------- */
const FSA_OK=false;
let FH=null,FH_PENDING=null,fileT=null,fileState="";
function idbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open("escalade_fichier",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function idbSet(k,v){try{const d=await idbOpen();await new Promise(r=>{const t=d.transaction("k","readwrite");t.objectStore("k").put(v,k);t.oncomplete=r;t.onerror=r})}catch(e){}}

async function writeFile(){if(!FH)return;try{const wr=await FH.createWritable();await wr.write(JSON.stringify(S));await wr.close();fileState="ok";UI.fileTs=Date.now()}catch(e){fileState="err"}setSync()}
function scheduleFile(){if(!FH)return;clearTimeout(fileT);fileT=setTimeout(writeFile,1200)}


/* ---------- actions ---------- */

const ACT={
  home(){if(UI.view==="kiosk")return;closeModal();ESC_exit()},
  kiosk(){enterKiosk()},
  kioskQuit(){if(false){openModal(`<div class="sheet-h"><h2>Quitter le mode mur</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div><label class="f">Code enseignant<input type="password" inputmode="numeric" id="pinIn"></label><div class="actions"><button class="btn primary" data-act="pinQuit">Valider</button></div>`);return}leaveKiosk()},
  pinQuit(){if($("#pinIn").value===tPin()){closeModal();leaveKiosk()}else toast("Code incorrect")},
  zoom(t){const Z=[.5,.6,.75,.9,1,1.25,1.5,2,2.5];const v=+t.dataset.v;let i=Z.indexOf(UI.zoom);if(i<0)i=0;UI.zoom=v===0?1:Z[clamp(i+v,0,Z.length-1)];render()},
  fullscreen(){const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
    if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast("Le plein écran n’est pas autorisé ici : agrandis la fenêtre de l’artefact."));else toast("Le plein écran n’est pas disponible sur cet appareil.")},
  clAss(t){CL.ass=t.dataset.id;drawClimb()},
  clShowRoutes(){CL.showRoutes=true;drawClimb()},
  escTools(){openModal(`<div class="sheet-h"><h2>Outils escalade</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
    <div class="tools-grid"><button data-act="walls">🧗 Murs (SAE) et topos<span>Créer un mur schématique ou à partir d’une photo, modifier les voies, cotations, hauteurs</span></button>
    <button data-act="cfgSettings">⚙️ Réglages escalade<span>Note, permis d’assurer, médailles, bonus tête, défi de la classe</span></button></div>`)},
  sessLast(){const ss=sessList(UI.classId);if(ss.length){UI.sessionId=ss[ss.length-1].id;UI.st=null;render()}},
  escLock(){if(UI.noteOK){UI.noteOK=false;setUnl(false);render();toast("Espace enseignant verrouillé")}else requireTeacher(()=>{render();toast("Espace enseignant déverrouillé")})},
  escEditList(){const c=cls();if(!c||!c.atpId)return;closeModal();ESC_exit();setTimeout(()=>{if(window.EPS)EPS.editClass(c.atpId)},50)},
  bravoClose(){const b=$("#bravo");clearTimeout(b._t);b.hidden=true},
  clMode(t){CL.mode=t.dataset.v;drawClimb()},
  kTab(t){UI.kTab=t.dataset.v;render()},
  noteUnlock(){const v=($("#noteCode").value||"").trim();if(!tPin()){if(v.length<4){toast("Choisis un code d’au moins 4 caractères");return}setPin(v);UI.noteOK=true;setUnl(true);render();toast("Code enseignant enregistré");return}
    if(v===tPin()){UI.noteOK=true;setUnl(true);render()}else toast("Code incorrect")},
  noteLockNow(){UI.noteOK=false;setUnl(false);render()},
  closeRel(){hideRelais()},
  relRoute(t){hideRelais();openClimb({lane:t.dataset.lane,route:t.dataset.id,x:+t.dataset.x,y:+t.dataset.y,pct:1,src:"relais"})},
  modeProf(){if(UI.mode==="prof")return;if(tPin()){openModal(`<div class="sheet-h"><h2>Mode enseignant</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div><label class="f">Code<input type="password" inputmode="numeric" id="pinIn"></label><div class="actions"><button class="btn primary" data-act="pinGo">Valider</button></div>`);return}UI.mode="prof";render()},
  pinGo(){if($("#pinIn").value===tPin()){UI.mode="prof";closeModal();render()}else toast("Code incorrect")},
  modeEleve(){UI.mode="eleve";render();toast("Mode élève : saisie des voies, classement et fiches")},
  createClass(){const n=$("#ncName").value.trim();if(!n){toast("Donne un nom à la classe");$("#ncName").focus();return}
    const c={id:uid(),name:n,cycle:$("#ncCycle").value.trim(),created:Date.now(),students:[],evals:{}};S.classes[c.id]=c;markClass(c.id);UI.classId=c.id;UI.view="class";UI.tab="classe";UI.sessionId=null;render()},
  openClass(t){openClassMenu(t.dataset.id)},
  cmContinue(t){const id=t.dataset.id;const ss=sessList(id);const s=ss[ss.length-1];if(!s)return;const k=$("#cmKiosk")?.checked;
    if(s.closed){s.closed=false;markSess(s.id)}UI.classId=id;UI.sessionId=s.id;UI.view="class";UI.tab="mur";UI.st=null;closeModal();render();toast("Séance du "+fmtDate(s.date)+" reprise");if(k)enterKiosk()},
  cmNew(t){const id=t.dataset.id;const k=$("#cmKiosk")?.checked;UI.classId=id;UI.view="class";UI.st=null;ACT.nsGo();if(k)enterKiosk()},
  cmView(t){UI.classId=t.dataset.id;UI.view="class";UI.tab="mur";UI.sessionId=null;UI.st=null;closeModal();render()},
  tab(t){if(t.dataset.tab==="prof"&&!UI.noteOK){closeModal();requireTeacher(()=>{UI.tab="prof";render()});return}UI.tab=t.dataset.tab;closeModal();render();if((UI.tab==="note"||UI.tab==="classe")&&!UI.noteOK)setTimeout(()=>$("#noteCode")?.focus(),30)},
  newSess(){const c=cls();openModal(`<div class="sheet-h"><h2>Nouvelle séance</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
    <label class="f">Date<input type="date" id="nsDate" value="${todayISO()}"></label><p class="small muted">La séance précédente sera clôturée : les élèves sans remarque y gagnent +1 point d’assurage. Tous les élèves sont notés présents ; décoche les absents dans l’onglet Classe.</p>
    <div class="actions"><button class="btn ghost" data-act="closeModal">Annuler</button><button class="btn primary" data-act="nsGo">Démarrer</button></div>`)},
  nsGo(){const c=cls();const d=$("#nsDate").value||todayISO();
    sessList(c.id).forEach(s=>{if(!s.closed){s.closed=true;markSess(s.id)}});
    const s={id:uid(),classId:c.id,date:d,created:Date.now(),closed:false,present:c.students.map(x=>x.id),climbs:[],remarks:[]};
    S.sessions[s.id]=s;markSess(s.id);UI.sessionId=s.id;UI.tab="mur";closeModal();render();toast("Séance du "+fmtDate(d)+" démarrée");if(window.EPS_ROLL)setTimeout(()=>EPS_ROLL(c.atpId,"Escalade · nouvelle séance",true),300)},
  closeSess(){const s=curSess();if(!s)return;s.closed=true;markSess(s.id);render();toast("Séance clôturée · +1 point pour les assureurs sans remarque")},
  closeSessQ(){requireTeacher(()=>{const s=curSess();if(!s||!confirm(`Clôturer la séance ${curIdx()+1} d’escalade ?\n\nÀ l’accueil, le logiciel proposera ensuite de démarrer la séance ${curIdx()+2}. La séance reste consultable dans « Séances passées ».`))return;ACT.closeSess();ACT.home()})},
  reopenSess(){const s=curSess();if(!s)return;s.closed=false;markSess(s.id);render()},
  pick(t){if(UI.st!==t.dataset.id&&escAbs(t.dataset.id))return;UI.st=UI.st===t.dataset.id?null:t.dataset.id;render();badgePop();if(UI.view==="kiosk"&&UI.st&&innerWidth<860)$(".k-wall")?.scrollIntoView({behavior:"smooth",block:"start"})},
  scope(t){UI.wallScope=t.dataset.v;render()},
  rankScope(t){UI.rankScope=t.dataset.v;render()},
  rankView(t){UI.rankView=t.dataset.v;render()},
  rankMetric(t){UI.rankMetric=t.dataset.v;render()},
  sex(t){UI.sex=t.dataset.v;render()},
  fiche(t){openFiche(t.dataset.id)},
  pmcfg(){requireTeacher(escPMcfg)},
  fback(){closeModal();UI.tab="mur";render()},
  escplus(t){requireTeacher(()=>escPM(t.dataset.id,1))},
  escminus(t){requireTeacher(()=>escPM(t.dataset.id,-1))},
  climbFor(t){if(escAbs(t.dataset.id))return;UI.st=t.dataset.id;UI.tab="mur";closeModal();render();$("#wallscroll")?.scrollIntoView({behavior:"smooth",block:"center"})},
  clRoute(t){CL.route=t.dataset.id;drawClimb()},
  clTop(){CL.top=true;drawClimb()},
  clPart(){CL.top=false;if(CL.pct>=1)CL.pct=.9;drawClimb()},
  clSave(){saveClimb()},
  exo(t){const s=curSess();if(!s){toast("Démarre d’abord une séance");return}if(escAbs(t.dataset.id))return;UI.exoFirst=rowsPos();UI.exoP0=(s.exos||[]).filter(e=>e.st===t.dataset.id).reduce((a,e)=>a+exoPts(e),0);UI.exoSt=t.dataset.id;UI.exoTh=UI.exoTh||"assur";drawExo()},
  exoClose(){const s=curSess();const id=UI.exoSt;const now=s?(s.exos||[]).filter(e=>e.st===id).reduce((a,e)=>a+exoPts(e),0):0;const d=now-(UI.exoP0||0);closeModal();render();if(d&&UI.exoFirst)animRows(UI.exoFirst,id,d>0);UI.exoFirst=null},
  exoTh(t){UI.exoTh=t.dataset.v;drawExo();const b=$(".exo-body");if(b)b.scrollTop=0},
  exoRes(t){const s=curSess();if(!s)return;s.exos=s.exos||[];const id=t.dataset.id,v=t.dataset.v;const i=s.exos.findIndex(e=>e.st===UI.exoSt&&e.ex===id);
    if(i>=0&&s.exos[i].res===v)s.exos.splice(i,1);else if(i>=0){s.exos[i].res=v;s.exos[i].ts=Date.now()}else s.exos.push({id:uid(),st:UI.exoSt,ex:id,res:v,ts:Date.now()});
    if(!(s.present||[]).includes(UI.exoSt)){s.present=s.present||[];s.present.push(UI.exoSt)}markSess(s.id);try{XP_C.clear()}catch(x){}
    const b=$(".exo-body"),y=b?b.scrollTop:0;render();drawExo();const b2=$(".exo-body");if(b2)b2.scrollTop=y;
    const d=exoDef(id);const k=s.exos.find(e=>e.st===UI.exoSt&&e.ex===id);if(k&&window.EPS_SND)EPS_SND("ok");toast(k?`${d.t} : +${exoPts(k)} pts`:"Exercice retiré")},
  escFull(){try{if(!document.fullscreenElement)document.documentElement.requestFullscreen().catch(()=>toast("Plein écran non autorisé ici"));else document.exitFullscreen().catch(()=>{})}catch(e){}},
  clDel(t){const s=curSess();const k=s&&s.climbs.find(x=>x.id===t.dataset.id);if(!k)return;
    const go=()=>{const i=s.climbs.indexOf(k);if(i>=0)s.climbs.splice(i,1);markSess(s.id);try{XP_C.clear()}catch(e){}render();toast("Saisie supprimée : tu peux enregistrer la bonne valeur");if(CL)drawClimb()};
    if(canDelete(k))go();else requireTeacher(go)},
  delClimb(t){const s=curSess();if(!s)return;const i=s.climbs.findIndex(k=>k.id===t.dataset.id);if(i<0)return;s.climbs.splice(i,1);markSess(s.id);render();toast("Voie supprimée")},
  remark(t){const rf=t.closest(".sheet")?t.dataset.id:null,id=t.dataset.id;requireTeacher(()=>{UI.reFiche=rf;openRemark(id)})},
  remarkGo(t){const s=curSess();if(!s||s.closed)return;const i=+t.dataset.i;const reason=i<0?($("#rmkOther").value.trim()||"Remarque de l’enseignant"):S.config.reasons[i];
    const _f=rowsPos();s.remarks.push({id:uid(),st:t.dataset.id,reason,ts:Date.now()});if(!(s.present||[]).includes(t.dataset.id)){s.present=s.present||[];s.present.push(t.dataset.id)}markSess(s.id);closeModal();render();animRows(_f,t.dataset.id,false);window.EPS_SND&&EPS_SND("lose");if(UI.reFiche){const f=UI.reFiche;UI.reFiche=null;openFiche(f)}{const q=permit(UI.classId,t.dataset.id);toast(stName(stById(t.dataset.id))+(q.revoked?" · permis retiré, à revalider":" · −1 point : "+reason))}},
  eval(t){const c=cls();c.evals=c.evals||{};const e=c.evals[t.dataset.id]=c.evals[t.dataset.id]||{};const i=t.dataset.i,v=+t.dataset.v;if(e[i]===v)delete e[i];else e[i]=v;markClass(c.id);render()},
  exportXlsx(){exportXlsx()},
  importXlsx(){openImport()},
  impGo(){if(!IMP.map.some(Boolean)){toast("Indique au moins la colonne du nom");return}doImport()},
  addSt(){const c=cls();const st={id:uid(),nom:"",prenom:"",sexe:"",naissance:""};c.students.push(st);const s=curSess();if(s&&!s.closed){s.present.push(st.id);markSess(s.id)}markClass(c.id);render();const ins=SR.querySelectorAll(`[data-id="${st.id}"][data-k="nom"]`);if(ins[0])ins[0].focus()},
  delSt(t){const c=cls();const st=stById(t.dataset.id);if(!confirm(`Supprimer ${stName(st)} et tous ses résultats ?`))return;c.students=c.students.filter(x=>x.id!==t.dataset.id);
    sessList(c.id).forEach(s=>{s.climbs=s.climbs.filter(k=>k.st!==st.id);s.remarks=s.remarks.filter(r=>r.st!==st.id);s.present=(s.present||[]).filter(x=>x!==st.id);markSess(s.id)});markClass(c.id);render()},
  delClass(){const c=cls();if(!confirm(`Supprimer la classe ${c.name}, ses séances et tous les résultats ?`))return;sessList(c.id).forEach(s=>{delete S.sessions[s.id];markSess(s.id)});delete S.classes[c.id];markClass(c.id);UI.view="home";render()},
  clsEdit(t){const id=t.dataset.id;requireTeacher(()=>{const c=S.classes[id];if(!c)return;
    openModal(`<div class="sheet-h"><h2>Modifier la classe</h2><button class="x" data-act="closeModal" aria-label="Fermer">✕</button></div>
    <div class="formgrid" style="margin-top:0"><label class="f">Nom de la classe<input type="text" id="ceName" value="${esc(c.name)}"></label><label class="f">Cycle<input type="text" id="ceCycle" value="${esc(c.cycle||"")}"></label><label class="f">Mur utilisé (SAE)${wallSelect(c)}</label></div>
    <p class="small muted">${c.students.length} élèves · ${sessList(id).length} séance(s). La liste des élèves se gère dans l’onglet Classe.</p>
    <div class="actions"><button class="btn ghost" data-act="cmView" data-id="${id}">Ouvrir l’onglet Classe</button><button class="btn primary" data-act="clsEditGo" data-id="${id}">Enregistrer</button></div>`)})},
  clsEditGo(t){const c=S.classes[t.dataset.id];if(!c)return;const n=$("#ceName").value.trim();if(!n){toast("Donne un nom à la classe");return}c.name=n;c.cycle=$("#ceCycle").value.trim();markClass(c.id);closeModal();render();toast("Classe modifiée")},
  clsDel(t){const id=t.dataset.id;requireTeacher(()=>{const c=S.classes[id];if(!c)return;if(!confirm(`Supprimer la classe ${c.name}, ses ${sessList(id).length} séance(s) et tous les résultats ? Cette action est définitive.`))return;
    sessList(id).forEach(s=>{delete S.sessions[s.id];markSess(s.id)});delete S.classes[id];markClass(id);if(UI.classId===id)UI.classId=null;UI.view="home";closeModal();render();toast("Classe supprimée")})},
  cfgRoutes(){openRoutesCfg()},cfgSettings(){openSettings()},backup(){openBackup()},
  addRoute(t){const l=t.dataset.k;S.config.routes.push({id:l+"-"+uid(),lane:l,color:"rouge",grade:"5A",name:""});mark("config");openRoutesCfg()},
  delRoute(t){if(!confirm("Supprimer cette voie ? Les résultats déjà notés sur elle ne compteront plus."))return;S.config.routes=S.config.routes.filter(r=>r.id!==t.dataset.id);mark("config");openRoutesCfg()},
  resetRoutes(){if(!confirm("Revenir aux voies du fichier d’origine ?"))return;S.config.routes=JSON.parse(JSON.stringify(DEFAULT_ROUTES));mark("config");render()},
  addCrit(){S.config.criteria.push("Nouveau critère");mark("config");openSettings()},
  delCrit(t){S.config.criteria.splice(+t.dataset.i,1);Object.values(S.classes).forEach(c=>{Object.values(c.evals||{}).forEach(e=>{const i=+t.dataset.i;const n={};Object.entries(e).forEach(([k,v])=>{k=+k;if(k<i)n[k]=v;else if(k>i)n[k-1]=v});Object.keys(e).forEach(k=>delete e[k]);Object.assign(e,n)});markClass(c.id)});mark("config");openSettings()},
  async expJson(){const o=JSON.parse(JSON.stringify(S));for(const w of Object.values(o.walls||{})){if(w.img&&w.img.asset&&!w.img.data){try{const b=await (await fetch("/_blob/"+w.img.asset)).blob();w.img.data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(e){}}}
    saveFile("Galaxie EPS SC.json",JSON.stringify(o))},
  async filePick(){try{const h=await window.showSaveFilePicker({suggestedName:"Galaxie EPS SC.json",types:[{description:"Sauvegarde Escalade",accept:{"application/json":[".json"]}}]});FH=h;FH_PENDING=null;await idbSet("fh",h);await writeFile();closeModal();render();toast("Sauvegarde automatique activée",true)}catch(e){if(e&&e.name!=="AbortError")toast("Impossible d’utiliser ce fichier")}},
  async fileReconnect(){const h=FH_PENDING;if(!h)return;try{if(await h.requestPermission({mode:"readwrite"})==="granted"){FH=h;FH_PENDING=null;await writeFile();toast("Sauvegarde automatique reprise",true)}}catch(e){}setSync()},
  walls(){requireTeacher(openWalls)},
  tUnlock(){const v=($("#tcode").value||"").trim();if(!tPin()){if(v.length<4){toast("Choisis un code d’au moins 4 caractères");return}setPin(v);toast("Code enseignant enregistré")}else if(v!==tPin()){toast("Code incorrect");return}
    UI.noteOK=true;setUnl(true);closeModal();const f=UI.afterUnlock;UI.afterUnlock=null;setTimeout(()=>{if(f)f();else render()},0)},
  wCreate(){createWall()},
  wExp(t){exportWall(t.dataset.id)},
  wImp(){requireTeacher(()=>EPS.sharePick("mur"))},
  bicoGo(t){const r=edRoutesRaw().find(x=>x.id===t.dataset.id);if(!r)return;const a=SR.querySelector('input[name="bc1"]:checked')?.value,b=SR.querySelector('input[name="bc2"]:checked')?.value;if(!a||!b)return;if(a===b){toast("Choisis deux couleurs différentes");return}
    r.color="bicolore";r.c1=a;r.c2=b;saveWall(UI.edWall);closeModal();render()},
  wCreateSchema(){const name=($("#nsName").value||"").trim()||"Mur schématique";const h=clamp(parseFloat($("#nsH").value)||7,2,30);const n=clamp(parseInt($("#nsN").value)||6,1,16);
    const id="w"+uid();const order=Array.from({length:n},(_,i)=>String(i+1));const cols=["rouge","bleu","vert","jaune","magenta","orange","rose","gris","brun"];
    const w={id,name,kind:"schema",created:Date.now(),img:null,lanes:{},relais:{},holds:[],laneOrder:order,routes:order.map((l,i)=>({id:id+"~"+l+"-"+uid(),lane:l,color:cols[i%cols.length],grade:"5A",name:""})),laneHeights:{},defaultHeight:h};
    S.walls[id]=w;saveWall(id);closeModal();UI.edWall=id;UI.edMode=null;UI.edPts=null;UI.edLane=null;UI.edRoute=null;UI.edBack=UI.view==="editor"?"home":UI.view;UI.view="editor";render();
    toast("Mur créé : choisis pour chaque couloir la couleur des prises et la difficulté")},
  edAddLaneSchema(){const raw=rawWall(UI.edWall);if(!raw)return;let n=1;while(raw.laneOrder.includes(String(n)))n++;const l=String(n);raw.laneOrder.push(l);raw.routes.push({id:raw.id+"~"+l+"-"+uid(),lane:l,color:"rouge",grade:"5A",name:""});UI.edLane=l;saveWall(raw.id);render()},
  edLaneMove(t){const raw=rawWall(UI.edWall);if(!raw)return;const l=t.dataset.k,d=+t.dataset.v;const a=raw.laneOrder;const i=a.indexOf(l),j=i+d;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];saveWall(raw.id);render()},
  wDel(t){const id=t.dataset.id;const u=wallUsers(id);if(u.length){toast("Ce mur est utilisé par : "+u.join(", ")+". Change d’abord le mur de ces classes.");return}if(!confirm("Supprimer ce mur et son topo ?"))return;delete S.walls[id];mark("w_"+id);if(UI.view==="editor"){UI.view="class"}closeModal();render();openWalls()},
  edOpen(t){requireTeacher(()=>ACT._edOpen(t))},
  _edOpen(t){UI.edWall=t.dataset.id==="scsc"?null:t.dataset.id;UI.edMode=null;UI.edPts=null;UI.edLane=null;UI.edRoute=null;UI.edBack=UI.view;closeModal();UI.view="editor";render()},
  edDone(){UI.view=UI.edBack&&UI.edBack!=="editor"&&UI.edBack!=="home"?UI.edBack:"class";if(UI.view==="kiosk")UI.view="class";render()},
  edMode(t){UI.edMode=t.dataset.v;if(UI.edMode!=="couloirs")UI.edPts=null;render()},
  edZoom(t){const Z=[.5,.6,.75,.9,1,1.25,1.5,2,2.5];const v=+t.dataset.v;let i=Z.indexOf(UI.edZoom||1);if(i<0)i=4;UI.edZoom=v===0?1:Z[clamp(i+v,0,Z.length-1)];render()},
  edLane(t){UI.edLane=t.dataset.k;render()},
  edRoute(t){UI.edRoute=t.dataset.id;const r=RT()[UI.edRoute];if(r)UI.edLane=r.lane;UI.edMode="prises";render()},
  edNewLane(){UI.edMode="couloirs";UI.edPts=[];render();toast("Touche les 4 coins du couloir sur la photo")},
  edCancelPts(){UI.edPts=null;render()},
  edDelLane(t){const raw=rawWall(UI.edWall);const l=t.dataset.k;if(!raw)return;const nv=(raw.routes||[]).filter(r=>r.lane===l).length;if(!confirm(`Supprimer le couloir ${l} et ${nv?`ses ${nv} voie${nv>1?"s":""}`:"son contenu"} ?\n\nLes grimpes déjà notées sur ces voies restent dans l’historique des élèves.`))return;if(raw.lanes)delete raw.lanes[l];if(raw.relais)delete raw.relais[l];if(raw.laneHeights)delete raw.laneHeights[l];if(raw.laneBg)delete raw.laneBg[l];raw.holds=raw.holds||[];raw.laneOrder=raw.laneOrder.filter(x=>x!==l);raw.routes=raw.routes.filter(r=>r.lane!==l);raw.holds=raw.holds.filter(h=>h[3]!==l);saveWall(raw.id);UI.edLane=null;render()},
  edAddRoute(t){const l=t.dataset.k;const raw=rawWall(UI.edWall);const r={id:(raw?raw.id+"~":"")+l+"-"+uid(),lane:l,color:"rouge",grade:"5A",name:""};edRoutesRaw().push(r);UI.edRoute=r.id;UI.edLane=l;UI.edMode="prises";UI.edPts=null;saveWall(UI.edWall);render()},
  edDelRoute(t){if(!confirm("Supprimer cette voie ? Les résultats déjà notés sur elle ne compteront plus."))return;const raw=rawWall(UI.edWall);const id=t.dataset.id;
    if(raw){raw.routes=raw.routes.filter(r=>r.id!==id);raw.holds=raw.holds.filter(h=>h[5]!==id)}else{S.config.routes=S.config.routes.filter(r=>r.id!==id);const ov=S.config.holdOv||{};Object.keys(ov).forEach(k=>{if(ov[k]===id)delete ov[k]})}
    saveWall(UI.edWall);render()},
  edResetOv(){if(!confirm("Remettre les prises et les relais tels que détectés sur le plan d’origine ?"))return;delete S.config.holdOv;delete S.config.relaisOv;saveWall(null);render()},
  closeModal(){closeModal();render()},
  overlay(t,e){if(e.target===t)ACT.closeModal()}
};
SR.addEventListener("click",e=>{if(!e.target.closest("#relpop,.rl"))hideRelais();const iv=e.target.closest("[data-inv-class],[data-inv-paste],[data-inv-del],[data-inv-end]");if(iv&&window.EPS){const c=cls();EPS.withPin(()=>{if(EPS.inviteDo(c.atpId,iv)){linkClass(c.atpId);render()}});return}const t=e.target.closest("[data-act]");if(!t)return;const f=ACT[t.dataset.act];if(f)f(t,e)});

const CHG={
  sess(t){UI.sessionId=t.value;render()},
  rankQ(t){UI.rankQ=t.value;const pos=t.selectionStart;render();const n=SR.querySelector('[data-chg="rankQ"]');if(n){n.focus();n.setSelectionRange(pos,pos)}},
  search(t){UI.search=t.value;const pos=t.selectionStart;render();const n=SR.querySelector('[data-chg="search"]');if(n){n.focus();n.setSelectionRange(pos,pos)}},
  clPct(t){CL.pct=(+t.value)/100;const h=laneH(CL.lane);const r=RT()[CL.route];$("#clPctB").textContent=Math.round(CL.pct*100)+" %";$("#clPctS").textContent="Prise la plus haute · "+fmtN(h*CL.pct,1)+" m";if(r)$("#clPts").textContent=Math.round(gPts(r.grade)*partF(CL.pct)*leadF(CL.mode))+" points"},
  keep(t){UI.keep=t.checked},
  clsWall(t){const c=S.classes[t.dataset.id];if(!c)return;if(!UI.noteOK){const v=t.value;t.value=c.wallId&&S.walls[c.wallId]?c.wallId:"scsc";requireTeacher(()=>{t.value=v;ACT.clsWall(t)});return}c.wallId=t.value==="scsc"?null:t.value;markClass(c.id);if(UI.view!=="home"){render()}toast("Mur de "+c.name+" : "+(wallById(c.wallId).name||""))},
  wName(t){const raw=rawWall(UI.edWall);if(raw)raw.name=t.value;else S.config.wallName=t.value;saveWall(UI.edWall)},
  wLaneName(t){const raw=rawWall(UI.edWall);if(!raw)return;const o=t.dataset.k,n=t.value.trim();if(!n||n===o)return;if(raw.laneOrder.includes(n)){toast("Ce numéro de couloir existe déjà");t.value=o;return}
    if(raw.lanes&&raw.lanes[o]){raw.lanes[n]=raw.lanes[o];delete raw.lanes[o]}raw.relais=raw.relais||{};raw.holds=raw.holds||[];raw.laneHeights=raw.laneHeights||{};raw.laneOrder=raw.laneOrder.map(x=>x===o?n:x);if(raw.relais[o]){raw.relais[n]=raw.relais[o];delete raw.relais[o]}
    if(raw.laneHeights[o]!=null){raw.laneHeights[n]=raw.laneHeights[o];delete raw.laneHeights[o]}raw.routes.forEach(r=>{if(r.lane===o)r.lane=n});raw.holds.forEach(h=>{if(h[3]===o)h[3]=n});
    if(UI.edLane===o)UI.edLane=n;saveWall(raw.id);render()},
  wDefH(t){const v=parseFloat(t.value)||7;const raw=rawWall(UI.edWall);if(raw)raw.defaultHeight=v;else S.config.defaultHeight=v;saveWall(UI.edWall)},
  wLaneH(t){const H=edHeightsRaw();const v=parseFloat(t.value);if(v>0)H[t.dataset.k]=v;else delete H[t.dataset.k];saveWall(UI.edWall)},
  wLaneBg(t){const raw=rawWall(UI.edWall);if(!raw)return;raw.laneBg=raw.laneBg||{};if(t.value==="beige")delete raw.laneBg[t.dataset.k];else raw.laneBg[t.dataset.k]=t.value;saveWall(raw.id);render()},
  wRf(t){const r=edRoutesRaw().find(x=>x.id===t.dataset.id);if(!r)return;if(t.dataset.k==="color"&&t.value==="bicolore"){openBicolor(r.id);return}r[t.dataset.k]=t.value;saveWall(UI.edWall);if(t.dataset.k!=="name")render()},
  confirm(t){const c=cls();c.confirm=c.confirm||{};const id=t.dataset.id;const cur=confirmsOf(c,id).slice();const pm=permit(c.id,id);
    if(t.checked){cur.push({ts:Date.now(),sid:curSess()?.id||null});c.confirm[id]=cur;markClass(c.id);render();toast(stName(stById(id))+" : assureur confirmé, "+S.config.permitStart+" points",true)}
    else{if(pm.validated&&!confirm("Retirer la confirmation d’assureur de "+stName(stById(id))+" ?")){t.checked=true;return}if(pm.validated){cur.pop();c.confirm[id]=cur;markClass(c.id)}render()}},
  permitBonus(t){S.config.permitBonus=t.checked;mark("config")},
  objq(t){const b=escObjBonus().slice();b[+t.dataset.i]=Math.max(0,+t.value||0);S.config.medal.bonusQ=b;mark("config")},
  medal(t){S.config.medal[t.dataset.k]=Math.max(0,parseInt(t.value)||0);mark("config")},
  kSearch(t){UI.kSearch=t.value;const pos=t.selectionStart;render();const n=SR.querySelector('[data-chg="kSearch"]');if(n){n.focus();n.setSelectionRange(pos,pos)}},
  w(t){S.config.weights[t.dataset.k]=Math.max(0,+t.value||0);mark("config");render()},
  cfgSel(t){S.config[t.dataset.k]=t.value;mark("config");render()},
  cfgNum(t){S.config[t.dataset.k]=+t.value||0;mark("config");if(UI.view==="class")render()},
  cfgText(t){S.config[t.dataset.k]=t.value;mark("config")},
  laneH(t){const v=parseFloat(t.value);if(v>0)S.config.laneHeights[t.dataset.k]=v;else delete S.config.laneHeights[t.dataset.k];mark("config")},
  rf(t){const r=S.config.routes.find(x=>x.id===t.dataset.id);if(!r)return;r[t.dataset.k]=t.dataset.k==="grade"?t.value.toUpperCase().trim():t.value;mark("config")},
  crit(t){S.config.criteria[+t.dataset.i]=t.value;mark("config")},
  reasons(t){S.config.reasons=t.value.split("\n").map(x=>x.trim()).filter(Boolean);mark("config")},
  clsName(t){const c=cls();c.name=t.value;markClass(c.id)},
  clsCycle(t){const c=cls();c.cycle=t.value;markClass(c.id)},
  stf(t){const st=stById(t.dataset.id);if(!st)return;st[t.dataset.k]=t.value;markClass(UI.classId)},
  present(t){const s=curSess();if(!s)return;s.present=(s.present||[]).filter(x=>x!==t.dataset.id);if(t.checked)s.present.push(t.dataset.id);markSess(s.id)},
  impHeader(t){IMP.header=t.checked;autoMap();drawImport()},
  impMap(t){IMP.map[+t.dataset.i]=t.value},
  impFile(t){const f=t.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const wb=XLSX.read(new Uint8Array(rd.result),{type:"array",cellDates:true});const ws=wb.Sheets[wb.SheetNames[0]];
      IMP.rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:"",raw:true}).filter(r=>r.some(v=>v!==""&&v!=null));if(!IMP.rows.length){toast("Le fichier est vide");return}autoMap();drawImport()}catch(e){toast("Impossible de lire ce fichier : "+e.message)}};rd.readAsArrayBuffer(f)},
  impJson(t){const f=t.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const o=JSON.parse(rd.result);if(!o.classes||!o.sessions)throw 0;if(!confirm("Remplacer toutes les données actuelles par cette sauvegarde ?"))return;
      const old=[...Object.keys(S.classes).map(k=>"c_"+k),...Object.keys(S.sessions).map(k=>"s_"+k),...Object.keys(S.walls||{}).map(k=>"w_"+k)];S={config:mergeConfig(o.config),classes:o.classes,sessions:o.sessions,walls:o.walls||{}};old.forEach(mark);mark("config");Object.keys(S.walls).forEach(k=>mark("w_"+k));Object.keys(S.classes).forEach(markClass);Object.keys(S.sessions).forEach(markSess);UI.view="home";closeModal();render();toast("Sauvegarde restaurée")}catch(e){toast("Ce fichier n’est pas une sauvegarde valide")}};rd.readAsText(f)}
};
function autoMap(){const ncol=Math.max(...IMP.rows.slice(0,30).map(r=>r.length));IMP.map=Array.from({length:ncol},(_,i)=>IMP.header?guessField(IMP.rows[0][i]):"");
  if(!IMP.header&&ncol>=2){IMP.map[0]="nom";IMP.map[1]="prenom"}}
SR.addEventListener("change",e=>{const t=e.target.closest("[data-chg]");if(!t||t.dataset.chg==="search"||t.dataset.chg==="kSearch"||t.dataset.chg==="rankQ"||t.dataset.chg==="clPct")return;const f=CHG[t.dataset.chg];if(f)f(t)});
SR.addEventListener("input",e=>{const t=e.target.closest("[data-chg]");if(!t)return;if(t.dataset.chg==="search"||t.dataset.chg==="kSearch"||t.dataset.chg==="rankQ"||t.dataset.chg==="clPct")CHG[t.dataset.chg](t)});

(()=>{const pop=$("#relpop");pop.addEventListener("mouseenter",()=>clearTimeout(relT));pop.addEventListener("mouseleave",()=>{if(matchMedia("(hover:hover)").matches)hideRelaisSoon()})})();
/* ---------- intégration EPS (accueil commun) ---------- */
function tPin(){return window.EPS?EPS.pin():S.config.pin}
function setPin(v){if(window.EPS)EPS.setPin(v);else{S.config.pin=v;mark("config")}}
function setUnl(v){if(window.EPS)EPS.setUnl(v)}
document.addEventListener("eps-lock",()=>{if(UI.tab==="prof")UI.tab="mur";try{if(!HOST.hidden)render()}catch(e){}});
document.addEventListener("fullscreenchange",()=>{try{if(!HOST.hidden&&UI.view==="class")render()}catch(e){}});
function refreshHome(){try{if(window.EPS)EPS.refresh()}catch(e){}}
const EXO_LV={1:50,2:70,3:90};
const EXO_TH=[
{k:"assur",ico:"🪢",l:"Assurage",
 info:"<b>Les 5 temps de l’assurage en moulinette</b><ol><li><b>Avaler</b> : la main du haut tire le brin du grimpeur vers le bas, la main du bas tire le brin libre vers le haut.</li><li><b>Bloquer</b> : la main du bas redescend sous le système (position de blocage).</li><li><b>La main du haut vient sous la main du bas</b> et saisit le brin libre.</li><li><b>La main du bas remonte</b> en glissant jusqu’au système.</li><li><b>La main du haut retourne</b> sur le brin du grimpeur.</li></ol>Règle d’or : <b>la main du bas ne lâche jamais le brin libre.</b>",
 sec:[
 {l:"Assurage en moulinette",ex:[
  {id:"am1",n:1,t:"Les 5 temps au sol",b:"Automatiser les 5 temps sans grimpeur.",d:"Corde dans le système, un camarade tire lentement le brin du grimpeur. L’assureur enchaîne les 5 temps en les disant à voix haute.",c:"10 cycles sans jamais lâcher le brin libre, main du bas toujours sous le système au blocage."},
  {id:"am2",n:1,t:"Vérifications croisées",b:"Ne jamais partir sans vérifier.",d:"Grimpeur et assureur se vérifient mutuellement à voix haute : nœud en huit tressé (bout de 10 cm), baudrier serré et bien passé, mousqueton verrouillé, corde dans le bon sens dans le système.",c:"Toutes les vérifications énoncées sans oubli, avant chaque montée."},
  {id:"am3",n:1,t:"Assurer avec un contre-assureur",b:"Assurer une montée complète en sécurité.",d:"Voie facile. Un contre-assureur tient le brin libre derrière l’assureur, sans tirer.",c:"Corde jamais molle, 5 temps respectés jusqu’en haut, main du bas jamais lâchée."},
  {id:"am4",n:2,t:"Tenir une chute en moulinette",b:"Réagir vite et rester stable.",d:"À mi-hauteur, le grimpeur annonce « Je vais tomber ! » puis se laisse aller. L’assureur bloque aussitôt, un pied en avant.",c:"Chute de moins de 50 cm, assureur stable et main en position de blocage."},
  {id:"am5",n:2,t:"Descendre son grimpeur en douceur",b:"Contrôler la vitesse de descente.",d:"Après « Descente ! », les deux mains sont sur le brin libre sous le système et laissent filer la corde régulièrement. Le grimpeur descend jambes écartées, pieds au mur.",c:"Descente lente et régulière, sans à-coups, arrêt contrôlé au sol."},
  {id:"am6",n:3,t:"Assurer seul (permis d’assurer)",b:"Être autonome à l’assurage.",d:"L’enseignant observe l’assurage complet de 3 voies, sans contre-assureur : vérifications, 5 temps, blocage, descente.",c:"3 voies assurées sans aucune remarque de sécurité."}]},
 {l:"Assurage en tête",ex:[
  {id:"at1",n:1,t:"Donner du mou au sol",b:"Donner vite la corde au moment du mousquetonnage.",d:"Un camarade simule un mousquetonnage en tirant la corde d’un coup sec. L’assureur donne le mou (la main du haut tire la corde à travers le système) puis reprend la position de blocage.",c:"Mou donné en moins d’une seconde, sans lâcher le brin libre, 10 fois de suite."},
  {id:"at2",n:2,t:"Bien se placer",b:"Assurer en tête sans gêner et sans risque.",d:"L’assureur se place près du mur, légèrement décalé de la ligne de la voie, et pare le grimpeur avant la première dégaine. Il avance ou recule selon la hauteur.",c:"Jamais dans la trajectoire de chute, ni trop loin du mur."},
  {id:"at3",n:2,t:"Moulitête côté assureur",b:"S’entraîner à assurer en tête en toute sécurité.",d:"Le grimpeur est assuré en moulinette par un premier assureur et traîne une deuxième corde qu’il mousquetonne. Le deuxième assureur gère cette corde « de tête ».",c:"Le grimpeur n’est jamais gêné par une corde trop tendue, sans grande boucle de mou."},
  {id:"at4",n:3,t:"Gérer le mou sur une voie entière",b:"Doser le mou en permanence.",d:"Assurer une voie entière en tête. L’enseignant observe la boucle de corde entre le système et la première dégaine.",c:"Petite boucle régulière, mou repris après chaque mousquetonnage."},
  {id:"at5",n:3,t:"Amortir une petite chute en tête",b:"Rendre la chute plus douce (assurage dynamique).",d:"Avec l’enseignant, au-dessus de la 3ᵉ dégaine, le grimpeur annonce sa chute. L’assureur amortit en accompagnant (petit pas ou petit saut vers le mur).",c:"Chute amortie, assureur stable, grimpeur sans choc contre le mur."}]}]},
{k:"grimpe",ico:"🧗",l:"Grimpe",sec:[
 {l:"Prises de main",ex:[
  {id:"gm1",n:1,t:"Bras tendus",b:"Économiser ses bras.",d:"Traversée en bas du mur en gardant les bras tendus le plus possible : ce sont les jambes qui poussent.",c:"Traversée complète, bras tendus la plupart du temps."},
  {id:"gm2",n:1,t:"Reconnaître les prises",b:"Savoir tenir chaque type de prise.",d:"Sur un pan, montrer et tenir : prise arquée, tendue, pince, inversée, latérale (en opposition).",c:"5 types reconnus et tenus correctement."},
  {id:"gm3",n:2,t:"Mains légères",b:"Serrer juste ce qu’il faut.",d:"Grimper une voie facile en serrant le moins possible les prises, en relâchant la main dès que possible.",c:"Voie terminée sans avant-bras durcis."},
  {id:"gm4",n:2,t:"Changer de main sur une prise",b:"Gérer les prises partagées.",d:"Sur 3 prises de la voie, changer de main sans bouger les pieds.",c:"3 changements de main réussis sans perdre l’équilibre."}]},
 {l:"Prises de pied",ex:[
  {id:"gp1",n:1,t:"Pieds silencieux",b:"Poser les pieds avec précision.",d:"Grimper sans faire de bruit avec les pieds : on regarde la prise et on pose le pied doucement.",c:"Aucun bruit de pied sur 5 mètres."},
  {id:"gp2",n:1,t:"Regarder son pied jusqu’à la prise",b:"Poser le pied du premier coup.",d:"Avant chaque pose, regarder la prise jusqu’à ce que la pointe du pied soit posée.",c:"Aucun pied replacé sur la voie."},
  {id:"gp3",n:2,t:"Carre interne, carre externe",b:"Utiliser les deux côtés du chausson.",d:"Traversée en alternant carre interne (hanche face au mur) et carre externe (hanche de profil).",c:"Le bon côté du pied est utilisé à chaque pas."},
  {id:"gp4",n:2,t:"Les pieds d’abord",b:"Monter avec les jambes.",d:"Sur une voie facile, monter un pied avant chaque mouvement de main.",c:"Voie complète en poussant sur les jambes, sans tirer sur les bras."}]},
 {l:"Fluidité et déplacement",ex:[
  {id:"gf1",n:1,t:"Grimper sans s’arrêter",b:"Trouver un rythme régulier.",d:"Voie facile, grimpée en continu du bas jusqu’au relais.",c:"Aucun arrêt de plus de 3 secondes."},
  {id:"gf2",n:2,t:"Trois appuis",b:"Rester équilibré.",d:"On ne bouge qu’un seul membre à la fois, les trois autres restent sur les prises.",c:"Toute la voie en trois appuis."},
  {id:"gf3",n:2,t:"Grimper au ralenti",b:"Contrôler son équilibre.",d:"Monter une voie facile le plus lentement possible, sans s’arrêter.",c:"Mouvements lents et continus, sans perte d’équilibre."},
  {id:"gf4",n:3,t:"Genou rentré (lolotte)",b:"Gagner de l’allonge en tournant la hanche.",d:"Sur un mouvement choisi, rentrer le genou vers l’intérieur et coller la hanche au mur pour aller chercher la prise.",c:"Mouvement réalisé 3 fois, bras tendu."}]},
 {l:"Endurance",ex:[
  {id:"ge1",n:1,t:"Traversée longue",b:"Tenir dans la durée.",d:"Traversée en bas du mur pendant 2 minutes sans poser le pied au sol.",c:"2 minutes sans toucher le sol."},
  {id:"ge2",n:2,t:"Monter puis désescalader",b:"Gérer l’effort jusqu’au bout.",d:"Monter une voie facile puis redescendre en grimpant (sans être descendu par l’assureur).",c:"Aller-retour complet sans se reposer sur la corde."},
  {id:"ge3",n:2,t:"Enchaîner 3 voies",b:"Récupérer vite.",d:"Enchaîner 3 voies faciles avec 1 minute de pause entre chaque.",c:"Les 3 voies réussies au top."},
  {id:"ge4",n:3,t:"Trouver les repos",b:"Récupérer pendant la grimpe.",d:"Sur la voie, trouver 3 positions de repos (bras tendu, bon pied) et secouer chaque bras.",c:"3 repos utilisés et voie terminée."}]},
 {l:"Force",ex:[
  {id:"gfo1",n:1,t:"Gainage au mur",b:"Garder le corps solide.",d:"Pieds sur des prises, mains sur de bonnes prises, corps décollé du mur : tenir 3 fois 20 secondes.",c:"3 fois 20 s, corps aligné."},
  {id:"gfo2",n:2,t:"Blocages",b:"Tenir bras plié pour aller chercher une prise.",d:"Sur une bonne prise, bloquer le bras plié à 90° pendant 5 s, 3 fois par bras.",c:"6 blocages tenus 5 s."},
  {id:"gfo3",n:2,t:"Grands mouvements",b:"Gagner en amplitude.",d:"Sur un pan, enchaîner 5 mouvements longs en choisissant des prises éloignées.",c:"5 mouvements réussis sans chute."},
  {id:"gfo4",n:3,t:"Suspension active",b:"Renforcer doigts et épaules.",d:"Suspendu à deux bonnes prises, épaules engagées (pas « pendu »), 3 fois 15 secondes.",c:"3 fois 15 s, épaules engagées."}]}]},
{k:"comm",ico:"🗣️",l:"Communication",
 info:"<b>Les mots du grimpeur et de l’assureur</b><ul><li><b>« Prêt ? » / « Prêt ! »</b> : vérifications faites des deux côtés.</li><li><b>« Je grimpe ! » / « Grimpe ! »</b> : le grimpeur part quand l’assureur a répondu.</li><li><b>« Sec ! »</b> : le grimpeur veut être tenu, l’assureur reprend la corde et bloque.</li><li><b>« Mou ! »</b> : le grimpeur a besoin de corde, l’assureur en donne.</li><li><b>« Avale ! »</b> : il y a trop de mou, l’assureur reprend la corde.</li><li><b>« Bloque ! » / « Je bloque »</b> : l’assureur tient la corde fermement.</li><li><b>« Descente ! » / « Je te descends »</b> : le grimpeur est prêt, l’assureur le descend.</li><li><b>« Je vais tomber ! »</b> : l’assureur se prépare à tenir la chute.</li><li><b>« Corde ! »</b> : attention, une corde tombe.</li><li><b>« Stop ! »</b> : tout s’arrête.</li></ul>",
 sec:[
 {l:"Dialogue grimpeur – assureur",ex:[
  {id:"co1",n:1,t:"Le départ à voix haute",b:"Ne jamais partir sans accord.",d:"Avant chaque montée : « Prêt ? » – « Prêt ! » – « Je grimpe ! » – « Grimpe ! ».",c:"Dialogue complet, dans l’ordre, avant chaque départ."},
  {id:"co2",n:1,t:"Sec ou mou ? (au sol)",b:"Réagir au bon mot.",d:"Un camarade annonce au hasard « Sec ! », « Mou ! » ou « Avale ! ». L’assureur réagit tout de suite avec la corde.",c:"10 bonnes réactions de suite."},
  {id:"co3",n:2,t:"« Sec ! » sur la voie",b:"Être tenu quand on le demande.",d:"À 3 hauteurs différentes, le grimpeur annonce « Sec ! » puis s’assoit dans son baudrier.",c:"Corde tendue en moins de 2 s à chaque fois."},
  {id:"co4",n:2,t:"La descente annoncée",b:"Descendre en sécurité.",d:"Au relais : « Sec ! » – « Je te tiens » – « Descente ! » – « Je te descends ». Le grimpeur ne lâche les prises qu’après la réponse.",c:"Les 4 annonces faites, dans l’ordre."},
  {id:"co5",n:2,t:"Se faire comprendre dans le bruit",b:"Communiquer clairement.",d:"Dans un gymnase bruyant, utiliser le prénom du partenaire puis un seul mot clair (« Léa, sec ! »).",c:"Aucune incompréhension pendant la séance."},
  {id:"co6",n:3,t:"Communication en tête",b:"Coordonner le mousquetonnage.",d:"En tête : « Mou ! » pour mousquetonner, « Avale ! » si trop de mou, « Sec ! » avant un passage dur, « Je vais tomber ! ».",c:"Les bonnes annonces au bon moment sur toute la voie."}]}]},
{k:"mousq",ico:"🔗",l:"Mousquetonnage en tête",
 info:"<b>Bien mousquetonner</b><ul><li><b>Le sens de la corde</b> : la corde arrive du mur et ressort vers toi. Elle entre par l’arrière du mousqueton (côté mur) et sort par l’avant. À l’envers, elle peut sortir toute seule pendant une chute.</li><li><b>Le sens de la dégaine</b> : le doigt (ouverture) du mousqueton du bas est tourné à l’opposé de la direction où tu vas grimper.</li><li><b>Pas de « Z »</b> : prends la corde juste au-dessus de ton nœud, jamais sous la dégaine précédente.</li><li><b>Technique 1, pouce-index</b> : la corde est tenue entre le pouce et l’index, le majeur stabilise le mousqueton, le pouce pousse la corde dans le doigt.</li><li><b>Technique 2, majeur</b> : le majeur tient le bas du mousqueton, le pouce et l’index poussent la corde dedans.</li><li><b>Quand mousquetonner ?</b> Sur une bonne prise, bras tendu, pieds stables, quand la dégaine est entre la taille et le visage. Avant un passage difficile si possible. Jamais en tirant beaucoup de corde au-dessus de la tête.</li><li>Annonce <b>« Mou ! »</b> à ton assureur avant de tirer la corde.</li></ul>",
 sec:[
 {l:"Au sol",ex:[
  {id:"mq1",n:1,t:"Le bon sens de la corde",b:"Ne jamais mousquetonner à l’envers.",d:"Des dégaines accrochées à hauteur d’épaules (panneau ou espalier). L’élève passe la corde 10 fois, un camarade vérifie le sens à chaque fois.",c:"10 passages sur 10 dans le bon sens."},
  {id:"mq2",n:1,t:"Les deux techniques, des deux mains",b:"Savoir mousquetonner dans toutes les positions.",d:"5 mousquetonnages avec la technique pouce-index puis 5 avec la technique du majeur, main droite puis main gauche, dégaines orientées dans les deux sens.",c:"20 mousquetonnages corrects."},
  {id:"mq3",n:2,t:"Mousquetonner vite au sol",b:"Gagner en vitesse sans erreur.",d:"Chronométrer 10 mousquetonnages d’affilée, un camarade vérifie le sens.",c:"Moins de 30 secondes sans aucune erreur."}]},
 {l:"Sur la voie",ex:[
  {id:"mq4",n:2,t:"Moulitête",b:"Mousquetonner en étant assuré en moulinette.",d:"Le grimpeur est en moulinette et traîne une deuxième corde qu’il mousquetonne dans toutes les dégaines. Un camarade au sol vérifie chaque passage : sens, pas de Z, prise choisie.",c:"Toutes les dégaines correctement mousquetonnées."},
  {id:"mq5",n:2,t:"Choisir sa prise de mousquetonnage",b:"Mousquetonner au bon moment.",d:"En moulitête, annoncer avant chaque dégaine depuis quelle prise on va mousquetonner, puis le faire.",c:"Mousquetonnage depuis la prise annoncée, bras tendu, à chaque dégaine."},
  {id:"mq6",n:3,t:"En tête avec un vérificateur",b:"Grimper en tête en toute sécurité.",d:"Voie facile en tête. Un vérificateur (élève ou enseignant) contrôle chaque mousquetonnage depuis le sol et le chronomètre.",c:"Toutes les dégaines dans le bon sens, sans Z."},
  {id:"mq7",n:3,t:"Mousquetonner vite et sans effort",b:"Économiser ses bras en tête.",d:"En tête, chaque mousquetonnage est fait en moins de 3 secondes, depuis une bonne prise, bras tendu.",c:"Toutes les dégaines en moins de 3 s, voie terminée."}]}]},
{k:"analyse",ico:"🔍",l:"Analyse de la voie",
 info:"<b>Analyser la voie depuis le sol</b> : avant de grimper, repère les prises, les <b>PME</b> (positions de moindre effort, où l’on se repose), les passages où il faudra <b>accélérer</b> ou au contraire <b>gérer</b>, la main avec laquelle prendre chaque prise et les prises d’où <b>mousquetonner</b>.",
 sec:[
 {l:"Lire la voie avant de partir",ex:[
  {id:"an1",n:1,t:"Suivre la voie du doigt",b:"Repérer toutes les prises.",d:"Depuis le sol, suivre du doigt les prises de la voie, du bas jusqu’au relais, en les montrant à un camarade.",c:"Toutes les prises de la voie repérées."},
  {id:"an2",n:1,t:"Trouver les PME",b:"Prévoir où se reposer.",d:"Montrer depuis le sol 2 endroits où l’on pourra se reposer (bon pied, bras tendu). Les tester ensuite en grimpant.",c:"Au moins 2 PME trouvées et utilisées."},
  {id:"an3",n:2,t:"Mimer le début de la voie",b:"Prévoir ses mouvements.",d:"Au sol, mimer l’enchaînement des mains et des pieds des 3 premiers mètres, puis grimper et comparer.",c:"Les mouvements réalisés correspondent au mime."},
  {id:"an4",n:2,t:"Accélérer ou gérer ?",b:"Adapter son rythme.",d:"Avant de grimper, annoncer le passage le plus dur (à passer vite) et les passages faciles (à gérer, respirer).",c:"Passage dur bien identifié et franchi."},
  {id:"an5",n:2,t:"Quelle main, quelle prise ?",b:"Éviter de se croiser les bras.",d:"Pour 5 prises de la voie, annoncer depuis le sol la main qui les prendra (droite ou gauche).",c:"4 prises sur 5 prises avec la main annoncée."},
  {id:"an6",n:3,t:"Le plan complet",b:"Préparer une voie en tête.",d:"Annoncer le plan complet : PME, passage clé, main sur chaque prise importante, prise de mousquetonnage pour chaque dégaine. Un camarade note les écarts pendant la montée.",c:"Au moins 70 % du plan respecté."}]}]}
];
function exoDef(id){for(const th of EXO_TH)for(const sc of th.sec)for(const e of sc.ex)if(e.id===id)return e;return null}
function exoPts(e){const d=exoDef(e.ex);if(!d)return 0;const p=EXO_LV[d.n]||50;return Math.round(p*(e.res==="ok"?1:e.res==="moy"?.5:.2))}
/* ---------- schémas des exercices (même style pour tous) ---------- */
const XI="#13233F",XR="#E8590C",XY="#F2BE22",XW="#EEF2F7",XG="#9AA7B8",XB="#2E67C9";
const xs={
 wall:(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${XW}" stroke="${XG}" stroke-width="1.2"/>`+[[.2,.15],[.65,.25],[.35,.4],[.8,.5],[.25,.62],[.6,.72],[.4,.88],[.85,.85]].map(([a,b])=>`<circle cx="${(x+a*w).toFixed(1)}" cy="${(y+b*h).toFixed(1)}" r="2.2" fill="${XG}"/>`).join(""),
 ground:()=>`<line x1="4" y1="113" x2="116" y2="113" stroke="${XG}" stroke-width="1.5"/>`,
 fig:(x,y,p="stand",c=XI)=>{const L=(a,b,c2,d)=>`<line x1="${a}" y1="${b}" x2="${c2}" y2="${d}"/>`;let s=`<g stroke="${c}" stroke-width="2.4" stroke-linecap="round" fill="none"><circle cx="${x}" cy="${y-33}" r="5" fill="#fff"/>`;
  if(p==="climb")s+=L(x,y-28,x,y-13)+L(x,y-25,x-7,y-37)+L(x,y-25,x+7,y-33)+L(x,y-13,x-7,y-5)+L(x-7,y-5,x-5,y+1)+L(x,y-13,x+6,y-7);
  else if(p==="hang")s+=L(x,y-28,x,y-13)+L(x,y-26,x-6,y-41)+L(x,y-26,x+6,y-41)+L(x,y-13,x-4,y)+L(x,y-13,x+4,y);
  else if(p==="block")s+=L(x,y-28,x,y-13)+L(x,y-25,x-6,y-36)+L(x,y-25,x+7,y-22)+L(x+7,y-22,x+7,y-31)+L(x,y-13,x-6,y-4)+L(x,y-13,x+5,y-2);
  else if(p==="belay")s+=L(x,y-28,x,y-13)+L(x,y-25,x+7,y-31)+L(x,y-25,x+6,y-15)+L(x,y-13,x-5,y)+L(x,y-13,x+6,y);
  else if(p==="side")s+=L(x,y-28,x,y-13)+L(x,y-25,x-9,y-30)+L(x,y-25,x+9,y-30)+L(x,y-13,x-7,y-2)+L(x,y-13,x+7,y-2);
  else if(p==="look")s+=L(x,y-28,x,y-13)+L(x,y-25,x+8,y-34)+L(x,y-25,x-5,y-17)+L(x,y-13,x-5,y)+L(x,y-13,x+5,y);
  else s+=L(x,y-28,x,y-13)+L(x,y-25,x-6,y-17)+L(x,y-25,x+6,y-17)+L(x,y-13,x-5,y)+L(x,y-13,x+5,y);
  return s+"</g>"},
 rope:(d,c=XR,dash="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" ${dash?`stroke-dasharray="${dash}"`:""}/>`,
 arrow:(x1,y1,x2,y2,c=XY)=>{const a=Math.atan2(y2-y1,x2-x1),h=6;const p1=[x2-h*Math.cos(a-.5),y2-h*Math.sin(a-.5)],p2=[x2-h*Math.cos(a+.5),y2-h*Math.sin(a+.5)];return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3" stroke-linecap="round"/><polygon points="${x2},${y2} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${c}"/>`},
 badge:(t,x=16,y=16)=>`<circle cx="${x}" cy="${y}" r="12" fill="${XY}" stroke="${XI}" stroke-width="1.2"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${t.length>3?7.5:t.length>2?9:11}" font-weight="800" fill="${XI}">${t}</text>`,
 bubble:(x,y,t,w)=>{w=w||t.length*5.6+10;return `<rect x="${x}" y="${y}" width="${w}" height="15" rx="7" fill="#fff" stroke="${XI}" stroke-width="1.2"/><text x="${x+w/2}" y="${y+10.5}" text-anchor="middle" font-size="8.5" font-weight="800" fill="${XI}">${t}</text>`},
 draw:(x,y)=>`<g stroke="${XI}" stroke-width="1.3" fill="none"><circle cx="${x}" cy="${y}" r="1.6" fill="${XI}"/><ellipse cx="${x}" cy="${y+4}" rx="2.2" ry="3.5"/><line x1="${x}" y1="${y+7}" x2="${x}" y2="${y+11}"/><ellipse cx="${x}" cy="${y+14}" rx="2.4" ry="3.8"/></g>`,
 anchor:(x,y)=>`<circle cx="${x}" cy="${y}" r="3.5" fill="none" stroke="${XI}" stroke-width="1.6"/>`,
 star:(x,y,c=XY)=>`<polygon points="${[0,1,2,3,4,5,6,7,8,9].map(i=>{const r=i%2?2.6:6,a=Math.PI/5*i-Math.PI/2;return (x+r*Math.cos(a)).toFixed(1)+","+(y+r*Math.sin(a)).toFixed(1)}).join(" ")}" fill="${c}" stroke="${XI}" stroke-width=".8"/>`,
 eye:(x,y)=>`<path d="M${x-7},${y} Q${x},${y-6} ${x+7},${y} Q${x},${y+6} ${x-7},${y}Z" fill="#fff" stroke="${XI}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="2.2" fill="${XI}"/>`
};
function scTop(o={}){const cy=o.cy||52;let s=xs.wall(44,8,70,105)+xs.ground()+xs.anchor(80,13);
  s+=xs.rope(`M80,${cy-20} L80,13 Q40,30 30,86`);
  s+=xs.fig(80,cy,"climb")+xs.fig(26,113,"belay");
  if(o.contre)s+=xs.fig(10,113,"belay","#56657F")+xs.rope("M14,95 L30,95");
  if(o.fall)s+=xs.arrow(95,cy-30,95,cy+2,"#C92A2A")+xs.bubble(88,cy-48,"!",14);
  if(o.desc)s+=xs.arrow(98,40,98,80);
  return s}
function scLead(o={}){let s=xs.wall(44,8,70,105)+xs.ground();const D=[[78,92],[72,72],[80,52],[74,32]];D.forEach(([x,y])=>s+=xs.draw(x,y));
  const cy=o.cy||44;s+=xs.rope(`M30,86 Q40,100 ${D[0][0]},${D[0][1]+14} L${D[1][0]},${D[1][1]+14} L${D[2][0]},${D[2][1]+14} L80,${cy-16}`);
  if(o.moul)s+=xs.anchor(80,12)+xs.rope(`M80,12 L80,${cy-20}`,XB,"3 2");
  s+=xs.fig(80,cy,"climb")+xs.fig(26,113,"belay");
  if(o.slack)s+=xs.rope("M30,86 Q22,104 38,104",XR)+`<ellipse cx="32" cy="101" rx="9" ry="6" fill="none" stroke="${XY}" stroke-width="2" stroke-dasharray="3 2"/>`;
  if(o.place)s+=`<ellipse cx="30" cy="112" rx="13" ry="4" fill="none" stroke="${XY}" stroke-width="2.4"/>`+xs.arrow(14,104,36,104);
  if(o.fall)s+=`<path d="M92,30 Q104,46 92,62" fill="none" stroke="#C92A2A" stroke-width="2.4" stroke-dasharray="4 2"/>`;
  if(o.eye)s+=xs.eye(12,70)+`<line x1="19" y1="68" x2="66" y2="54" stroke="${XY}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
  return s}
function scClimb(o={}){let s=xs.wall(30,6,84,107)+xs.ground();
  s+=`<path d="M70,108 C60,90 82,78 68,62 C56,48 80,36 70,16" fill="none" stroke="${XY}" stroke-width="2.6" stroke-dasharray="4 3"/>`;
  s+=xs.fig(o.x||66,o.y||74,o.pose||"climb");
  if(o.down)s+=xs.arrow(100,30,100,70)+xs.arrow(108,70,108,30);
  if(o.rests)s+=xs.star(58,96)+xs.star(84,62)+xs.star(62,30);
  if(o.three)s+=`<circle cx="59" cy="37" r="4" fill="none" stroke="${XY}" stroke-width="2"/><circle cx="59" cy="69" r="4" fill="none" stroke="${XY}" stroke-width="2"/><circle cx="72" cy="67" r="4" fill="none" stroke="${XY}" stroke-width="2"/>`;
  return s}
function scTrav(o={}){let s=xs.wall(6,30,108,83)+xs.ground()+xs.fig(56,100,o.pose||"side")+xs.arrow(28,46,90,46);
  if(o.foot)s+=`<circle cx="49" cy="99" r="5" fill="none" stroke="${XY}" stroke-width="2.2"/><circle cx="63" cy="99" r="5" fill="none" stroke="${XY}" stroke-width="2.2"/>`;
  return s}
function scHand(o={}){let s=xs.wall(6,6,108,107);
  const hold={crimp:`<rect x="34" y="62" width="52" height="10" rx="3" fill="${XG}" stroke="${XI}" stroke-width="1.2"/>`,sloper:`<path d="M30,74 Q60,48 90,74 Z" fill="${XG}" stroke="${XI}" stroke-width="1.2"/>`,pinch:`<rect x="52" y="48" width="16" height="34" rx="6" fill="${XG}" stroke="${XI}" stroke-width="1.2"/>`};
  s+=hold[o.hold||"crimp"];
  s+=`<g fill="#fff" stroke="${XI}" stroke-width="1.6"><rect x="40" y="70" width="40" height="30" rx="9"/>${[44,53,62,71].map((x,i)=>`<rect x="${x}" y="${56+(i%3?0:3)}" width="7" height="${18-(i%3?0:3)}" rx="3.5"/>`).join("")}<rect x="78" y="76" width="16" height="7" rx="3.5" transform="rotate(-30 80 80)"/><rect x="48" y="98" width="24" height="14"/></g>`;
  if(o.two)s+=`<g fill="#fff" stroke="${XI}" stroke-width="1.6" opacity=".55"><rect x="74" y="34" width="30" height="22" rx="8"/></g>`+xs.arrow(92,30,70,56);
  if(o.light)s+=`<path d="M22,40 q6,-8 12,0 q6,8 12,0" fill="none" stroke="${XY}" stroke-width="2.4"/>`;
  return s}
function scFoot(o={}){let s=xs.wall(6,6,108,107)+`<path d="M58,82 Q70,70 84,82 Z" fill="${XG}" stroke="${XI}" stroke-width="1.2"/>`;
  s+=`<path d="M${o.ext?"86":"34"},${o.ext?"62":"64"} q14,-6 24,6 q4,6 -2,10 l-22,0 q-6,-4 0,-16 z" fill="${XI}" transform="${o.ext?"scale(-1,1) translate(-150,0)":""}"/>`;
  if(o.look)s+=xs.eye(30,24)+`<line x1="34" y1="28" x2="66" y2="76" stroke="${XY}" stroke-width="1.8" stroke-dasharray="3 2"/>`;
  if(o.quiet)s+=`<text x="94" y="36" font-size="16" font-weight="900" fill="${XI}">🤫</text>`;
  if(o.up)s+=xs.arrow(100,100,100,60);
  return s}
function scTalk(a,b){let s=xs.wall(52,8,62,105)+xs.ground()+xs.anchor(82,13)+xs.rope("M82,25 L82,13 Q40,30 30,86");
  s+=xs.fig(82,62,"climb")+xs.fig(26,113,"belay")+xs.bubble(54,66,a)+(b?xs.bubble(4,58,b):"");return s}
function scBelay(o={}){let s=xs.ground()+xs.rope("M40,6 L40,82")+xs.rope("M44,82 Q60,98 50,112")+xs.fig(34,113,"belay")+`<rect x="37" y="79" width="7" height="8" rx="2" fill="${XI}"/>`;
  if(o.num)s+=["1","2","3","4","5"].map((t,i)=>`<circle cx="${70+(i%2)*22}" cy="${24+i*18}" r="8" fill="${XY}" stroke="${XI}" stroke-width="1.1"/><text x="${70+(i%2)*22}" y="${28+i*18}" text-anchor="middle" font-size="10" font-weight="800" fill="${XI}">${t}</text>`).join("");
  if(o.slack)s+=xs.arrow(60,70,60,30)+xs.bubble(66,40,"Mou !");
  if(o.check)s=xs.ground()+xs.fig(36,113,"stand")+xs.fig(84,113,"stand")+`<path d="M56,74 c-8,-8 8,-14 8,-4 c0,10 -16,4 -8,-6 c8,-10 16,4 8,6" fill="none" stroke="${XR}" stroke-width="2"/>`+xs.bubble(14,24,"Prêt ?")+xs.bubble(64,24,"Prêt !");
  return s}
function scClip(o={}){let s=`<rect x="6" y="6" width="44" height="107" rx="3" fill="${XW}" stroke="${XG}" stroke-width="1.2"/><circle cx="46" cy="24" r="3" fill="${XI}"/>`;
  s+=`<g stroke="${XI}" stroke-width="2.4" fill="none"><ellipse cx="54" cy="36" rx="7" ry="11"/><path d="M54,47 L54,62"/><ellipse cx="56" cy="76" rx="9" ry="14"/></g><line x1="63" y1="68" x2="61" y2="82" stroke="${XY}" stroke-width="3"/>`;
  s+=xs.rope("M50,112 Q46,90 52,80 Q60,72 74,78 L110,96");
  s+=xs.arrow(30,98,48,84)+xs.arrow(78,82,104,94);
  if(o.hand)s+=`<g fill="#fff" stroke="${XI}" stroke-width="1.4"><rect x="76" y="58" width="20" height="14" rx="5"/><rect x="70" y="62" width="10" height="5" rx="2.5"/></g>`;
  return s}
function scRead(o={}){let s=xs.wall(44,6,70,107)+xs.ground()+`<path d="M78,108 C70,90 92,80 80,62 C70,48 90,36 82,14" fill="none" stroke="${XY}" stroke-width="2.6" stroke-dasharray="4 3"/>`;
  s+=xs.fig(22,113,"look")+xs.eye(22,66)+`<line x1="28" y1="64" x2="78" y2="44" stroke="${XI}" stroke-width="1" stroke-dasharray="2 2"/>`;
  if(o.pme)s+=xs.star(74,92)+xs.star(88,52);
  if(o.crux)s+=`<polygon points="88,66 80,78 86,78 82,90 94,74 88,74 92,66" fill="#C92A2A"/>`;
  if(o.hands)s+=xs.bubble(92,24,"D",14)+xs.bubble(64,40,"G",14);
  if(o.draws)s+=xs.draw(90,30)+xs.draw(70,60)+xs.draw(88,86);
  if(o.mime)s=xs.wall(44,6,70,107)+xs.ground()+xs.fig(22,113,"side")+`<path d="M78,108 C70,90 92,80 80,62" fill="none" stroke="${XY}" stroke-width="2.6" stroke-dasharray="4 3"/>`+xs.arrow(10,70,10,40);
  return s}
const EXO_SC={
 am1:()=>scBelay({num:1}),am2:()=>scBelay({check:1}),am3:()=>scTop({contre:1}),am4:()=>scTop({fall:1}),am5:()=>scTop({desc:1,cy:80}),am6:()=>scTop()+xs.badge("✓"),
 at1:()=>scBelay({slack:1}),at2:()=>scLead({place:1}),at3:()=>scLead({moul:1}),at4:()=>scLead({slack:1}),at5:()=>scLead({fall:1}),
 gm1:()=>scTrav({pose:"side"}),gm2:()=>scHand({hold:"pinch"}),gm3:()=>scHand({hold:"crimp",light:1}),gm4:()=>scHand({hold:"crimp",two:1}),
 gp1:()=>scFoot({quiet:1}),gp2:()=>scFoot({look:1}),gp3:()=>scTrav({foot:1}),gp4:()=>scFoot({up:1}),
 gf1:()=>scClimb(),gf2:()=>scClimb({three:1}),gf3:()=>scClimb()+xs.badge("🐢"),gf4:()=>scClimb({pose:"side"}),
 ge1:()=>scTrav()+xs.badge("2'"),ge2:()=>scClimb({down:1}),ge3:()=>scClimb()+xs.badge("×3"),ge4:()=>scClimb({rests:1,pose:"hang"}),
 gfo1:()=>scClimb({pose:"side"})+xs.badge("20s"),gfo2:()=>scClimb({pose:"block"})+xs.badge("5s"),gfo3:()=>scClimb({pose:"hang",y:80})+xs.arrow(80,60,96,30),gfo4:()=>scClimb({pose:"hang",y:60})+xs.badge("15s"),
 co1:()=>scBelay({check:1}),co2:()=>scTalk("Sec !","Mou !"),co3:()=>scTalk("Sec !"),co4:()=>scTalk("Descente !","Je te descends"),co5:()=>scTalk("Léa, sec !"),co6:()=>scLead()+xs.bubble(84,10,"Mou !"),
 mq1:()=>scClip(),mq2:()=>scClip({hand:1}),mq3:()=>scClip({hand:1})+xs.badge("⏱",98,16),mq4:()=>scLead({moul:1,eye:1}),mq5:()=>scLead({cy:56})+xs.star(66,74),mq6:()=>scLead({eye:1}),mq7:()=>scLead()+xs.badge("3s"),
 an1:()=>scRead(),an2:()=>scRead({pme:1}),an3:()=>scRead({mime:1}),an4:()=>scRead({crux:1}),an5:()=>scRead({hands:1}),an6:()=>scRead({pme:1,crux:1,draws:1})
};
function exoSvg(id){const f=EXO_SC[id];if(!f)return "";return `<svg class="exo-sv" viewBox="0 0 120 120" aria-hidden="true">${f()}</svg>`}

function drawExo(){const st=stById(UI.exoSt);const s=curSess();if(!st||!s){closeModal();return}
  const th=EXO_TH.find(t=>t.k===UI.exoTh)||EXO_TH[0];const mine={};(s.exos||[]).forEach(e=>{if(e.st===st.id)mine[e.ex]=e.res});
  const tot=(s.exos||[]).filter(e=>e.st===st.id).reduce((a,e)=>a+exoPts(e),0);const nb=Object.keys(mine).length;
  const RES=[["ok","✅ Réussi"],["moy","🟡 Moyen"],["ko","❌ Pas réussi"]];
  $("#modal").innerHTML=`<div class="exo-ov" role="dialog" aria-modal="true"><div class="exo-h"><span class="exo-e">🎯</span><div><b>Exercices · ${esc(stName(st))}</b><span>${nb} exercice${nb>1?"s":""} noté${nb>1?"s":""} aujourd’hui · <b>${tot} pts</b> (réussi = points d’une voie au top, moyen = moitié)</span></div><span class="spacer"></span><button class="btn primary" data-act="exoClose">Fermer</button></div>
   <nav class="exo-tabs">${EXO_TH.map(t=>{const n=t.sec.reduce((a,sc)=>a+sc.ex.filter(e=>mine[e.id]).length,0);return `<button class="${t.k===th.k?"on":""}" data-act="exoTh" data-v="${t.k}">${t.ico} ${t.l}${n?` <i>${n}</i>`:""}</button>`}).join("")}</nav>
   <div class="exo-body">${th.info?`<div class="exo-info">${th.info}</div>`:""}${th.sec.map(sc=>`<h3 class="exo-s">${sc.l}</h3><div class="exo-grid">${sc.ex.map(e=>{const r=mine[e.id];return `<div class="exo-c ${r?"r-"+r:""}"><div class="exo-ct"><b>${e.t}</b><span class="exo-n">${"★".repeat(e.n)}<small> ${EXO_LV[e.n]} pts</small></span></div><div class="exo-cb">${exoSvg(e.id)}<div class="exo-tx"><p><i>Objectif :</i> ${e.b}</p><p><i>Comment :</i> ${e.d}</p><p><i>Réussi si :</i> ${e.c}</p></div></div><div class="exo-r">${RES.map(([k,l])=>`<button class="${r===k?"on "+k:""}" data-act="exoRes" data-id="${e.id}" data-v="${k}">${l}</button>`).join("")}</div></div>`}).join("")}</div>`).join("")}</div></div>`}

SR.addEventListener("click",e=>{const z=e.target.closest&&e.target.closest(".exzoom");if(z){z.remove();return}const card=e.target.closest&&e.target.closest(".exo-c");if(!card||e.target.closest("button"))return;const b=card.querySelector("[data-id]");if(!b)return;const d=exoDef(b.dataset.id);if(!d)return;
  const ov=document.createElement("div");ov.className="exzoom";ov.innerHTML=`<div class="exz-b"><div class="exz-h"><b>${d.t}</b><span>${"★".repeat(d.n)} · ${EXO_LV[d.n]} pts</span></div><div class="exz-c">${exoSvg(d.id)}<div><p><i>Objectif :</i> ${d.b}</p><p><i>Comment :</i> ${d.d}</p><p><i>Réussi si :</i> ${d.c}</p></div></div><small>Touche n’importe où pour fermer</small></div>`;SR.querySelector(".esc-body").appendChild(ov)});
function tabProf(){const c=cls();const s=curSess();
  if(!UI.noteOK)return `<div class="profpage"><div class="pp-lock"><h2>🔒 Espace enseignant</h2><p>Entre le code enseignant pour accéder aux réglages de l’escalade.</p><button class="btn primary" data-act="escLock">🔓 Déverrouiller</button></div></div>`;
  return `<div class="profpage"><h2 class="pp-h">⚙️ Espace enseignant</h2><div class="pp-grid">
   <button class="pp-card" data-act="walls"><span class="pp-i">🧗</span><b>Murs (SAE) et topos</b><span>Créer un mur schématique ou à partir d’une photo, modifier les voies, cotations et hauteurs</span></button>
   <button class="pp-card" data-act="pmcfg"><span class="pp-i">➕➖</span><b>Boutons ＋/−</b><span>Nombres proposés au clic, valeur d’un point au classement et liste des raisons</span></button>
   <button class="pp-card" data-act="cfgSettings"><span class="pp-i">⚙️</span><b>Réglages escalade</b><span>Note, permis d’assurer, médailles, bonus en tête, défi de la classe</span></button>
   <button class="pp-card" data-act="tab" data-tab="note"><span class="pp-i">📝</span><b>Note</b><span>Notes des élèves</span></button>
   <button class="pp-card" data-act="tab" data-tab="classe"><span class="pp-i">👥</span><b>Classe</b><span>Gestion de la classe</span></button></div>
   <h3 class="pp-s">Séance</h3><div class="pp-row">${s?`<span>Séance ${curIdx()+1} · ${fmtDate(s.date)} · <b>${s.closed?"Clôturée":"En cours"}</b></span>`:`<span>Aucune séance</span>`}<span class="spacer"></span>${s?(!s.closed?`<button class="btn" data-act="closeSess">Clôturer la séance</button>`:`<button class="btn" data-act="reopenSess">Rouvrir la séance</button>`):""}<button class="btn primary" data-act="newSess">＋ Nouvelle séance</button></div>
   <div class="pp-row"><span class="spacer"></span><button class="btn" data-act="escLock">🔒 Verrouiller l’espace enseignant</button></div></div>`}
function rowsPos(){const m={};SR.querySelectorAll(".mrow[data-id],.k-name[data-id]").forEach(r=>{m[r.dataset.id]=r.getBoundingClientRect().top});return m}
function animRows(first,id,up){SR.querySelectorAll(".mrow[data-id],.k-name[data-id]").forEach(r=>{const f=first[r.dataset.id];if(f===undefined)return;const dy=f-r.getBoundingClientRect().top;if(Math.abs(dy)>1)r.animate([{transform:`translateY(${dy}px)`},{transform:"translateY(0)"}],{duration:1800,delay:500,easing:"cubic-bezier(.65,0,.35,1)",fill:"backwards"})});SR.querySelectorAll(`.mrow[data-id="${id}"],.k-name[data-id="${id}"],tr[data-row="${id}"]`).forEach(t=>{t.classList.remove("fx-up","fx-down");void t.offsetWidth;t.classList.add(up?"fx-up":"fx-down");if(t.tagName!=="TR")setTimeout(()=>t.scrollIntoView({block:"nearest",behavior:"smooth"}),2350);setTimeout(()=>t.classList.remove("fx-up","fx-down"),3400)})}
function escHeader(){
  const c=cls();const ss=sessList(c.id);const s=curSess();const idx=curIdx();const unl=UI.noteOK;
  const tabs=[["mur","Mur"],["classement","Classement"],["eleves","Élèves"],["permis","Permis d’assurer"],["note","Note"],["classe","Classe"],["prof","⚙️ Espace enseignant"],["inviter","👥 Inviter une classe"]];
  return `<header class="etop"><div class="etop-in">
   <div class="ebrand"><h1>Escalade</h1><span class="eclass">${window.EPS&&c.atpId&&EPS.emo(c.atpId)?EPS.emo(c.atpId)+" ":""}${esc(c.name)}</span></div><div class="spacer"></div>
   <div class="eseance"><span>Séance</span><b class="ecirc">${ss.length?idx+1:"–"}</b>
     ${s?`<span class="pill ${!s.closed?"open":""}">${!s.closed?"En cours":"Clôturée"}</span>`:""}
     ${s&&!s.closed?`<button class="ebtn eclose" data-act="closeSessQ">🏁 Clôturer la séance</button>`:(unl&&s?`<button class="ebtn" data-act="reopenSess">Rouvrir</button>`:"")}
     ${unl?`<button class="ebtn" data-act="newSess">＋ Séance</button>`:""}</div>
   <button class="eico ehome" data-act="home" title="Retour à l’accueil" aria-label="Accueil"><span>🏠</span> Accueil</button>
   ${unl?`<button class="eico" data-act="escTools" title="Murs et réglages" aria-label="Murs et réglages">⚙️</button>`:""}
   <button class="elock ${unl?"on":""}" data-act="escLock">${unl?"🔓 Enseignant":"🔒 Enseignant"}</button>${window.EPS_LOOKBAR?EPS_LOOKBAR():""}
   <span id="sync" class="sync"></span>
  </div><nav class="etabs" role="tablist">${tabs.map(t=>`<button role="tab" aria-selected="${UI.tab===t[0]}" class="${UI.tab===t[0]?"on":""}" data-act="tab" data-tab="${t[0]}">${(t[0]==="note"||t[0]==="classe"||t[0]==="prof")&&!unl?"🔒 ":""}${t[1]}</button>`).join("")}${UI.tab==="mur"?`<button class="efs" data-act="escFull" ${unl?'style="margin-right:440px"':""}>${document.fullscreenElement?"✕ Quitter le plein écran":"⛶ Plein écran"}</button>`:""}</nav></header>`;
}
function remapStudent(c,o,n){(c.students||[]).forEach(st=>{if(st.id===o)st.id=n});["evals","confirm","checks"].forEach(k=>{if(c[k]&&c[k][o]!==undefined){c[k][n]=c[k][o];delete c[k][o]}});
  sessList(c.id).forEach(s=>{s.climbs.forEach(k=>{if(k.st===o)k.st=n;if(k.ass===o)k.ass=n});s.remarks.forEach(r=>{if(r.st===o)r.st=n});s.present=(s.present||[]).map(x=>x===o?n:x);markSess(s.id)})}
let ESC_HOLD=false;
function migrateLegacy(){
  if(!window.EPS||!EPS.ready()||ESC_HOLD)return;const ids=new Set(EPS.list().map(c=>c.id));
  Object.values(S.classes).forEach(c=>{if(c.atpId&&ids.has(c.atpId))return;
    const a=EPS.list().find(x=>x.name.toLowerCase()===String(c.name||"").toLowerCase());
    if(!a&&c.atpId)return;const aid=a?a.id:EPS.create(c.name||"Classe escalade");const d=EPS.get(aid)||{players:[]};d.players=d.players||[];
    (c.students||[]).forEach(st=>{const p=d.players.find(pl=>(pl.nom||"").toLowerCase()===(st.nom||"").toLowerCase()&&(pl.prenom||"").toLowerCase()===(st.prenom||"").toLowerCase());
      if(p){if(p.id!==st.id)remapStudent(c,st.id,p.id)}else d.players.push({id:st.id,nom:st.nom||"",prenom:st.prenom||"",sexe:st.sexe||"",naissance:st.naissance||"",classe:c.name||"",init:60-d.players.length,active:true})});
    EPS.put(aid,d);c.atpId=aid;markClass(c.id)});
}
function linkClass(atpId){
  migrateLegacy();let c=Object.values(S.classes).find(x=>x.atpId===atpId);const nm=EPS.name(atpId);
  if(!c){c={id:"e"+uid(),atpId,name:nm,cycle:"",created:Date.now(),students:[],evals:{}};S.classes[c.id]=c}
  let ch=false;if(c.name!==nm){c.name=nm;ch=true}
  const d=EPS.get(atpId)||{players:[]};const ids=new Set();
  (d.players||[]).forEach(p=>{if(p.guest&&p.active===false)return;ids.add(p.id);let st=c.students.find(x=>x.id===p.id);const sx=p.sexe==="F"||p.sexe==="G"?p.sexe:"";
    if(!st){c.students.push({id:p.id,nom:p.nom||"",prenom:p.prenom||"",sexe:sx,naissance:p.naissance||""});ch=true;return}
    [["nom",p.nom||""],["prenom",p.prenom||""],["sexe",sx],["naissance",p.naissance||""]].forEach(([k,v])=>{if(st[k]!==v){st[k]=v;ch=true}});if(st.hidden){delete st.hidden;ch=true}});
  c.students.forEach(st=>{if(!ids.has(st.id)&&!st.hidden){st.hidden=true;ch=true}});
  if(ch)markClass(c.id);return c.id;
}
function ESC_exit(){const c=cls();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});UI.view="class";HOST.hidden=true;document.documentElement.classList.remove("esc-on");if(window.EPS)EPS.home(c&&c.atpId,"escalade")}
<!--@include js/escalade-objectifs.js-->
window.ESC={
  info(atpId){migrateLegacy();const c=Object.values(S.classes).find(x=>x.atpId===atpId);if(!c)return {n:0,wall:wallById(null).name};
    const ss=sessList(c.id);const l=ss[ss.length-1];return {n:ss.length,date:l&&l.date,today:!!l&&l.date===todayISO(),open:!!l&&!l.closed,climbs:l?l.climbs.length:0,wall:wallById(c.wallId).name,list:ss.map((x,i)=>({id:x.id,n:i+1,date:x.date,climbs:x.climbs.length,closed:!!x.closed}))}},
  start(atpId,mode,kiosk,sid){const cid=linkClass(atpId);UI.classId=cid;UI.st=null;UI.tab="mur";const ss=sessList(cid);
    if(mode==="archive"&&ss.some(x=>x.id===sid)){UI.sessionId=sid}
    else if(mode==="new"||!ss.length){ss.forEach(x=>{if(!x.closed){x.closed=true;markSess(x.id)}});const c=cls();const s={id:uid(),classId:cid,date:todayISO(),created:Date.now(),closed:false,present:students(c).map(x=>x.id),climbs:[],remarks:[]};S.sessions[s.id]=s;markSess(s.id);UI.sessionId=s.id}
    else{const l=ss[ss.length-1];if(l.closed){l.closed=false;markSess(l.id)}UI.sessionId=l.id}
    UI.view="class";HOST.hidden=false;HOST.scrollTop=0;document.documentElement.classList.add("esc-on");render();
    if(mode!=="archive"&&window.EPS&&EPS.guide)EPS.guide("escalade",UI.sessionId,"Séance d’escalade : comment ça marche",["Choisis ton nom dans la liste.","Touche sur le mur la voie que tu as grimpée, ou la dernière prise atteinte.","Indique ta réussite : tes points et ton classement évoluent 🏆. Le bouton 🎯 Exo donne des exercices qui rapportent aussi des points."]);
    if(kiosk)enterKiosk();else toast(EPS.name(atpId)+" : séance d’escalade "+(curIdx()+1)+(mode==="archive"?" (archive)":""));},
  importWall,
  undo:{key:()=>UI.view==="editor"?null:UI.classId,get:id=>({fp:JSON.stringify([S.config,S.walls&&Object.values(S.walls).map(w=>[w.id,w.routes])]),d:S.classes[id]&&{c:S.classes[id],s:Object.fromEntries(Object.entries(S.sessions).filter(([,s])=>s.classId===id))}}),
    set(id,d){Object.entries(S.sessions).forEach(([k,s])=>{if(s.classId===id&&!d.s[k]){delete S.sessions[k];markSess(k)}});Object.entries(d.s).forEach(([k,s])=>{S.sessions[k]=s;markSess(k)});S.classes[id]=d.c;markClass(id);if(!S.sessions[UI.sessionId]){const L=sessList(id);UI.sessionId=L.length?L[L.length-1].id:null}closeModal();render()}},
 exportData(){return JSON.parse(JSON.stringify(S))},
  importData(o,opt){opt=opt===true?{quiet:true}:(opt||{});if(!o||!o.classes||!o.sessions)return;if(!opt.quiet&&!confirm("Restaurer aussi les données d’escalade de cette sauvegarde (voies, séances, murs) ?"))return;
    o=JSON.parse(JSON.stringify(o));const prev=S;
    const old=[...Object.keys(S.classes).map(k=>"c_"+k),...Object.keys(S.sessions).map(k=>"s_"+k),...Object.keys(S.walls||{}).map(k=>"w_"+k)];
    Object.values(o.classes).forEach(c=>{c.students=c.students||[];c.evals=c.evals||{};if(opt.map&&opt.map[c.atpId])c.atpId=opt.map[c.atpId]});
    Object.values(o.sessions).forEach(s=>{s.climbs=s.climbs||[];s.present=s.present||[];s.remarks=s.remarks||[];s.date=s.date||""});
    S={config:mergeConfig(o.config),classes:o.classes,sessions:o.sessions,walls:o.walls||{}};
    migrateNote();if(Object.keys(S.sessions).length)migrateWall();else S.config.wallV=2;
    if(opt.merge){const at=new Set(Object.values(S.classes).map(c=>c.atpId).filter(Boolean));const out=new Set(Object.values(prev.classes).filter(c=>S.classes[c.id]||at.has(c.atpId)).map(c=>c.id));
      Object.values(prev.classes).forEach(c=>{if(!out.has(c.id))S.classes[c.id]=c});Object.values(prev.sessions).forEach(s=>{if(!out.has(String(s.classId).replace(/^zz:/,""))&&!S.sessions[s.id])S.sessions[s.id]=s});S.walls={...(prev.walls||{}),...S.walls}}
    old.forEach(mark);mark("config");Object.keys(S.classes).forEach(markClass);Object.keys(S.sessions).forEach(markSess);Object.keys(S.walls).forEach(k=>mark("w_"+k));
    migrateLegacy();refreshHome()},
  onClassDeleted(atpId){Object.values(S.classes).filter(c=>c.atpId===atpId).forEach(c=>{sessList(c.id).forEach(s=>{delete S.sessions[s.id];markSess(s.id)});delete S.classes[c.id];markClass(c.id)})},
  isOpen(){return !HOST.hidden},
  hold(v){ESC_HOLD=!!v},
  sess(atpId){const c=Object.values(S.classes).find(x=>x.atpId===atpId);if(!c)return [];let k=0;
    return Object.values(S.sessions).filter(s=>s.classId===c.id||s.classId==="zz:"+c.id).sort((a,b)=>a.date.localeCompare(b.date)||(a.created||0)-(b.created||0)).map(s=>{const z=s.classId!==c.id;const n=(s.climbs||[]).length;return {id:s.id,n:z?0:++k,date:s.date,stat:n+" voie"+(n>1?"s":""),closed:!!s.closed,sleep:z}})},
  sop(atpId,sid,op){const c=Object.values(S.classes).find(x=>x.atpId===atpId);const s=S.sessions[sid];if(!c||!s)return;
    if(op==="del"){delete S.sessions[sid];if(UI.sessionId===sid)UI.sessionId=null}
    else if(op==="sleep"){s.classId="zz:"+c.id;s.closed=true;if(UI.sessionId===sid)UI.sessionId=null}
    else if(op==="wake"){s.classId=c.id}
    else if(op==="reopen"){s.closed=false}
    else{const ss=sessList(c.id);const i=ss.indexOf(s);const o=ss[op==="up"?i-1:i+1];if(i<0||!o)return;[s.date,o.date]=[o.date,s.date];[s.created,o.created]=[o.created,s.created];markSess(o.id)}
    markSess(sid)},
  adChanged(pid){if(UI.st===pid){UI.st=null;closeModal();render()}},
  delSession(atpId,sid){const s=S.sessions[sid];if(!s)return;const c=S.classes[s.classId];if(!c||c.atpId!==atpId)return;delete S.sessions[sid];markSess(sid);if(UI.sessionId===sid)UI.sessionId=null}
};
loadLocal();migrateNote();if(Object.keys(S.sessions).length)migrateWall();else S.config.wallV=2;render();initCloud();
refreshHome();

})();
