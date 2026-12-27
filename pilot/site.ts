// Stage 4A | Positions in screenshot pixels, never metres. Two reference frames.
// air: 1787 x 631. map: 1825 x 723. Third field = estimated outline, if legible.
export type Pt = [number,number];
export type Pin = [number,number,string?];
export type Place = { id:string; name:string; info:string; place:string; air:Pin; map:Pin };
export const places:Place[] = [
 {
  "id": "D",
  "name": "Block D",
  "info": "Mapped",
  "place": "Left cluster, directly above B. The long inner opening is a strong alignment landmark.",
  "air": [
   354,
   98,
   "M303 118L318 118L318 79L408 76L425 90L427 282L404 294L309 294L292 274L292 226L301 226Z M344 127L390 125L390 259L348 259Z"
  ],
  "map": [
   352,
   152,
   "M313 153H339V126H414V134H443L449 344H394V350H329V331H306V277H329V254H307V223H327V205H313Z M363 178L405 176L409 316H368Z"
  ]
 },
 {
  "id": "B",
  "name": "Block B",
  "info": "Mapped",
  "place": "Between D and C, on the right side of the canteen area. The aerial suggests a recess or open court to the right.",
  "air": [
   316,
   338,
   "M305 322L415 319L419 413L308 414Z M370 348H399V384H370Z"
  ],
  "map": [
   336,
   399,
   "M316 385L430 377L432 476L319 479Z M397 408H424V449H397Z"
  ]
 },
 {
  "id": "C",
  "name": "Block C",
  "info": "Mapped",
  "place": "Long low-in-frame roof set below B. Its left edge extends well past B toward the roadside.",
  "air": [
   234,
   497,
   "M207 473L300 469L300 444L401 437L409 532L205 539Z"
  ],
  "map": [
   245,
   567,
   "M219 537H270V529H319V503L422 501L421 600L220 606Z M355 546H391V560H355Z"
  ]
 },
 {
  "id": "E",
  "name": "Block E",
  "info": "Mapped",
  "place": "Immediately right of D along the upper edge, left of F, above the coloured court.",
  "air": [
   469,
   96,
   "M450 85L524 78L529 111L510 113L512 148L452 151Z"
  ],
  "map": [
   489,
   141,
   "M469 125H545V136H551V158H531V196H470V176H478V147H469Z"
  ]
 },
 {
  "id": "F",
  "name": "Block F",
  "info": "Mapped",
  "place": "Beside E and above the right side of the court. A pale connector or extension is visible to its right.",
  "air": [
   586,
   94,
   "M531 79L605 75L611 148L545 148L545 133L532 133Z"
  ],
  "map": [
   614,
   137,
   "M561 121H639V194H599V181H575V157H561Z"
  ]
 },
 {
  "id": "G1",
  "name": "G · upper label",
  "info": "Check ID",
  "place": "Stepped group between F and the upper I label, above the central green. Both uploaded views also label a round structure G.",
  "air": [
   726,
   84,
   "M686 67L793 66L793 103L780 103L780 169L670 169L670 132L745 132L745 100L686 100Z"
  ],
  "map": [
   760,
   132,
   "M718 116H828V142H815V214H702V182H783V144H718Z"
  ]
 },
 {
  "id": "I1",
  "name": "I · upper label",
  "info": "Check ID",
  "place": "Narrow roof at the top beside the central cross road. Another I label appears below the field.",
  "air": [
   958,
   87,
   "M943 67L997 64L1002 149L946 151Z M956 83H978V103H956Z M958 122H980V142H958Z"
  ],
  "map": [
   1003,
   143,
   "M988 121L1043 119L1045 199L989 201Z M1009 131H1024V145H1009Z M1011 174H1024V192H1011Z"
  ]
 },
 {
  "id": "K",
  "name": "K Block",
  "info": "Mapped",
  "place": "Upper of two small courts along the left edge of the central playing field. The circular structure sits farther down this line.",
  "air": [
   675,
   231,
   "M657 224L726 218L735 235L734 285L662 288Z M682 246H713V260H682Z"
  ],
  "map": [
   704,
   304,
   "M687 281H759V345H687Z M712 307H733V316H712Z"
  ]
 },
 {
  "id": "L?",
  "name": "Possible L Block",
  "info": "Check ID",
  "place": "Unlabelled second court directly below K and above the round roof. L is documented near K, but the screenshots do not name this roof.",
  "air": [
   678,
   330,
   "M661 309L735 305L740 369L662 374Z M681 329H716V348H681Z"
  ],
  "map": [
   709,
   386,
   "M690 367H758V434H690Z M712 394H738V406H712Z"
  ]
 },
 {
  "id": "G2",
  "name": "G · circular pavilion",
  "info": "Check ID",
  "place": "Round pavilion below the K pair, just left of H. The campus names a G Block Mandala venue, but the record does not locate a specific roof.",
  "air": [
   700,
   423,
   "M665 422A35 35 0 1 0 735 422A35 35 0 1 0 665 422Z"
  ],
  "map": [
   726,
   492,
   "M689 492A37 37 0 1 0 763 492A37 37 0 1 0 689 492Z"
  ]
 },
 {
  "id": "H",
  "name": "H Block",
  "info": "Mapped",
  "place": "Lower side of the central field between the round G feature and lower I.",
  "air": [
   775,
   424,
   "M757 395L767 395L767 387L803 387L803 397L819 397L821 458L758 463Z"
  ],
  "map": [
   814,
   477,
   "M795 452H815V445H845V451H860V521H846V529H816V522H795Z M823 473H834V505H823Z"
  ]
 },
 {
  "id": "I2",
  "name": "I · lower label",
  "info": "Check ID",
  "place": "To the right of H, across the field from the other I. A further courtyard sits immediately to its right.",
  "air": [
   889,
   410,
   "M846 391L912 390L915 455L845 455Z M870 410H885V433H870Z"
  ],
  "map": [
   906,
   470,
   "M887 448H960V518H888Z M916 472H928V497H916Z"
  ]
 },
 {
  "id": "DC",
  "name": "Manav Rachna Dental College",
  "info": "Mapped",
  "place": "Large multi-wing complex across Campus Road from the central field, above the library. The historical plan associates Dental Sciences with Q.",
  "air": [
   1172,
   84,
   "M1052 138L1078 117L1113 117L1113 87L1140 86L1140 59L1225 56L1227 108L1263 109L1268 142L1295 141L1294 185L1263 188L1269 225L1231 227L1231 246L1143 250L1132 232L1104 229L1103 190L1053 185Z"
  ],
  "map": [
   1228,
   133,
   "M1094 188H1106V182H1125V166H1195V106H1286V161H1360V236H1331V269H1311V293L1185 295L1169 271H1158V242H1112V232H1094Z"
  ]
 },
 {
  "id": "T",
  "name": "Dr. O.P. Bhalla Central Library",
  "info": "Documented",
  "place": "Below Dental College on the right of the campus spine. The MRIIRS library directory places the library in T Block.",
  "air": [
   1089,
   335,
   "M1064 310L1143 305L1151 428L1069 436Z M1097 337H1118V371H1097Z"
  ],
  "map": [
   1146,
   398,
   "M1124 367L1204 365L1208 488L1128 493Z"
  ]
 },
 {
  "id": "SL",
  "name": "School of Leadership and Management",
  "info": "Check ID",
  "place": "The school pin is at the lower end of the library cluster. No separate building edge can be established from that pin.",
  "air": [
   1083,
   446
  ],
  "map": [
   1131,
   507
  ]
 },
 {
  "id": "CA",
  "name": "Canteen area",
  "info": "Mapped",
  "place": "Left of B, inside the Surajkund Road boundary. The marker falls on a cluster of small structures.",
  "air": [
   193,
   382
  ],
  "map": [
   197,
   438
  ]
 },
 {
  "id": "BP",
  "name": "Bus parking",
  "info": "Mapped",
  "place": "Right of Dental and above the bio-composter label, beside the outer sports ground. Bus bays are visible in the aerial.",
  "air": [
   1440,
   305,
   "M1350 266L1522 256L1469 350L1324 360L1324 319Z"
  ],
  "map": [
   1500,
   348,
   "M1411 310L1583 307L1583 361L1524 422L1353 425L1365 381L1410 352Z"
  ]
 },
 {
  "id": "P",
  "name": "General parking",
  "info": "Mapped",
  "place": "Along the bottom edge below H and I. The map marks a broader hatched zone than the pin alone suggests.",
  "air": [
   784,
   584,
   "M706 568L1056 554L1071 610L696 616Z"
  ],
  "map": [
   906,
   655,
   "M835 583L1176 577L1156 678L932 683L862 695L724 693L725 667L838 665Z"
  ]
 },
 {
  "id": "AP",
  "name": "Surajkund approach",
  "info": "Check access",
  "place": "A round feature and fork sit left of D along Surajkund Road. The aerial also shows a landscaped forecourt.",
  "air": [
   145,
   195
  ],
  "map": [
   137,
   246
  ]
 },
 {
  "id": "RD",
  "name": "Manav Rachna Campus Road",
  "info": "Mapped",
  "place": "Runs along the lower edge, then turns up between the central blocks and the Dental and T cluster. The upper road links across the back.",
  "air": [
   1032,
   292,
   "M12 575L309 559L643 554L1008 544Q1038 542 1035 508L1021 66"
  ],
  "map": [
   1079,
   310,
   "M6 641L320 633L707 629L1021 625Q1081 625 1079 580L1070 115"
  ]
 },
 {
  "id": "CT",
  "name": "E/F court",
  "info": "Documented",
  "place": "The aerial shows a blue-and-red court just below E and F. MRU places a combined basketball and tennis facility in front of these blocks.",
  "air": [
   524,
   234,
   "M476 212L563 210L566 262L477 264Z"
  ],
  "map": [
   547,
   284
  ]
 },
 {
  "id": "LN",
  "name": "Landscaped lawn",
  "info": "Mapped",
  "place": "Tree-lined open rectangle below the E/F court and to the right of B. This is separate from the large playing field farther right.",
  "air": [
   529,
   376,
   "M478 313L585 310L586 458L482 460Z"
  ],
  "map": [
   547,
   428,
   "M476 353H613V538L580 513L526 505L480 524Z"
  ]
 },
 {
  "id": "GR",
  "name": "Central playing field",
  "info": "Check ID",
  "place": "Large open field enclosed by the two central rows and the K pair. MRU places a cricket ground in front of K and L.",
  "air": [
   862,
   234,
   "M767 201L943 194L949 359L770 362Z"
  ],
  "map": [
   868,
   269,
   "M767 232L988 233L990 432L767 439Z"
  ]
 },
 {
  "id": "EF",
  "name": "Outer playing field",
  "info": "Check ID",
  "place": "Large rectangular outdoor ground immediately right of Dental, above bus parking and left of the far-right buildings.",
  "air": [
   1448,
   135,
   "M1380 57L1501 57L1503 245L1384 246Z"
  ],
  "map": [
   1470,
   175
  ]
 },
 {
  "id": "EA",
  "name": "Eastern facilities",
  "info": "Check ID",
  "place": "The right margin shows detached buildings and a shooting-range label, with trees beyond. The reference cuts off part of this zone.",
  "air": [
   1550,
   124
  ],
  "map": [
   1617,
   167
  ]
 },
 {
  "id": "BC",
  "name": "Bio-composter area",
  "info": "Mapped",
  "place": "Below bus parking near the tree belt, to the right of the library group.",
  "air": [
   1406,
   379
  ],
  "map": [
   1472,
   435
  ]
 }
];
