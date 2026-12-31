// Original 32 px desktop glyphs. Only known app identifiers reach this map.
export const labels={
  calculator:'Calculator',studio:'Studio',controller:'Controller',usb:'Handheld USB',
  files:'Files',notes:'Notepad',programs:'Programs',terminal:'Terminal',settings:'Settings',boot:'Boot options',
  guide:'Read me',example:'Example',folder:'Folder',document:'Document',profile:'Local profile',desktop:'Desktop',
};
const svg=body=>`<svg class="app-pixel" aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges">${body}</svg>`;
const path=(d,color)=>`<path fill="${color}" d="${d}"/>`;
const box=(x,y,width,height,color)=>`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`;
const many=(color,cells)=>cells.map(args=>box(...args,color)).join('');
const ink='#22213f',white='#fff5dc',navy='#343057',orange='#ff8456';
const frame=(color=navy)=>path('M4 2H28V4H30V27H28V29H4V27H2V4H4Z',ink)+box(4,4,24,23,color)+box(5,4,22,1,'#ffffff55');
const folder=path('M2 5H13V7H16V9H30V11H32V26H30V28H2V26H0V7H2Z',ink)+
  path('M2 7H12V9H14V11H30V26H2Z','#ed9147')+box(3,7,9,2,'#ffd780')+
  box(5,11,22,8,'#faf2d2')+box(6,12,14,1,'#c5b09f')+
  path('M2 14H16V12H30V24H28V26H2Z','#ffc055')+box(2,14,14,2,'#ffe288')+
  box(16,12,14,2,'#ffe69b')+box(3,16,1,9,'#ffe386')+box(27,15,3,10,'#ffaf4e')+box(3,24,25,2,'#e18940');
const terminal=frame('#212639')+box(4,4,24,4,'#626785')+many(orange,[[5,5,2,2],[8,5,2,2]])+box(11,5,2,2,'#bff8b3')+
  path('M8 11H11V13H13V15H15V18H13V20H11V22H8V19H10V17H12V16H10V14H8Z','#67e9b0')+box(16,20,8,2,white);
const paper=path('M5 1H21V3H23V5H25V7H27V30H5Z',ink)+path('M7 3H19V9H25V28H7Z','#fff4d1')+
  box(7,3,2,25,'#ffdfa3')+path('M20 3H21V5H23V7H25V8H20Z','#ffb379')+box(9,26,16,2,'#e4c1a0');
const glyphs={
  folder,files:folder,terminal,document:paper+many('#5b8db3',[[11,12,10,2],[11,16,10,2],[11,20,7,2]]),
  guide:paper+many('#3663b0',[[15,7,3,3],[13,13,5,2],[15,15,3,7],[12,22,9,2]]),
  calculator:path('M7 1H25V3H27V29H25V31H7V29H5V3H7Z',ink)+box(7,3,18,26,'#4084ce')+
    box(8,3,15,25,'#e6e6e1')+box(8,3,15,2,white)+box(9,5,13,10,'#263e65')+box(10,6,11,8,'#d8f8f7')+
    path('M10 12H12V10H14V11H16V9H18V7H20V10H18V12H16V13H14V12H12V13H10Z','#177ac2')+
    box(9,16,4,2,'#8c9bac')+box(18,16,4,2,'#8c9bac')+box(14,16,3,2,'#475567')+
    many(ink,[[9,19,3,2],[13,19,3,2],[17,19,3,2],[9,22,3,2],[13,22,3,2],[17,22,3,2],[9,25,3,2],[13,25,3,2]])+
    box(17,25,5,2,orange)+box(21,19,1,5,'#5291cb'),
  studio:path('M2 3H30V5H32V23H30V25H20V27H25V30H7V27H12V25H2V23H0V5H2Z',ink)+
    box(2,5,28,18,'#bfcce2')+box(14,23,4,4,'#8290b3')+box(9,27,14,1,'#d9ecfa')+box(3,6,26,14,'#487fe0')+
    box(3,6,26,2,'#a0e5fe')+box(21,8,8,12,'#1d528d')+many('#beebff',[[22,10,6,1],[22,13,4,1],[22,16,5,1]])+
    path('M4 17H7V15H9V12H11V10H14V12H16V15H18V17H20V19H17V17H15V15H13V12H12V15H10V17H8V19H4Z',white)+box(14,21,4,1,'#3681eb'),
  programs:path('M5 7H13V9H19V7H27V9H29V13H31V18H32V26H30V28H24V26H22V23H10V26H8V28H2V26H0V18H1V13H3V9H5Z',ink)+
    path('M5 9H12V11H20V9H27V11H28V14H29V19H30V26H25V24H23V21H9V24H7V26H2V19H3V14H4V11H5Z','#ae82fa')+
    many('#d4b7ff',[[5,9,7,2],[20,9,7,2],[3,14,1,6],[12,11,8,1]])+box(7,12,3,8,ink)+box(5,14,7,3,ink)+
    box(21,15,3,3,white)+box(25,12,3,3,'#ff794d')+box(14,18,4,1,ink),
  controller:frame('#4d779c')+box(5,6,22,19,'#a3dceb')+box(7,8,18,15,'#294776')+
    many(white,[[9,10,3,2],[14,10,3,2],[19,10,4,2],[9,14,3,2],[14,14,3,2],[19,14,4,2],[9,18,3,3],[14,18,3,3]])+box(19,18,4,3,orange),
  notes:frame('#f4b54f')+box(6,6,20,19,'#fff4c4')+many('#bd835c',[[8,10,15,1],[8,14,11,1],[8,18,10,1]])+
    path('M14 25V19H16V17H18V15H20V13H22V11H24V9H26V7H30V9H32V13H30V15H28V17H26V19H24V21H22V23H20V25Z',ink)+
    path('M16 23V20H18V18H20V16H22V14H24V12H26V10H28V12H29V13H27V15H25V17H23V19H21V21H19V23Z',orange)+box(16,21,2,2,white),
  settings:path('M12 1H20V5H23V3H26V6H29V10H27V12H31V20H27V22H29V26H26V29H23V27H20V31H12V27H9V29H6V26H3V22H5V20H1V12H5V10H3V6H6V3H9V5H12Z',ink)+
    path('M14 3H18V7H24V6H26V9H25V14H29V18H25V23H26V25H23V24H18V29H14V24H9V25H6V23H7V18H3V14H7V9H6V6H8V7H14Z','#9fb4da')+
    many('#d4e9fb',[[14,3,4,3],[7,7,15,2],[7,9,4,4],[4,14,3,2]])+
    path('M12 10H20V12H22V20H20V22H12V20H10V12H12Z',ink)+box(13,13,6,6,'#57719b')+box(14,14,4,4,'#274068'),
  boot:frame('#768cab')+box(7,5,18,10,ink)+box(15,6,6,8,'#bdcede')+box(7,18,18,9,white)+
    box(9,20,14,1,'#a5a6b6')+box(9,23,10,1,'#a5a6b6')+box(5,6,1,20,'#caddef'),
  profile:frame('#639cc2')+box(12,7,8,9,white)+box(10,9,12,5,white)+box(9,18,14,3,white)+box(7,20,18,5,white),
};
export const glyph=id=>svg(glyphs[id]??glyphs[id==='usb'?'controller':'document']);
