/* Illustrations: human-check scene and success picture.
   Group: Account pages (js/auth/). Files of this group are loaded by index.html in numeric order and share one scope. */
'use strict';

/* ---------- login illustration (three balls) ---------- */
const ART='<svg class="lg-art" viewBox="0 0 576 640" preserveAspectRatio="xMidYMax slice"><defs>'+
'<radialGradient id="gR" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#f58a85"/><stop offset=".55" stop-color="#e2494b"/><stop offset="1" stop-color="#9e1f1f"/></radialGradient>'+
'<radialGradient id="gB" cx=".3" cy=".3" r=".9"><stop offset="0" stop-color="#6fb2f1"/><stop offset=".6" stop-color="#2c86e3"/><stop offset="1" stop-color="#1160bd"/></radialGradient>'+
'<radialGradient id="gW" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#e8eef8"/><stop offset="1" stop-color="#b9c6da"/></radialGradient>'+
'<linearGradient id="gS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c5d4e6"/><stop offset="1" stop-color="#9fb4cc"/></linearGradient>'+
'<clipPath id="cB"><circle cx="520" cy="220" r="250"/></clipPath><clipPath id="cR"><circle cx="270" cy="312" r="160"/></clipPath></defs>'+
'<circle cx="270" cy="312" r="160" fill="url(#gR)"/><g clip-path="url(#cR)" fill="none" stroke="#f3b3ad" stroke-width="42" opacity=".75"><path d="M120 420C190 330 260 260 400 235"/><path d="M155 500C250 400 320 350 440 330"/></g>'+
'<circle cx="520" cy="220" r="250" fill="url(#gB)"/><g clip-path="url(#cB)" fill="none" stroke-linecap="butt"><path d="M290 20C330 170 430 250 640 270" stroke="#2a74c9" stroke-width="130" opacity=".0"/><path d="M300 40C345 175 430 235 640 255" stroke="url(#gS)" stroke-width="105"/><path d="M262 300C390 300 505 350 575 600" stroke="url(#gS)" stroke-width="100"/><path d="M300 40C345 175 430 235 640 255M262 300C390 300 505 350 575 600" stroke="#2c6fb8" stroke-width="3" opacity=".35" transform="translate(-52 -2)"/></g>'+
'<circle cx="350" cy="484" r="89" fill="url(#gW)"/><g fill="none" stroke="#9fb0c8" stroke-width="3" stroke-linecap="round"><path d="M300 420C330 460 330 520 305 555"/><path d="M400 415C375 455 378 520 402 555"/><path d="M306 440l24 6M312 468l22 2M314 496l22-2M312 523l22-8M392 440l-22 4M388 470l-20 0M386 498l-20-2M392 526l-20-6"/></g></svg>';

/* ---------- goal scene (flat illustration, 516x320) ---------- */
const RX=262,RY=200;                                        // the target: fixed place in the goal
function sceneSVG(){
  let net='';for(let x=70;x<=470;x+=22)net+='M'+x+' 82V262';for(let y=98;y<262;y+=18)net+='M52 '+y+'H466';
  /* goalkeeper: pelvis is the origin; JS sets position, lean and mirroring */
  const keeper='<g id="kpw" transform="translate(380 200)scale(1 1)rotate(13)">'+
   '<path d="M-9 34L-26 68M8 34L-8 64" stroke="#e9a273" stroke-width="10.500" stroke-linecap="round" fill="none"/>'+
   '<path d="M-24 62L-31 77M-6 58L-13 73" stroke="#fff" stroke-width="10.500" stroke-linecap="round" fill="none"/>'+
   '<path d="M-29 66l9 4M-31 72l9 4M-11 62l9 4M-13 68l9 4" stroke="#d6453e" stroke-width="2.400" stroke-linecap="round"/>'+
   '<ellipse cx="-34" cy="81" rx="9.500" ry="4.200" fill="#15161b" transform="rotate(-24 -34 81)"/><ellipse cx="-16" cy="77" rx="9.500" ry="4.200" fill="#15161b" transform="rotate(-24 -16 77)"/>'+
   '<path d="M-20 -2H20L25 37H4L0 21L-4 37H-25z" fill="#17181c"/>'+
   '<path d="M-24 -62Q0 -69 24 -62L20 3H-20z" fill="#fff"/><path d="M11 -64L24 -62L20 3H8z" fill="#e6ebf1"/>'+
   '<path d="M-23.500 -45H23L22 -35H-22.500z" fill="#d6453e"/><path d="M-8 -65L0 -55L8 -65z" fill="#d6453e"/>'+
   '<path d="M-19 -57L-47 -56L-51 -84" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
   '<path d="M19 -57L50 -58L66 -78" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
   '<path d="M-57 -76h11M57 -73l9 -7" stroke="#d6453e" stroke-width="4.200"/><path d="M-43 -58v-9M44 -58l-2 -9" stroke="#e1e6ec" stroke-width="1.600"/>'+
   '<ellipse cx="-52" cy="-95" rx="8.500" ry="11.500" fill="#dfe3e9" stroke="#a9b1bd" stroke-width="1.300" transform="rotate(-6 -52 -95)"/><path d="M-57 -104v8M-52 -106v10M-47 -104v8" stroke="#aeb6c2" stroke-width="1"/>'+
   '<ellipse cx="72" cy="-88" rx="8.500" ry="11.500" fill="#dfe3e9" stroke="#a9b1bd" stroke-width="1.300" transform="rotate(34 72 -88)"/><path d="M66 -96l5 7M71 -98l4 8M76 -97l3 6" stroke="#aeb6c2" stroke-width="1"/>'+
   '<rect x="-4" y="-76" width="8" height="12" fill="#d98f61"/><circle cx="0" cy="-86" r="12.500" fill="#e9a273"/>'+
   '<path d="M-13 -88C-14 -105 14 -105 13 -88C9 -94 -7 -95 -13 -88z" fill="#1c1a1f"/><circle cx="-12.500" cy="-85" r="2.600" fill="#d98f61"/></g>';
  /* the target (never moves) */
  const ring='<g id="ring" transform="translate('+RX+' '+RY+')"><circle r="43" fill="url(#vrg)" stroke="#dcebf3" stroke-width="2.600"/><circle r="31" fill="none" stroke="#fff" stroke-width="1.600" opacity=".28"/><circle r="19" fill="none" stroke="#fff" stroke-width="2" opacity=".34"/><circle r="9" fill="#fff" opacity=".16"/></g>';
  const ball='<g id="ball" transform="translate(114 230)scale(1.1)"><circle r="34" fill="url(#vbl)"/><g id="ballr" fill="#2f62a9"><path d="M0-12l11 8-4 13h-14l-4-13z"/><path d="M-12-30l9 6-3 8-12-4zM12-30l12 6-3 7-9 3zM-31-6l6-7 8 7-5 12-8-2zM31-6l-6-7-8 7 5 12 8-2zM-18 28l-2-9 12-3 5 8-5 9zM18 28l2-9-12-3-5 8 5 9z"/></g><path d="M14-30C32-22 36 2 24 24 30 4 28-16 14-30z" fill="#b9c6da" opacity=".65"/><circle r="34" fill="none" stroke="#c4cddb" stroke-width="1.200"/></g>';
  return '<svg class="sc" viewBox="0 0 516 320" preserveAspectRatio="xMidYMid slice"><defs>'+
   '<linearGradient id="vsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a98f2"/><stop offset="1" stop-color="#5eb8fb"/></linearGradient>'+
   '<linearGradient id="vgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ac741"/><stop offset="1" stop-color="#4ba029"/></linearGradient>'+
   '<radialGradient id="vrg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9aa3aa"/><stop offset=".6" stop-color="#6f787f"/><stop offset="1" stop-color="#586168"/></radialGradient>'+
   '<radialGradient id="vbl" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#f2f5fa"/><stop offset="1" stop-color="#c3cddd"/></radialGradient></defs>'+
   '<rect width="516" height="320" fill="url(#vsk)"/>'+
   '<g fill="none" stroke="#fff" stroke-width="1.600" opacity=".38"><path d="M0 104V30h70v74M0 50h70M22 30v74M46 30v74M60 104V64h44v40"/><path d="M426 104V36l70-8v76M450 36v68M474 30v74M426 58h70"/></g>'+
   '<ellipse cx="200" cy="40" rx="24" ry="4" fill="#fff" opacity=".55"/><ellipse cx="218" cy="34" rx="14" ry="3.200" fill="#fff" opacity=".55"/>'+
   '<rect y="98" width="516" height="116" fill="#2a66ab"/><rect y="98" width="516" height="26" fill="#1f568f"/>'+
   [134,152,170,188].map(y=>'<rect y="'+y+'" width="516" height="9" fill="#3b84c8" opacity=".5"/>').join('')+
   '<g stroke="#fff" opacity=".13" stroke-width="3"><path d="M0 150L120 214M516 150L396 214M160 100L222 214M356 100L294 214"/></g>'+
   '<rect y="208" width="516" height="112" fill="url(#vgr)"/><g fill="#fff" opacity=".07"><rect y="236" width="516" height="20"/><rect y="282" width="516" height="26"/></g>'+
   '<path d="M14 318L66 270H450L502 318" stroke="#fff" stroke-width="2.500" fill="none" opacity=".4"/>'+
   '<g stroke="#fff" fill="none" opacity=".16" stroke-width="1.200"><path d="'+net+'"/></g>'+
   '<path d="M58 80L80 252H436L458 80" stroke="#eef5fa" stroke-width="3.200" fill="none" opacity=".92"/><path d="M36 80L58 80M480 80L458 80M36 80L64 262M480 80L452 262" stroke="#eef5fa" stroke-width="2.400" opacity=".7"/>'+
   ring+keeper+
   '<path d="M64 266L36 79H480L452 266" stroke="#f4f8fb" stroke-width="7" fill="none" stroke-linejoin="miter"/><path d="M64 266H452" stroke="#f4f8fb" stroke-width="2.600" opacity=".9"/>'+
   ball+'</svg>';
}
const SUCCESS_SVG='<svg viewBox="0 0 516 320" style="width:100%;height:100%">'+
 '<path d="M188 108H328V214H188z" fill="#2a63a3"/><path d="M190 108V214M326 108V214" stroke="#7cc242" stroke-width="5"/>'+
 '<circle cx="258" cy="112" r="64" fill="#fff"/><g fill="#2d62a8"><path d="M258 82l22 16-8 26h-28l-8-26z"/><path d="M226 66l-4 14-16 6M290 66l4 14 16 6M204 118l16-4 8 20-12 14M312 118l-16-4-8 20 12 14M236 160l-4-12 26-6 26 6-4 12" opacity=".95"/></g>'+
 '<path d="M296 70c18 14 26 44 12 78 6-26 4-52-12-78z" fill="#b9c6da" opacity=".6"/><circle cx="258" cy="112" r="64" fill="none" stroke="#dde3ec" stroke-width="2.500"/>'+
 '<path d="M132 214L192 204V256H146z M384 214L324 204V256H370z" fill="#7cc242"/>'+
 '<path d="M186 262L258 294L330 262z" fill="#2b68ab" stroke="#fff" stroke-width="3"/><path d="M210 266L258 284L306 266" stroke="#7cc242" stroke-width="4" fill="none"/>'+
 '<rect x="138" y="214" width="240" height="48" fill="#fff"/>'+
 '<text x="258" y="251" text-anchor="middle" font-family="Roboto,Arial,sans-serif" font-weight="900" font-size="40" fill="#2b6cb0" letter-spacing="0.5">S<tspan fill="#6aa628">U</tspan>CCESS</text>'+
 [[60,40,"#fff",25],[84,92,"#f2c230",-30],[120,60,"#e5483f",20],[160,36,"#8cc63f",-20],[212,28,"#f2c230",35],[300,26,"#fff",-25],[348,44,"#e5483f",30],[392,70,"#8cc63f",-35],[430,38,"#fff",20],[452,100,"#f2c230",-20],[150,150,"#e5483f",40],[372,142,"#f2c230",-30],[108,196,"#fff",25],[410,190,"#8cc63f",-25],[336,32,"#8cc63f",15],[184,70,"#fff",-15]]
  .map(a=>'<rect x="'+a[0]+'" y="'+a[1]+'" width="7" height="14" fill="'+a[2]+'" transform="rotate('+a[3]+' '+a[0]+' '+a[1]+')"/>').join('')+'</svg>';
