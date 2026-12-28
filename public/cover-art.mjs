function navigationArt() {
  const lines = [],
    solids = [],
    marks = [];
  const P = (u, v, z = 0) => [+(407 + u + 0.69 * v).toFixed(2), +(280 - 0.31 * u + 0.75 * v - z).toFixed(2)];
  const dot = (a, b) => P(a, b).join(' ');
  let seed = 839;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const box3 = (a, b, l, w, z = 0) => [P(a, b, z), P(a + l, b, z), P(a + l, b + w, z), P(a, b + w, z)];
  const face = (pts, f, s = 'none', w = 0.7) =>
    `<polygon points="${pts.join(' ')}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const edge = (start, end, s, w = 1) => `<path d="M${start}L${end}" stroke="${s}" stroke-width="${w}" />`;
  const grav = (x, y, n, s = 10) =>
    `<text x="${x}" y="${y}" font-family="monospace" font-size="${s}" fill="#9ebaeb" letter-spacing="1.7">${n}</text>`;
  for (let u = -800; u < 800; u += 20)
    lines.push(edge(P(u, -560), P(u, 560), u % 100 ? '#182744' : '#253d63', u % 100 ? 0.65 : 1));
  for (let v = -600; v < 600; v += 20)
    lines.push(edge(P(-720, v), P(720, v), v % 100 ? '#192c50' : '#243b61', v % 100 ? 0.65 : 1));
  for (let u = -500; u <= 500; u += 100)
    for (let v = -400; v <= 400; v += 100)
      lines.push(edge(P(u - 3, v), P(u + 3, v), '#3b527c'), edge(P(u, v - 3), P(u, v + 3), '#3b527c'));
  const aisle = (x, y, l, w, h, id) => {
    const floor = box3(x, y, l, w),
      roof = box3(x, y, l, w, h),
      [A, B, C, D] = roof;
    if (A[0] > 838 || C[0] < -16 || B[1] > 590 || floor[3][1] < -16) return;
    const dark = '#121d34',
      rim = '#5377a9';
    const segs = Math.floor(l / 32);
    let s =
      face(box3(x - 9, y + 8, l + 14, w + 6), '#050c1ab5') +
      face(box3(x - 3, y + 3, l + 4, w + 2), '#070d1d') +
      face([D, C, floor[2], floor[3]], 'url(#rackside)', '#364f75') +
      face([C, B, floor[1], floor[2]], '#142a48', '#30456a');
    for (let j = 0; j < segs; j++) {
      const dx = x + (j * l) / segs + 1,
        span = l / segs - 2;
      s += edge(P(dx, y + w, h - 1), P(dx, y + w, 1), '#405d85', 0.75);
      for (let k = 0; k < 3; k++) {
        const lo = (k * (h - 5)) / 3 + 4;
        s += edge(P(dx, y + w, lo - 1), P(dx + span, y + w, lo - 1), '#384c72', 1);
        let tone = ['#2f466d', '#304e7e', '#1c3352', '#375583', '#456ca0', '#1b2c4c'][Math.floor(rnd() * 6)];
        for (let z = 1; z < span - 1; z += 5) {
          let height = ((h - 5) / 3) * (0.36 + rnd() * 0.55);
          s += edge(
            P(dx + z, y + w, lo),
            P(dx + z, y + w, lo + height),
            rnd() > 0.16 ? tone : '#273a58',
            3.4
          );
        }
      }
    }
    s += face(roof, 'url(#racktop)', '#597cac', 0.95);
    s +=
      edge(D, C, '#9cc3fd', 1.25) +
      edge(A, B, '#456498', 1) +
      edge(P(x, y + w / 2, h), P(x + l, y + w / 2, h), '#162a49', 1);
    for (let i = 0; i < segs; i++) {
      const xx = x + (i * l) / segs;
      for (let j = 0; j < 2; j++) {
        const yy = y + (j * w) / 2;
        s += face(
          box3(xx + 1, yy + 1, l / segs - 2, w / 2 - 2, h + 0.2),
          rnd() > 0.65 ? '#4d6fa157' : '#152b4c35',
          '#172e53',
          0.65
        );
        if (rnd() > 0.58) {
          s += edge(P(xx + 4, yy + w / 2 - 3, h + 1), P(xx + 11, yy + w / 2 - 3, h + 1), '#7797c9', 1.3);
        }
      }
    }
    s += edge(B, C, '#7899ce', 1.1) + edge(C, floor[2], '#5273a2', 1);
    if (id) {
      const center = P(x + l, y + w / 2, h * 0.33);
      s += `<g transform="translate(${center}) skewY(-17)"><rect x="-12" y="-13" width="24" height="17" rx="1" fill="#121d39" stroke="#7993c9" stroke-width=".7"/><text fill="#c6d9fc" y="0" text-anchor="middle" font-family="monospace" font-size="12">${id}</text></g>`;
    }
    solids.push({ depth: P(x + l / 2, y + w / 2)[1], s });
  };
  for (let r = -3; r <= 2; r++) {
    for (let col = -2; col <= 2; col++) {
      const x = -126 + 246 * col,
        y = r * 120 + 37;
      const id = (r + 3) * 5 + col + 3;
      if ((r === -2 && col === 1) || (r === 1 && col === -1)) continue;
      if (Math.abs(r) >= 2 && col % 2 === 0) {
        for (let k = 0; k < 3; k++) aisle(x + k * 66, y, 55, 43, 16 + rnd() * 10, '');
      } else aisle(x, y, 187, 43, 32, ('0' + id).slice(-2));
    }
  }
  const route = [
    [-331, 120],
    [-155, 120],
    [-155, 0],
    [91, 0],
    [91, -120],
    [300, -120]
  ].map(([u, v]) => P(u, v, 1));
  const fp = route[0],
    lp = route.at(-1),
    d = 'M' + route.join('L');
  const ring = (x, y, end) =>
    `<g transform="translate(${x},${y})"><ellipse rx="25" ry="18" fill="#245bff45" stroke="#729dff"/><ellipse rx="14" ry="10" fill="#1e55eb" stroke="#d7efff" stroke-width="2"/><ellipse rx="6" ry="4" fill="white"/>${end ? `<g class="pin"><path d="M0 -3C-6 -15 -19 -25 -19 -38A19 19 0 1 1 19 -38C19 -25 6 -15 0 -3Z" fill="#eff5ff" stroke="#a9cdff"/><circle cy="-38" r="7" fill="#204edb"/></g>` : ''}</g>`;
  return `<svg class="mapArt" viewBox="0 0 820 560" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="none">
 <defs>
 <linearGradient id="racktop" x1="0" y1="0" x2=".28" y2="1"><stop stop-color="#435e88"/><stop offset="1" stop-color="#243d68"/></linearGradient>
 <linearGradient id="rackside" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#16233b"/><stop offset="1" stop-color="#0b162c"/></linearGradient>
 <radialGradient id="edges"><stop offset=".46" stop-color="#061331" stop-opacity="0"/><stop offset="1" stop-color="#040b1e" stop-opacity=".42"/></radialGradient>
 <radialGradient id="blueFall"><stop stop-color="#194fe9" stop-opacity=".26"/><stop offset="1" stop-color="#0e2765" stop-opacity="0"/></radialGradient>
 <filter id="softblue" x="-60%" y="-70%" width="220%" height="240%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="10"/></filter>
 </defs>
 <rect width="820" height="560" fill="#0e1a31"/>${lines.join('')}
 ${solids
   .sort((a, b) => a.depth - b.depth)
   .map((i) => i.s)
   .join('')}
 <rect width="820" height="560" fill="url(#blueFall)"/><rect width="820" height="560" fill="url(#edges)"/>
 <g stroke-linejoin="round" stroke-linecap="round">
 <path d="${d}" stroke="#5174bb" stroke-dasharray="2 8" stroke-width="2.5"/>
 <g class="route-lines">
 <path pathLength="100" d="${d}" stroke="#104bff" stroke-width="25" filter="url(#softblue)"/>
 <path pathLength="100" d="${d}" stroke="#1351ff" stroke-width="15"/>
 <path pathLength="100" d="${d}" stroke="#78b6ff" stroke-width="7.5"/>
 <path pathLength="100" d="${d}" stroke="#f4fbff" stroke-width="3.3"/>
 </g></g>
 ${ring(...fp, false)}${ring(...lp, true)}
 <g class="trackDot" style="offset-path:path('${d}');offset-rotate:auto;offset-distance:100%"><circle r="27" fill="#326aff3d" stroke="#baddff" stroke-width="1"/><path d="M18 0L-11 13L-5 0L-11 -13Z" stroke="#15388b" stroke-width="2" fill="#fff" stroke-linejoin="round"/></g>
 </svg>`;
}

function vilviaArt() {
  // Flat ink separations, with a small repeating dry-ink texture.
  let seed = 9245;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ink = () =>
    Array.from({ length: 195 }, () => {
      const x = Math.floor(rand() * 137),
        y = Math.floor(rand() * 113);
      return 'M' + x + ' ' + y + 'l' + (rand() > 0.09 ? '1.1 .2' : '2.4 -.8');
    }).join('');
  const pine = (x, y, h, w, c, lean = 0) =>
    `<path fill="${c}" transform="translate(${x} ${y}) rotate(${lean}) scale(${w / 100} ${h / 100})" d="M47 0H53V-14L99 -12 74 -37 89 -35 65 -59 76 -57 50 -100 23 -56 35 -59 10 -36 24 -38 0 -12 47 -14Z"/>`;
  const grove = (a, b, y, h, c, num) => {
    let line = '';
    for (let i = 0; i < num; i++) {
      const t = i / (num - 1);
      const ht = Math.round(h * (0.5 + rand() * 0.65));
      const x = Math.round(a + (b - a) * t - ht * 0.17);
      line += pine(
        x,
        Math.round(y + Math.sin(7 * t) * 5),
        ht,
        Math.round(ht * (0.22 + rand() * 0.31)),
        c,
        Math.round(rand() * 5 - 3)
      );
    }
    return line;
  };
  const cottage = (x, y, s, wall, light) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-39 0v-30h55V0" fill="#326151"/>
    <path d="M-14 0v-31L4-51l21 20V0" fill="${wall}"/>
    <path d="M-36-35v-22h8v29M-45-29l18-24H6l23 24h-6L4-48l-15 19z" fill="#183f36"/>
    <path d="M-31-23h6v9h-6zm11 0h5v9h-5zM1-32h6v7H1zm11 11h6v9h-6z" fill="${light}"/>
    <path d="M-6 0v-19h9V0" fill="#183f36"/>
  </g>`;
  const grasses = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 0Q-5-10-12-13Q-5-13-1-6Q-4-15-2-24Q2-17 2-6Q6-15 14-17L4 0Z"/>`;
  const bird = (x, y, s, r) =>
    `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M-17-7Q-8-7 0-1Q6-8 17-8Q8-5 0 4Q-6-3-17-7" />`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 820 560" preserveAspectRatio="xMidYMid meet" role="img" aria-label="A parent and child walk hand in hand through a sunlit Nordic park towards a lakeside village.">
  <style>
    @keyframes ymv-drift{0%,100%{transform:translate(0,0)}50%{transform:translate(19px,-7px)}}
    @keyframes ymv-breeze{0%,100%{transform:rotate(-.8deg)}50%{transform:rotate(1.3deg)}}
    @keyframes ymv-glints{0%,100%{opacity:.55}50%{opacity:1}}
    @media(prefers-reduced-motion:no-preference){
      .ymv-swifts{animation:ymv-drift 4.5s ease-in-out both}
      .ymv-branch{transform-box:fill-box;transform-origin:50% 100%;animation:ymv-breeze 4s ease-in-out both}
      .ymv-ripples{animation:ymv-glints 4s ease-in-out both}
    }
  </style>
  <defs>
    <linearGradient id="ymv-morning" x2="0" y2="1">
      <stop stop-color="#90baa5"/><stop offset=".48" stop-color="#dce8bc"/>
    </linearGradient>
    <pattern id="ymv-press" width="137" height="113" patternUnits="userSpaceOnUse">
      <path d="${ink()}" stroke="#11392f" opacity=".12" stroke-width="1.25"/>
      <path d="${ink()}" stroke="#ffffd5" opacity=".14" stroke-width="1"/>
    </pattern>
  </defs>
  <path fill="url(#ymv-morning)" d="M0 0h820v560H0z"/>
  <circle cx="402" cy="199" r="151" fill="#fff3ac"/>
  <g fill="#e2efc9" opacity=".78">
    <path d="M98 150q39-8 65-10 15-10 43-5 17-4 34 1l65 6zM531 120q20-6 61-8 20-18 59-4l80 8z"/>
    <path d="M458 162l62-5q13-8 28-2l34 4zM203 176q5-6 37-6l42 3z"/>
  </g>
  <g class="ymv-swifts" fill="#183e33">
    ${bird(435, 119, 1.08, -7)}${bird(482, 97, 0.75, 9)}${bird(465, 148, 0.59, 12)}
  </g>
  <path d="M0 185Q118 161 189 195T373 224Q423 223 520 188T820 215V310H0Z" fill="#a9c5a1"/>
  <path d="M0 214Q122 169 245 206T490 231Q568 199 654 208L820 226V306H0Z" fill="#78a88a"/>
  ${grove(70, 314, 238, 32, '#78a88a', 36)}
  ${grove(495, 805, 236, 36, '#78a88a', 39)}
  <path d="M0 228Q190 211 300 236Q458 251 576 226T820 214V301H0Z" fill="#538876"/>
  <path d="M0 246H820V319H0Z" fill="#9dc6ac"/>
  <path d="M192 248h119l-43 4zm260 6h109l-47 4zM343 273l84-3 74 5-65 3z" fill="#d0dfac"/>
  <path class="ymv-ripples" d="M371 247h61m-46 6h57m-94 6h63m-30 6h85m-92 7h43m-77 9h98" stroke="#fff4b1" stroke-width="3"/>
  <path fill="#40735c" d="M405 273q114-32 174-31t241-69v132Z"/>
  ${grove(565, 800, 255, 86, '#40735c', 23)}
  ${pine(694, 251, 154, 59, '#235847', 2)}
  ${pine(620, 256, 99, 36, '#255d49', -2)}
  ${pine(527, 268, 69, 28, '#386d56')}
  ${cottage(591, 266, 0.9, '#ffecaa', '#f9e99c')}
  ${cottage(674, 271, 1.13, '#c9805d', '#fff3b7')}
  ${cottage(544, 277, 0.52, '#d39061', '#feebac')}
  <path d="M320 304Q467 273 606 261T820 277V560H0Z" fill="#b3cf89"/>
  <path d="M0 201Q95 170 207 230Q253 259 340 275Q239 274 198 290H0Z" fill="#285a4c"/>
  ${grove(4, 225, 249, 75, '#285a4c', 23)}
  ${pine(206, 259, 106, 38, '#285a4c')}
  ${pine(249, 272, 74, 28, '#285a4c', -1)}
  <path d="M0 239Q98 227 276 276T559 325L820 336V560H0Z" fill="#83ac78"/>
  <path d="M0 281Q146 317 301 294T654 289Q788 309 820 289V560H0Z" fill="#c6dc93"/>
  <path d="M820 257Q785 268 689 284T459 361L820 381Z" fill="#729e67"/>
  <path d="M0 269Q69 264 155 299T378 350Q158 382 0 352Z" fill="#4a835d"/>
  <path d="M0 351Q242 295 372 375T820 347V560H0Z" fill="#8bb570"/>
  <path d="M0 325Q84 313 168 351T467 424L353 560H0Z" fill="#427e5b"/>
  <path d="M820 278Q670 296 616 337T413 430L468 560H820Z" fill="#417758"/>
  <path d="M580 265C505 272 474 289 500 299S603 314 542 328C462 345 271 322 268 364C265 396 590 398 509 457Q433 520 688 560H115C196 480 384 474 389 438C398 409 228 400 231 362C237 313 444 342 533 320C561 314 504 311 486 302Q440 280 576 265Z" fill="#f3e8a9"/>
  <g fill="#799860" opacity=".55"><path d="M366 452l-53 108h-60l105-106zm33 6-5 102h-39l37-105zm53-1 29 103h-32l-7-104zm14-4 77 107h-32l-55-104z"/></g>
  <path d="M0 319Q60 278 178 322T323 419L0 408ZM820 326Q669 300 574 380Q545 409 512 416L820 440Z" fill="#2a604b"/>
  ${pine(101, 336, 272, 96, '#1d4e40', -3)}
  ${pine(158, 351, 168, 62, '#1d4e40', 4)}
  ${pine(661, 373, 244, 99, '#1a4c3b', 2)}
  ${pine(622, 380, 137, 45, '#215a42', 1)}
  <path d="M0 286Q168 324 254 419L248 454H0ZM820 312Q662 310 562 447L820 505Z" fill="#1e513e"/>
  <path d="M0 371Q193 366 326 427Q260 480 144 560H0ZM820 358Q617 349 500 477Q516 527 687 560H820Z" fill="#32684a"/>
  <g fill="#194531">
    <path d="M0 164H20Q89 192 92 268Q124 242 153 276Q190 304 152 362L0 407Z"/>
    <path d="M820 201Q773 191 744 240Q708 293 761 363L820 401Z"/>
  </g>
  ${pine(-60, 422, 481, 215, '#103b31', -2)}
  ${pine(703, 431, 499, 217, '#103b31', 2)}
  <path d="M0 358Q94 321 166 383Q204 420 317 439Q228 489 141 560H0ZM820 358Q691 340 627 413T501 477Q508 505 679 560H820Z" fill="#174533"/>
  <path d="M0 392Q75 364 166 431Q205 459 282 471Q230 498 231 560H0ZM820 382Q718 374 674 429T515 485Q547 545 584 560H820Z" fill="#0c332b"/>
  <path d="M0 0H278Q270 26 236 28Q233 50 202 49Q179 77 147 61Q151 88 125 96Q99 107 83 92Q77 145 38 138L0 162ZM820 0H581Q584 19 606 20Q604 48 641 44Q649 67 676 53Q691 75 717 60Q700 87 728 97Q744 99 753 91Q748 136 820 145Z" fill="#174937"/>
  <path d="M0 0H186Q178 26 146 16Q134 41 111 42Q106 62 68 64L0 132ZM820 0H650Q689 32 707 24Q727 58 757 51L820 105Z" fill="#0b3329"/>
  <path d="M-30 450Q55 303 38 97L12 0H66L70 133Q71 279 119 451ZM56 156Q106 65 197 30Q133 58 74 151ZM63 215Q44 154 0 135V156Q39 177 47 245ZM742 443Q760 266 777 164T772 0H826V450ZM774 183Q742 101 666 39Q760 98 784 163Z" fill="#0b3028"/>
  <path d="M60 181Q80 136 115 131M133 77Q147 73 176 77M721 100Q689 83 656 87" stroke="#0b3028" stroke-width="4" fill="none"/>
  <g class="ymv-branch" fill="#285f47">
    <path d="M103 136Q107 112 131 109Q125 128 103 136M110 135Q134 127 147 149Q120 151 110 135M164 77Q187 60 207 66Q194 86 164 77M161 76Q184 77 188 101Q162 99 161 76M675 87Q654 93 640 122Q670 120 675 87M661 88Q640 72 621 81Q637 96 661 88M689 92Q685 107 703 120Q705 95 689 92"/>
  </g>
  <g fill="#0d312b">
    <path d="M353 397L359 436 356 450Q345 459 360 458L368 456 373 437 375 417 380 397Z"/>
    <path d="M376 399L384 429 388 454Q389 460 398 460H408Q413 456 399 450L399 418 401 399Z"/>
    <path d="M372 311Q353 313 348 330L343 368 348 374 354 369 360 342Q362 365 342 405Q373 416 409 406Q398 368 402 341L411 356 430 369Q437 372 436 365L422 348 408 321Q404 314 388 311L388 301H372Z"/>
    <path d="M393 291Q396 296 399 298L395 300Q396 311 388 309L371 308Q365 305 365 294Q361 279 377 277Q392 275 393 291Z"/>
    <circle cx="365" cy="281" r="8.5"/>
    <path d="M444 413L441 430Q438 444 443 454Q440 461 449 460H456Q457 456 450 453L453 421ZM459 419L461 439 458 451Q460 459 466 454L473 440 476 419Z"/>
    <path d="M455 377Q447 377 438 368Q431 361 429 366Q426 371 437 381L444 388L439 424Q459 429 480 424L472 389L487 376 500 357Q502 350 496 351L481 368 465 377Z"/>
    <path d="M449 356L445 364L449 365Q446 372 455 373L454 380H467L468 372Q477 365 470 355Z"/>
  </g>
  <path d="M367 307L393 309 395 316 368 316Z" fill="#417257"/>
  <path d="M369 309Q355 314 338 306Q345 320 367 316L356 332Q371 330 377 315Z" fill="#255848"/>
  <path d="M363 326Q355 354 364 372L390 371Q397 340 390 326Q376 317 363 326" fill="#245445"/>
  <path d="M364 338Q376 341 389 337M371 357H382" fill="none" stroke="#103c31" stroke-width="2"/>
  <path d="M445 357Q445 342 460 342T474 360L445 359Z" fill="#bf643f"/>
  <circle cx="462" cy="340" r="4.7" fill="#bd663d"/>
  <path d="M444 354L476 357 475 364 443 360Z" fill="#913e2e"/>
  <path d="M451 374L471 375 469 381 451 380Z" fill="#cf7140"/>
  <g class="ymv-swifts">
    <path d="M512 335Q501 328 506 324Q512 321 513 331Q517 319 523 323Q528 330 512 335" fill="#c9633e"/>
    <path d="M512 335Q520 328 521 334Q518 339 512 335" fill="#94372c"/>
  </g>
  <g fill="#dce88c" class="ymv-branch">
    ${grasses(135, 490, 1.4, '#59865e')}${grasses(702, 524, 1.6, '#50845f')}
    ${grasses(223, 515, 0.78, '#b3d381')}${grasses(593, 509, 0.87, '#a4bf73')}
  </g>
  <path d="M0 438Q31 415 49 451Q74 424 114 453T194 505L219 560H0ZM820 441Q777 409 748 454Q714 433 681 483Q634 469 601 560H820Z" fill="#0a2824"/>
  <g fill="#4c7b53">
    <path d="M31 546Q3 480 25 464Q46 491 39 520Q56 474 92 471Q92 503 59 529Q104 497 129 519Q110 552 31 546M777 555Q720 539 711 498Q756 510 772 541Q745 475 794 447Q806 509 777 555"/>
  </g>
  <path d="M126 527l-6-76m4 37q19-19 31-20m500 73 14-103m-10 58 37-37m-534 96 24-75" stroke="#9ab875" fill="none" stroke-width="2.5"/>
  <g fill="#e8ea90">
    <circle cx="120" cy="451" r="7"/><circle cx="155" cy="468" r="5"/><circle cx="669" cy="438" r="7"/>
    <circle cx="696" cy="459" r="5"/><circle cx="186" cy="480" r="5"/>
  </g>
  <g opacity=".8">
    ${grasses(282, 454, 0.58, '#87a254')}${grasses(192, 433, 0.8, '#406644')}${grasses(590, 413, 0.55, '#8da35c')}${grasses(552, 465, 0.67, '#668a51')}
    ${grasses(618, 482, 0.62, '#426a4d')}${grasses(68, 496, 1.3, '#54825a')}${grasses(196, 530, 1.6, '#355d50')}
    <path d="M353 493l10 0m-58 28 16-2m108 15 9-1m52-113 6 1m-212-46 6 1m135-36h7m66-31h4" stroke="#bdbd78" stroke-width="2.6"/>
    <path d="M69 443q-18-32 4-57q11 27-4 57M84 451q4-32 38-41q-2 27-38 41M737 428q-33-10-42-34q32-4 42 34M737 406q-11-25 16-46q5 30-16 46" fill="#397351"/>
    <path d="M142 501q-2-26 20-25q2 13-20 25M122 511q-26-14-25-37q28 11 25 37M662 499q-35-11-36-41q29 8 36 41M664 479q12-43 34-36q-12 30-34 36" fill="#678f53"/>
  </g>
  <path d="M0 0h820v560H0z" fill="url(#ymv-press)" pointer-events="none"/>
  </svg>`;
}

function suknaArt() {
  // Adjacent cubic curves form a fan of silk, narrowing where the cloth gathers.
  const folds = [
    [-165, -293, -358, -390],
    [18, -83, -322, -338],
    [139, 86, -254, -277],
    [201, 151, -94, -204],
    [379, 347, 34, -93],
    [455, 426, 149, 8],
    [651, 589, 211, 83],
    [729, 685, 387, 223],
    [857, 756, 427, 272],
    [1020, 931, 785, 424],
    [1112, 1070, 828, 567],
    [1181, 1095, 874, 610],
    [1335, 1288, 1075, 821],
    [1470, 1375, 1223, 984]
  ];
  const silk = ['21131f', '382331', '523744', '755561', '997883', 'bb9c9b', 'debfaf', 'ffe8cc'].map((h) =>
    h.match(/../g).map((s) => parseInt(s, 16))
  );
  const paths = Array.from({ length: 112 }, () => '');
  let seed = 391;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const round = (x) => Math.round(x * 10) / 10;
  const bell = (x) => Math.exp(-x * x);
  for (let i = 1; i < folds.length; i++) {
    const a = folds[i - 1],
      b = folds[i];
    const count = Math.ceil(Math.max(...a.map((v, k) => b[k] - v)) * 0.89);
    const crest = 0.34 + 0.17 * Math.sin(i * 1.72),
      shine = 0.72 + 0.23 * Math.cos(i * 2.7);
    for (let n = 0; n < count; n++) {
      const t = n / count,
        k = t - crest;
      const x = a.map((v, j) => round(v + (b[j] - v) * t));
      const l =
        0.045 +
        shine *
          (0.5 * bell(k / (k < 0 ? 0.21 : 0.35)) +
            0.33 * bell(k / 0.085) +
            0.11 * bell((k - 0.15) / 0.055) +
            0.09 * bell((k + 0.22) / 0.043)) +
        0.04 * (rand() - 0.5) +
        0.01 * Math.sin(n * 2);
      const tone = Math.max(0, Math.min(111, Math.round(l * 111)));
      paths[tone] += 'M' + x[0] + ' -1C' + x[1] + ' 190 ' + x[2] + ' 363 ' + x[3] + ' 561';
    }
  }
  const cloth = paths
    .map((d, i) => {
      const tone = i / 16,
        k = Math.floor(tone);
      const rgb = silk[k].map((c, j) => Math.round(c + (silk[k + 1][j] - c) * (tone - k)));
      return d ? '<path stroke="rgb(' + rgb.join(',') + ')" d="' + d + '"/>' : '';
    })
    .join('');
  const fibres = Array.from(
    { length: 430 },
    () =>
      'M' +
      round(rand() * 64) +
      ' ' +
      round(rand() * 64) +
      'l' +
      round(0.36 + rand() * 1.25) +
      ' ' +
      round(rand() - 0.5)
  ).join('');
  const twine = (d) => `<g fill="none" stroke-linecap="round">
    <path d="${d}" stroke="#210f13" stroke-width="5.6" opacity=".8" transform="translate(1 1.8)"/>
    <path d="${d}" stroke="#5d3925" stroke-width="5.3"/>
    <path d="${d}" stroke="#c49261" stroke-width="3.9" transform="translate(-.45 -.3)"/>
    <path d="${d}" stroke="#ffeac1" stroke-width="1.4" transform="translate(-1 -.35)"/>
    <path d="${d}" stroke="#5e3d20" stroke-width="4" stroke-dasharray=".65 2" opacity=".55"/>
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 820 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
  <style>
    @media(prefers-reduced-motion:no-preference){
      .ym-sukna-swing{transform-origin:298px 0;animation:ym-sukna-settle 1.9s ease-in-out both}
      @keyframes ym-sukna-settle{0%{transform:rotate(5deg)}36%{transform:rotate(-1.6deg)}68%{transform:rotate(.45deg)}100%{transform:rotate(0)}}
    }
  </style>
  <defs>
    <radialGradient id="ysk-light" cx="25%" cy="20%" r="80%">
      <stop stop-color="#f8ddc0" stop-opacity=".3"/><stop offset=".46" stop-color="#c59a96" stop-opacity=".03"/>
      <stop offset=".77" stop-color="#180f17" stop-opacity=".3"/><stop offset="1" stop-color="#130d14" stop-opacity=".58"/>
    </radialGradient>
    <linearGradient id="ysk-dusk" x1="20%" y1="0%" x2="65%" y2="100%">
      <stop stop-color="#190b1b" stop-opacity=".6"/><stop offset=".36" stop-color="#482436" stop-opacity=".01"/>
      <stop offset=".69" stop-color="#271d26" stop-opacity=".55"/><stop offset=".89" stop-color="#8f6e70" stop-opacity=".12"/>
      <stop offset="1" stop-color="#220f20" stop-opacity=".21"/>
    </linearGradient>
    <linearGradient id="ysk-stock" x1="8%" y1="0%" x2="82%" y2="100%">
      <stop stop-color="#ebdccc"/><stop offset=".31" stop-color="#fff5e3"/><stop offset=".73" stop-color="#ebdecb"/><stop offset="1" stop-color="#cfb49f"/>
    </linearGradient>
    <linearGradient id="ysk-brass" x1="3%" y1="12%" x2="92%" y2="85%">
      <stop stop-color="#77532c"/><stop offset=".22" stop-color="#fff6c1"/><stop offset=".36" stop-color="#c49654"/>
      <stop offset=".52" stop-color="#673b26"/><stop offset=".68" stop-color="#cc995e"/><stop offset=".79" stop-color="#fff0b0"/>
      <stop offset="1" stop-color="#693728"/>
    </linearGradient>
    <pattern id="ysk-grain" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="${fibres}" stroke="#2f150b" opacity=".5" stroke-width=".58"/>
      <path d="${fibres}" stroke="#fff" opacity=".8" stroke-width=".65" transform="translate(.25 .65)"/>
    </pattern>
    <pattern id="ysk-weft" width="3.8" height="3.8" patternUnits="userSpaceOnUse" patternTransform="rotate(29)">
      <path d="M0 1H4M0 3H4" stroke="#fff2db" opacity=".11" stroke-width=".5"/>
      <path d="M1 0V4M3 0V4" stroke="#321226" opacity=".18" stroke-width=".55"/>
    </pattern>
    <filter id="ysk-blur" x="-35%" y="-35%" width="180%" height="180%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="11"/>
    </filter>
  </defs>
  <path fill="#422a37" d="M0 0h820v560H0z"/>
  <g stroke-width="2.6" fill="none">${cloth}</g>
  <path fill="url(#ysk-light)" d="M0 0h820v560H0z"/>
  <path fill="url(#ysk-dusk)" d="M0 0h820v560H0z"/>
  <path fill="url(#ysk-weft)" d="M0 0h820v560H0z"/>
  <path fill="url(#ysk-grain)" opacity=".21" d="M0 0h820v560H0z"/>
  <g class="ym-sukna-swing">
    <g transform="translate(368 154) rotate(-17)">
      <g filter="url(#ysk-blur)" fill="#10050b">
        <path opacity=".6" d="M-116 -18H144V330H-116Z"/>
        <path opacity=".55" d="M-104 9H156V353H-104Z"/>
      </g>
      ${twine('M-62 -213Q-22 -127 -6 -37L-1 0')}
      <path fill="#886b53" d="M-130 -37H131V312H-129Z"/>
      <path fill="#bd9e81" d="M-130 -38H130V311H-130Z"/>
      <path fill="url(#ysk-stock)" d="M-130 -39H130V309H-130Z"/>
      <path fill="url(#ysk-grain)" opacity=".39" d="M-130 -39H130V309H-130Z"/>
      <path d="M-130 309V-39H130" fill="none" stroke="#fffae8" stroke-width="1"/>
      <circle cy="1.8" cx=".8" r="13.8" fill="#946445" opacity=".48"/>
      <circle r="13.5" fill="url(#ysk-brass)" stroke="#936633" stroke-width=".6"/>
      <circle r="10.6" fill="none" stroke="#684624" opacity=".65"/>
      <circle r="9.5" fill="url(#ysk-brass)" transform="rotate(180)"/>
      <circle r="7.5" fill="#251722"/>
      <path d="M-7 0A7 7 0 0 1 7 0" fill="#100710"/>
      ${twine('M-23 -211Q19 -106 4 -33L-3 -3Q-3 3 2 2Q5 2 4 -3L1 -40Q-3 -76 -4 -92')}
      ${twine('M-7 -79Q-3 -75 6 -78M-7 -76Q-1 -72 6 -75M-7 -73Q-1 -69 6 -72')}
      <g text-anchor="middle" fill="#412c31">
        <text y="148" font-family="Instrument, 'Instrument Serif', 'Times New Roman', serif" font-weight="400" font-size="87" letter-spacing="-3.3">Sukna</text>
        <text x="2.6" y="177" font-family="Arial,sans-serif" font-size="10.8" font-weight="500" letter-spacing="5.3">COLLECTION</text>
        <text y="264" font-size="21" font-family="'Times New Roman', serif" direction="rtl">سكنى</text>
      </g>
    </g>
  </g>
  </svg>`;
}

function screenArt(staff) {
  const color = staff ? '#acd6fb' : '#8de1ca',
    shade = staff ? '#2753a5' : '#065562',
    bg = staff ? '#467bc4' : '#077775';
  let pattern = Array.from({ length: staff ? 16 : 21 }, (_, i) =>
    staff
      ? `<path d="M${-840 + i * 100} 610l680 -665h48L${-792 + i * 100} 610z" stroke="${color}" stroke-width=".8" fill="${i % 2 ? '#ffffff0d' : 'transparent'}"/>`
      : `<path d="M-50 ${120 + i * 17}Q${364 + i * 4} ${650 + i * 14} 540 ${210 + i * 19}T950 ${100 + i * 9}" stroke="${color}" stroke-width="1.4" fill="none"/>`
  ).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 820 560"><defs><linearGradient id="glass" x2="0.7" y2="1"><stop stop-color="${bg}"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs>
 <rect width="820" height="560" fill="url(#glass)"/><g opacity=".68">${pattern}</g>
 <g transform="translate(113 61)"><g class="product-window">
 <rect width="594" height="444" rx="10" y="12" x="5" fill="#021126" opacity=".22"/>
 <rect width="594" height="444" rx="10" fill="#13191f" stroke="#fcffff9c" stroke-width="1.5"/>
 <g fill="#e1e9ed"><circle cx="18" cy="17" r="3.5"/><circle cx="30" cy="17" r="3.5" opacity=".65"/><circle cx="42" cy="17" r="3.5" opacity=".45"/></g>
 <rect x="177" y="7" width="240" height="19" fill="#31373e" rx="4"/><text x="297" y="20" text-anchor="middle" fill="#e4eef0" font-family="DM" font-size="10">${staff ? 'staffsync-app.vercel.app' : 'autoops-8p17.onrender.com'}</text>
 <image href="${staff ? 'assets/staffsync.webp' : 'assets/autoops.webp'}" x="4" y="34" width="586" height="407" preserveAspectRatio="xMidYMin slice"/></g></g></svg>`;
}
function stackArt() {
  let scene = '';
  for (let i = 0; i < 3; i++) {
    const y = 70 + 114 * (2 - i),
      x = 135,
      lines = Array.from(
        { length: 5 },
        (_, k) =>
          `<path d="M${65 + (k % 3) * 16} ${76 + 18 * k}h${135 + (((i + k) * 77) % 186)}" stroke="${i === 2 ? '#7662c4' : '#e0dbff'}" stroke-width="6"/>`
      ).join('');
    scene += `<g transform="translate(${x} ${y + 115})"><g style="--j:${i}" class="plane"><g transform="matrix(.96 -.284 .42 .82 0 0)"><rect rx="7" y="9" width="494" height="202" fill="#18152f" stroke="#a795fd" stroke-width="1.5"/><rect rx="7" width="494" height="202" fill="${['#473098', '#7f6bd4', '#eae5ff'][i]}" stroke="#cbbdff" stroke-width="2"/><text x="37" y="48" font-family="DM" font-weight="600" font-size="26" fill="${i == 2 ? '#251f45' : '#fff'}">${['Project rules', 'Working context', 'Memory'][i]}</text><text x="393" y="53" font-size="42" font-family="Instrument" font-style="italic" fill="${i == 2 ? '#251f45' : '#fff'}">0${i + 1}</text>${lines}<g transform="translate(36 75)" fill="#b9a2ff">${[0, 1, 2, 3, 4].map((a) => `<circle cy="${a * 18}" r="3"/>`).join('')}</g></g></g></g>`;
  }
  return `<svg viewBox="0 0 820 560" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs><pattern id="dotgrid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1" fill="#8b75ca"/></pattern></defs><rect width="820" height="560" fill="#2a214a"/><rect width="820" height="560" fill="url(#dotgrid)"/>${scene}</svg>`;
}

// Only these local illustrations can supply SVG markup. Repository data stays text.
const drawings = new Map([
  ['indoor', navigationArt],
  ['family', vilviaArt],
  ['commerce', suknaArt],
  ['operations', () => screenArt(false)],
  ['people', () => screenArt(true)],
  ['context', stackArt]
]);
const cached = new Map();
let instance = 0;
export function illustration(motif) {
  const draw = drawings.get(motif);
  if (!draw) return null;
  if (!cached.has(motif)) cached.set(motif, draw());
  // A thumbnail, the main stage and its outgoing frame can all coexist.
  const scope = 'art' + ++instance;
  const markup = cached
    .get(motif)
    .replace(/id="([\w-]+)"/g, 'id="' + scope + '-$1"')
    .replace(/url\(#([\w-]+)\)/g, 'url(#' + scope + '-$1)');
  const template = document.createElement('template');
  template.innerHTML = markup;
  const svg = template.content.firstElementChild;
  svg.setAttribute('aria-hidden', 'true');
  svg.querySelector('image')?.addEventListener('error', (event) => {
    const fallback = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    fallback.setAttribute('x', '297');
    fallback.setAttribute('y', '234');
    fallback.setAttribute('text-anchor', 'middle');
    fallback.setAttribute('font-size', '48');
    fallback.setAttribute('fill', '#f7f5ee');
    fallback.textContent = motif === 'people' ? 'StaffSync' : 'AutoOps';
    event.target.replaceWith(fallback);
  });
  return svg;
}
