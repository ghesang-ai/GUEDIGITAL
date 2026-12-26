/* ============================================
   GUEDIGITAL — Ilustrasi voucher (SVG buatan sendiri, bukan logo merek)
   ============================================ */

/* ---------- Ilustrasi: satu bentuk + satu pola ---------- */
const S = {
  g:'<path d="M138.2 51.1A62 62 0 1 0 162 100H108" fill="none" stroke="#fff" stroke-width="40"/>',
  swords:'<g fill="#fff"><g transform="rotate(45 100 100)"><path d="M89 6 100-14 111 6v128H89zM70 140h60v15H70zM91 161h18v36H91z"/></g><g transform="rotate(-45 100 100)"><path d="M89 6 100-14 111 6v128H89zM70 140h60v15H70zM91 161h18v36H91z"/></g></g>',
  flame:'<path fill="#fff" d="M106 10c8 38 58 58 58 112 0 40-28 68-64 68s-64-28-64-66c0-28 16-44 26-62 6 14 12 22 22 26-4-32 4-58 22-78z"/>',
  aim:'<g fill="none" stroke="#fff" stroke-width="20"><circle cx="100" cy="100" r="58"/><path d="M100 10v56M100 134v56M10 100h56M134 100h56"/></g><circle cx="100" cy="100" r="12" fill="#fff"/>',
  star:'<path fill="#fff" d="M100 6c8 58 28 82 90 94-62 12-82 36-90 94-8-58-28-82-90-94 62-12 82-36 90-94z"/>',
  bolt:'<path fill="#fff" d="M118 8 38 114h48l-16 78 92-114h-52z"/>',
  note:'<g fill="#fff"><path d="M70 40 164 18v30L70 70z"/><path d="M70 40h20v112H70zM144 24h20v108h-20z"/><ellipse cx="62" cy="154" rx="29" ry="23"/><ellipse cx="136" cy="134" rx="29" ry="23"/></g>',
  play:'<path d="M58 38v124l104-62z" fill="#fff" stroke="#fff" stroke-width="26" stroke-linejoin="round"/>',
  pad:'<path fill="#fff" fill-rule="evenodd" d="M58 50h84c30 0 44 34 50 76 4 30-26 42-44 20l-14-18H66l-14 18c-18 22-48 10-44-20 6-42 20-76 50-76zm-2 22v12H44v12h12v12h12V96h12V84H68V72zm84 0a10 10 0 1 0 .1 0zm-18 22a10 10 0 1 0 .1 0z"/>',
  cube:'<path fill="#fff" fill-rule="evenodd" d="M62 14 186 46 152 186 28 152zM88 80l-8 34 34 8 8-34z"/>',
  film:'<path fill="#fff" fill-rule="evenodd" d="M34 30h132a16 16 0 0 1 16 16v108a16 16 0 0 1-16 16H34a16 16 0 0 1-16-16V46a16 16 0 0 1 16-16zm48 34v72l58-36z"/>',
  bag:'<path fill="#fff" d="M34 66h132l14 112a10 10 0 0 1-10 10H30a10 10 0 0 1-10-10z"/><path d="M66 84V52a34 34 0 0 1 68 0v32" fill="none" stroke="#fff" stroke-width="16"/>',
  coin:'<path fill="#fff" fill-rule="evenodd" d="M100 14a86 86 0 1 0 .1 0zm0 26a60 60 0 1 1-.1 0z"/><path fill="#fff" d="m100 58 34 42-34 42-34-42z"/>',
  windows:'<path fill="#fff" d="M20 20h74v74H20zM106 20h74v74h-74zM20 106h74v74H20zM106 106h74v74h-74z"/>',
  block:'<path fill="#fff" d="m100 10 78 40-78 40-78-40zM16 62l78 40v88l-78-40zM184 62l-78 40v88l78-40z"/>',
  shield:'<path fill="#fff" d="M100 10 176 38v56c0 48-32 78-76 98-44-20-76-50-76-98V38z"/>',
  vee:'<path fill="#fff" d="M14 34h38l78 112H92zM186 34v54l-30 42h-38z"/>',
  hex:'<path fill="#fff" fill-rule="evenodd" d="m100 8 80 46v92l-80 46-80-46V54zm0 44L58 76v48l42 24 42-24V76z"/>',
  visor:'<path fill="#fff" d="M40 56h120a30 30 0 0 1 30 30v34a30 30 0 0 1-30 30h-22c-14 0-20-24-38-24s-24 24-38 24H40a30 30 0 0 1-30-30V86a30 30 0 0 1 30-30z"/>',
  cherry:'<path d="M62 126C66 76 96 40 150 24M136 132c0-46 2-78 14-108" fill="none" stroke="#fff" stroke-width="13"/><circle cx="58" cy="146" r="38" fill="#fff"/><circle cx="142" cy="150" r="38" fill="#fff"/>',
  heart:'<path fill="#fff" d="M100 180C30 130 14 98 14 70c0-28 20-46 44-46 18 0 34 10 42 28 8-18 24-28 42-28 24 0 44 18 44 46 0 28-16 60-86 110z"/>',
  gem:'<path fill="#fff" d="M54 24h92l44 52-90 108L10 76z"/>',
  hourglass:'<path fill="#fff" d="M36 12h128v22c0 34-26 46-40 66 14 20 40 32 40 66v22H36v-22c0-34 26-46 40-66-14-20-40-32-40-66z"/>',
  apex:'<path fill="#fff" d="M100 12 190 184h-52l-38-42-38 42H10z"/>',
  cart:'<path fill="#fff" d="M10 24h34l8 30h136l-22 82H64L36 44H10z"/><circle cx="78" cy="166" r="17" fill="#fff"/><circle cx="148" cy="166" r="17" fill="#fff"/>',
  cards:'<rect x="22" y="52" width="104" height="138" rx="14" fill="#fff" transform="rotate(-10 74 121)"/><path fill="#fff" d="m112 18 60 12a12 12 0 0 1 10 14l-20 112a12 12 0 0 1-14 10l-6-1 0-118c0-10-8-18-18-19l-24-3z"/>',
  screen:'<path fill="#fff" d="M30 34h140a14 14 0 0 1 14 14v84a14 14 0 0 1-14 14h-52v18h26v16H56v-16h26v-18H30a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14z"/>'
};
let _maskId = 0;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const P = {
  pixel(c, r){let o='';for(let i=0;i<150;i++){const w=10*(1+(r()*5|0)),h=10*(1+(r()*2|0));o+=`<rect x="${10*(r()*20|0)}" y="${10*(r()*20|0)}" width="${w}" height="${h}" fill="${c[i%c.length]}"/>`}return o},
  camo(c, r){let o='';for(let i=0;i<34;i++){const x=r()*200,y=r()*200,n=7,p=[];for(let k=0;k<n;k++){const a=k/n*6.283,d=13+r()*22;p.push([x+Math.cos(a)*d*1.3,y+Math.sin(a)*d])}
    const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2].map(v=>v.toFixed(1));let d='M'+m(p[n-1],p[0]);p.forEach((q,k)=>d+=`Q${q.map(v=>v.toFixed(1))} ${m(q,p[(k+1)%n])}`);o+=`<path d="${d}z" fill="${c[i%c.length]}"/>`}return o},
  rings(c){let o='';for(let i=15;i>0;i--)o+=`<circle cx="58" cy="150" r="${i*13}" fill="${c[i%c.length]}"/>`;return o},
  dash(c, r){let o='<g stroke-width="8" stroke-linecap="round">';for(let y=0;y<17;y++)for(let x=0;x<8;x++){const X=x*27+(y%2)*13-4,l=4+r()*13;o+=`<path d="M${X} ${y*12.5+l/2}l${l} ${-l}" stroke="${c[(x+y*3+(r()*2|0))%c.length]}"/>`}return o+'</g>'},
  wave(c, r){let o='';for(let i=0;i<19;i++){const y=i*13-18,a=16+r()*12;o+=`<path d="M-10 ${y}C40 ${y-a*2} 60 ${y+a*2} 105 ${y+a*.4}S170 ${y-a*2} 215 ${y+a}" stroke="${c[i%c.length]}" stroke-width="14" fill="none"/>`}return o}
};
function art(shape, pat, bg, colors, seed=7){const id='m'+(++_maskId);
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><mask id="${id}">${S[shape]}</mask><g mask="url(#${id})"><rect width="200" height="200" fill="${bg}"/>${P[pat](colors,rng(seed))}</g></svg>`}
const logo = `<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="52" fill="#3157ff"/><g transform="translate(30 30) scale(.7)">${S.g}</g></svg>`;

// Ilustrasi per produk, kuncinya kolom products.slug
const ART = {
  roblox:['cube','pixel','#14161c',['#14161c','#5b6472','#d32248','#aeb6c4'],5],
  'mobile-legends':['swords','camo','#1c2f8f',['#19c8ff','#3157ff','#101a52','#8fdcff'],11],
  'apple-itunes':['note','wave','#ff4d6d',['#ff4d6d','#7c3cff','#ff9ec4','#c81e6a'],8],
  'steam-wallet':['screen','pixel','#1b2a41',['#1b2a41','#4a7fb5','#a8d4f0','#0f1826'],6],
  'playstation-store':['pad','camo','#0a3fc4',['#3157ff','#062a80','#19c8ff','#0a3fc4'],21],
  'google-play':['play','rings','#16c784',['#16c784','#0b7a55','#9ff0cf','#19c8ff'],2],
  netflix:['film','wave','#c4123f',['#e0193f','#7d0a24','#ff7a8c','#3a0713'],3],
  'nintendo-eshop':['bag','dash','#e8203a',['#ffffff','#ffb3bd','#8c0d20'],4],
  'pubg-mobile':['aim','pixel','#d98a00',['#f2a900','#1f2430','#ffcf4d','#7a5200'],9],
  valorant:['vee','rings','#ff4655',['#ff4655','#14161c','#ff9aa2','#b3202e'],2],
  xbox:['pad','rings','#107c10',['#107c10','#7ed957','#0a4d0a','#c8f2b0'],3],
  'nintendo-games':['cards','pixel','#d32248',['#d32248','#ff9f1c','#7c3cff','#ffc2d1'],14],
  amazon:['cart','wave','#ff9f1c',['#ff9f1c','#1f2a3a','#ffd08a','#c96f00'],6],
  'razer-gold':['coin','dash','#1c7a1c',['#b8e600','#eaff8a','#0d420d'],9],
  'battle-net':['hex','camo','#0b63c4',['#19c8ff','#0b3f8a','#9adcff','#0b63c4'],5],
  'microsoft-windows':['windows','rings','#0a7ad1',['#0a7ad1','#19c8ff','#0b4a85','#bfe8ff'],2],
  hulu:['film','rings','#0fae6b',['#0fae6b','#0a5a3a','#a5f2cf','#14161c'],7],
  'league-of-legends':['shield','wave','#b98a2e',['#c9a04a','#0f2e3f','#f0d9a0','#1d6b7a'],10],
  minecraft:['block','pixel','#4f8a34',['#5fa83c','#7a5230','#3d6b27','#a0d468'],8],
  'garena-shells':['flame','wave','#ff4d2e',['#ff9f1c','#ff4d2e','#c4123f','#ffd23f'],5],
  fortnite:['bolt','camo','#7c3cff',['#7c3cff','#19c8ff','#c9a8ff','#3b1a99'],16],
  'apex-legends':['apex','wave','#c81e2b',['#c81e2b','#ff8a5c','#5e0c14','#ffc9ad'],4],
  'final-fantasy-xiv':['hourglass','rings','#3b4fb5',['#3b4fb5','#a9b8ff','#1b2566','#e6c7ff'],3],
  oculus:['visor','camo','#2a2f4a',['#5b6bff','#14182b','#a7b0ff','#2a2f4a'],7],
  mobage:['star','rings','#ff7a1c',['#ff7a1c','#ffd23f','#d32248','#ffe3b8'],3],
  'cherry-credits':['cherry','wave','#c4123f',['#c4123f','#ff6b8a','#7d0a24','#ffb3c4'],13],
  'dmm-japan':['gem','pixel','#5a4fcf',['#5a4fcf','#ff8fd0','#2d267a','#c3bcff'],12],
  'lita-coins':['coin','rings','#c03fd6',['#c03fd6','#ffb0f0','#6a1a80','#ff8fd0'],2],
  imvu:['heart','wave','#e0409a',['#e0409a','#7c3cff','#ffb0da','#8a1a5c'],9],
  'perfect-world':['star','camo','#1a8a8a',['#1ab5a8','#0c4f5c','#a8f0e4','#1a8a8a'],8],
  'ghost-recon':['aim','camo','#4d5c3a',['#6f8050','#2b3520','#a8b58a','#4d5c3a'],15],
  walmart:['bag','rings','#0a62c9',['#0a62c9','#ffc220','#0a3f80','#a8d0ff'],2]
};
const ART_DEFAULT = ['gem','rings','#3157ff',['#3157ff','#19c8ff','#7c3cff']];

// Kartu voucher. Gambar yang diunggah admin didahulukan
const voucherCard = p => `<div class="vcard">${p?.image_url ? `<img src="${escapeHtml(p.image_url)}" alt="" loading="lazy">` : art(...(ART[p?.slug] || ART_DEFAULT))}</div>`;
