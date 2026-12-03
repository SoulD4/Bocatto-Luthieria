import sharp from "sharp";

const W = 800;
const H = 600;
const base = (body) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="bg" x2="0.8" y2="1"><stop stop-color="#202122"/><stop offset=".55" stop-color="#111213"/><stop offset="1" stop-color="#080909"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#35302a" stop-opacity=".7"/><stop offset="1" stop-color="#111213" stop-opacity="0"/></radialGradient>
  <linearGradient id="wood" x2="1" y2=".8"><stop stop-color="#e0c291"/><stop offset=".45" stop-color="#bd9360"/><stop offset="1" stop-color="#7a5638"/></linearGradient>
  <linearGradient id="ebony" x2="1" y2="1"><stop stop-color="#302c29"/><stop offset=".5" stop-color="#151515"/><stop offset="1" stop-color="#080909"/></linearGradient>
  <linearGradient id="metal" x2=".8" y2="1"><stop stop-color="#f1f0e9"/><stop offset=".22" stop-color="#9b9b97"/><stop offset=".5" stop-color="#484a4b"/><stop offset=".78" stop-color="#d5d5d0"/><stop offset="1" stop-color="#747675"/></linearGradient>
  <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#e8cd8b"/><stop offset=".45" stop-color="#9f7a3d"/><stop offset="1" stop-color="#dfc17c"/></linearGradient>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="12"/></filter>
  <pattern id="grain" width="90" height="34" patternUnits="userSpaceOnUse"><path d="M0 7 Q23 1 48 8 T90 6 M0 21 Q28 16 53 22 T90 20 M-5 31 Q22 26 44 32 T88 30" fill="none" stroke="#e5c395" stroke-opacity=".11" stroke-width="1"/></pattern>
</defs>
<rect width="800" height="600" fill="url(#bg)"/><ellipse cx="400" cy="290" rx="390" ry="310" fill="url(#glow)"/>
${body}
</svg>`;

async function save(path, svg) {
  await sharp(Buffer.from(svg)).webp({ quality: 89 }).toFile(path);
}

// A stylized, isolated top-edge ornament derived from the geometric inlay seen in the user's detail reference.
const ornamentMotif = Array.from({ length: 23 }, (_, index) => {
  const t = (index + 0.5) / 23;
  const x = 97 + 612 * t;
  const y = 316 - 216 * t + 216 * t * t;
  const angle = Math.atan2(-216 + 432 * t, 618) * 180 / Math.PI;
  const shape = index % 2 === 0
    ? `<path d="M-8 0l8-5 8 5-8 5Z"/>`
    : `<rect x="-7" y="-2.5" width="14" height="5" rx="1"/>`;
  return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)})" fill="#dcc79c" stroke="#211811" stroke-width="1.5">${shape}</g>`;
}).join("");

const ornament = base(`
<g transform="rotate(-18 400 300)">
  <path d="M83 356 Q400 245 717 356 L717 436 Q400 325 83 436Z" fill="#070707" opacity=".7" filter="url(#shadow)"/>
  <path d="M91 302 Q400 194 709 302 L709 396 Q400 288 91 396Z" fill="url(#wood)" stroke="#80603d" stroke-width="3"/>
  <path d="M91 302 Q400 194 709 302 L709 396 Q400 288 91 396Z" fill="url(#grain)" opacity=".75"/>
  <path d="M94 316 Q400 208 706 316 L706 331 Q400 223 94 331Z" fill="#1a1512" stroke="url(#gold)" stroke-width="2"/>
  <path d="M96 318 Q400 211 704 318" fill="none" stroke="#ead9b8" stroke-width="3"/>
  <path d="M96 330 Q400 223 704 330" fill="none" stroke="#473221" stroke-width="4"/>
  ${ornamentMotif}
  <path d="M91 382 Q400 274 709 382" fill="none" stroke="#281b13" stroke-width="8"/>
</g>`);

// Blank dark fingerboard, with the same macro/photo palette and fret perspective as the steel option cards.
const blankFretboard = base(`
<g transform="rotate(-35 400 300)">
 <rect x="136" y="-72" width="528" height="744" rx="66" fill="#000" opacity=".6" filter="url(#shadow)"/>
 <rect x="144" y="-94" width="512" height="788" rx="62" fill="url(#ebony)" stroke="#4d4842" stroke-width="4"/>
 <rect x="164" y="-80" width="470" height="760" fill="url(#grain)" opacity=".3"/>
 <g stroke="url(#metal)" stroke-width="8" opacity=".95">
  <path d="M142 38H658"/><path d="M142 132H658"/><path d="M142 220H658"/><path d="M142 302H658"/><path d="M142 377H658"/><path d="M142 446H658"/><path d="M142 508H658"/><path d="M142 564H658"/><path d="M142 616H658"/>
 </g>
 <g stroke="#eee5d9" stroke-opacity=".18" stroke-width="2"><path d="M153 43H647"/><path d="M153 137H647"/><path d="M153 225H647"/><path d="M153 307H647"/><path d="M153 382H647"/><path d="M153 451H647"/></g>
</g>`);

const sideMarkerFretboard = base(`
<g transform="rotate(-35 400 300)">
 <rect x="136" y="-72" width="528" height="744" rx="66" fill="#000" opacity=".6" filter="url(#shadow)"/>
 <rect x="144" y="-94" width="512" height="788" rx="62" fill="url(#ebony)" stroke="#4d4842" stroke-width="4"/>
 <rect x="144" y="-94" width="35" height="788" rx="18" fill="#5b4430" stroke="#927352" stroke-width="2"/>
 <rect x="185" y="-80" width="449" height="760" fill="url(#grain)" opacity=".3"/>
 <g stroke="url(#metal)" stroke-width="8" opacity=".95">
  <path d="M142 38H658"/><path d="M142 132H658"/><path d="M142 220H658"/><path d="M142 302H658"/><path d="M142 377H658"/><path d="M142 446H658"/><path d="M142 508H658"/><path d="M142 564H658"/><path d="M142 616H658"/>
 </g>
 <g fill="#e7decf" stroke="#261f19" stroke-width="2">
  <circle cx="160" cy="80" r="5"/><circle cx="160" cy="174" r="5"/><circle cx="160" cy="258" r="5"/><circle cx="160" cy="334" r="5"/><circle cx="160" cy="404" r="5"/><circle cx="160" cy="469" r="5"/><circle cx="160" cy="529" r="5"/><circle cx="160" cy="582" r="5"/>
 </g>
</g>`);

function headstock(square) {
  const top = square
    ? "M302 82 L498 82 L498 241 Q495 267 470 289 L451 331 L451 590 L349 590 L349 331 L330 289 Q305 267 302 241Z"
    : "M302 113 Q400 48 498 113 L498 241 Q495 267 470 289 L451 331 L451 590 L349 590 L349 331 L330 289 Q305 267 302 241Z";
  return base(`
  <ellipse cx="400" cy="490" rx="290" ry="250" fill="#000" opacity=".55" filter="url(#shadow)"/>
  <path d="${top}" fill="url(#wood)" stroke="#e0bc88" stroke-width="4"/>
  <path d="${top}" fill="url(#grain)" opacity=".8"/>
  <path d="M302 145 Q328 160 349 156 L349 277 Q333 275 318 256Z M498 145 Q472 160 451 156 L451 277 Q467 275 482 256Z" fill="url(#ebony)" stroke="#4c3826" stroke-width="3"/>
  <path d="M385 326 V593 M415 326 V593" stroke="#251b14" stroke-opacity=".65" stroke-width="3"/>
  <path d="M353 327H447" stroke="#eee2ca" stroke-width="13"/><path d="M353 327H447" stroke="#817565" stroke-width="2"/>
  <g fill="url(#metal)" stroke="#222" stroke-width="3">
    <ellipse cx="335" cy="181" rx="18" ry="12"/><ellipse cx="335" cy="220" rx="18" ry="12"/><ellipse cx="335" cy="259" rx="18" ry="12"/>
    <ellipse cx="465" cy="181" rx="18" ry="12"/><ellipse cx="465" cy="220" rx="18" ry="12"/><ellipse cx="465" cy="259" rx="18" ry="12"/>
  </g>
  <g fill="#252321" stroke="url(#gold)" stroke-width="3">
    <circle cx="326" cy="181" r="10"/><circle cx="326" cy="220" r="10"/><circle cx="326" cy="259" r="10"/>
    <circle cx="474" cy="181" r="10"/><circle cx="474" cy="220" r="10"/><circle cx="474" cy="259" r="10"/>
  </g>
  <path d="M399 322V76" stroke="#f2eee5" stroke-opacity=".85" stroke-width="2"/>`);
}

function tunerSet(bearing, supplied) {
  const button = supplied ? "#d8c7a7" : "#f2e7d2";
  return base(`
  <g transform="rotate(-11 400 300)">
   <ellipse cx="400" cy="335" rx="310" ry="170" fill="#000" opacity=".6" filter="url(#shadow)"/>
   <path d="M188 156 Q400 126 612 156 L612 232 Q400 207 188 232Z" fill="#111" stroke="#777873" stroke-width="3"/>
   <path d="M188 368 Q400 393 612 368 L612 444 Q400 470 188 444Z" fill="#111" stroke="#777873" stroke-width="3"/>
   <path d="M200 171 Q400 146 600 171" fill="none" stroke="#fff" stroke-opacity=".58" stroke-width="5"/>
   <path d="M200 383 Q400 410 600 383" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>
   <g fill="url(#metal)" stroke="#333" stroke-width="4">
    <rect x="265" y="164" width="268" height="58" rx="26"/><rect x="265" y="378" width="268" height="58" rx="26"/>
    <rect x="333" y="139" width="40" height="108" rx="17"/><rect x="400" y="136" width="40" height="114" rx="17"/><rect x="467" y="139" width="40" height="108" rx="17"/>
    <rect x="333" y="352" width="40" height="108" rx="17"/><rect x="400" y="348" width="40" height="114" rx="17"/><rect x="467" y="352" width="40" height="108" rx="17"/>
   </g>
   <g fill="#151515" stroke="#c1a76f" stroke-width="4">
    <circle cx="280" cy="194" r="35"/><circle cx="400" cy="194" r="35"/><circle cx="520" cy="194" r="35"/>
    <circle cx="280" cy="406" r="35"/><circle cx="400" cy="406" r="35"/><circle cx="520" cy="406" r="35"/>
   </g>
   <g fill="${button}" stroke="#514a40" stroke-width="4">
    <path d="M280 161 Q235 140 215 146 Q193 154 201 179 L212 204 Q220 220 242 214 L280 204Z"/>
    <path d="M400 161 Q355 140 335 146 Q313 154 321 179 L332 204 Q340 220 362 214 L400 204Z"/>
    <path d="M520 161 Q565 140 585 146 Q607 154 599 179 L588 204 Q580 220 558 214 L520 204Z"/>
    <path d="M280 396 Q235 375 215 381 Q193 389 201 414 L212 439 Q220 455 242 449 L280 439Z"/>
    <path d="M400 396 Q355 375 335 381 Q313 389 321 414 L332 439 Q340 455 362 449 L400 439Z"/>
    <path d="M520 396 Q565 375 585 381 Q607 389 599 414 L588 439 Q580 455 558 449 L520 439Z"/>
   </g>
   <g fill="none" stroke="#f6f4eb" stroke-opacity=".7" stroke-width="3"><path d="M207 160q14-8 29 0"/><path d="M327 160q14-8 29 0"/><path d="M567 160q14-8 29 0"/></g>
   ${bearing ? `<g fill="#d7d6cf" stroke="#555" stroke-width="4"><circle cx="353" cy="132" r="18"/><circle cx="420" cy="129" r="18"/><circle cx="487" cy="132" r="18"/><circle cx="353" cy="465" r="18"/><circle cx="420" cy="468" r="18"/><circle cx="487" cy="465" r="18"/></g><g fill="#242424"><circle cx="353" cy="132" r="8"/><circle cx="420" cy="129" r="8"/><circle cx="487" cy="132" r="8"/><circle cx="353" cy="465" r="8"/><circle cx="420" cy="468" r="8"/><circle cx="487" cy="465" r="8"/></g>` : ""}
   <g fill="#161616" stroke="#c9c9c0" stroke-width="3"><circle cx="217" cy="160" r="8"/><circle cx="583" cy="160" r="8"/><circle cx="217" cy="440" r="8"/><circle cx="583" cy="440" r="8"/></g>
  </g>`);
}

const falseCutaway = base(`
<g transform="rotate(-5 400 300)">
 <path d="M246 110 Q400 54 554 110 Q636 160 611 246 Q588 291 620 353 Q657 452 581 523 Q500 581 400 576 Q300 581 219 523 Q143 452 180 353 Q212 291 189 246 Q164 160 246 110Z" fill="url(#wood)" stroke="#e6c99d" stroke-width="5"/>
 <path d="M246 110 Q400 54 554 110 Q636 160 611 246 Q588 291 620 353 Q657 452 581 523 Q500 581 400 576 Q300 581 219 523 Q143 452 180 353 Q212 291 189 246 Q164 160 246 110Z" fill="url(#grain)" opacity=".7"/>
 <path d="M209 126 Q400 76 591 126" fill="none" stroke="#f2e5cf" stroke-width="5" opacity=".65"/>
 <path d="M322 27 Q400 12 478 27 L478 227 Q472 260 447 278 L447 329 L353 329 L353 278 Q328 260 322 227Z" fill="url(#ebony)" stroke="#cfb27d" stroke-width="4"/>
 <path d="M400 329v70" stroke="#252321" stroke-width="4"/>
 <ellipse cx="400" cy="400" rx="75" ry="65" fill="#101011" stroke="#d8c28f" stroke-width="6"/><ellipse cx="400" cy="400" rx="60" ry="50" fill="#050505" stroke="#61513c" stroke-width="5"/>
 <path d="M478 154 Q549 132 591 168 Q621 196 604 239 Q592 269 551 271 Q510 270 478 244Z" fill="#0d0e0f" stroke="#d3b87b" stroke-width="5"/>
 <path d="M494 165 Q552 149 582 176 Q603 194 590 225 Q579 246 548 249 Q520 248 494 227Z" fill="#252628" stroke="#f3e2ba" stroke-opacity=".5" stroke-width="3"/>
 <path d="M492 164 Q540 152 574 170" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>
</g>`);

await Promise.all([
  save("public/refs/filetes/ornamento-tampo.webp", ornament),
  save("public/refs/marcacao/sem-marcacao.webp", blankFretboard),
  save("public/refs/marcacao/superior-2mm.webp", sideMarkerFretboard),
  save("public/refs/headstock/nylon-modelo-1.webp", headstock(false)),
  save("public/refs/headstock/nylon-modelo-2.webp", headstock(true)),
  save("public/refs/tarraxas/nylon-ratio-18.webp", tunerSet(false, false)),
  save("public/refs/tarraxas/nylon-ratio-18-bearing.webp", tunerSet(true, false)),
  save("public/refs/tarraxas/nylon-fornecer.webp", tunerSet(false, true)),
  save("public/refs/cutaway/falso-cutaway.webp", falseCutaway),
]);
