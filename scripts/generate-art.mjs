/**
 * LUNA-LUXE — local art generator.
 *
 * The site ships with a self-contained, art-directed SVG "studio render"
 * set so product cards never depend on remote photography. Run:
 *
 *   node scripts/generate-art.mjs
 *
 * Every file is deterministic: same seed in, same artwork out.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/art";
mkdirSync(`${OUT}/products`, { recursive: true });

const GOLD = "url(#gold)";
const GOLD_SOFT = "url(#goldSoft)";

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sparkle(x, y, s, opacity = 0.8, color = "#F4C96B") {
  const k = s * 0.16;
  return `<path d="M${x} ${y - s} L${x + k} ${y - k} L${x + s} ${y} L${x + k} ${y + k} L${x} ${y + s} L${x - k} ${y + k} L${x - s} ${y} L${x - k} ${y - k} Z" fill="${color}" opacity="${opacity}"/>`;
}

function gemFacets(cx, cy, rx, ry, light = 0.22) {
  return `
    <g opacity="0.55">
      <path d="M${cx} ${cy} L${cx + rx} ${cy - ry * 0.2} L${cx + rx * 0.55} ${cy + ry * 0.75} Z" fill="#ffffff" opacity="${light * 0.5}"/>
      <path d="M${cx} ${cy} L${cx - rx} ${cy - ry * 0.15} L${cx - rx * 0.5} ${cy - ry * 0.8} Z" fill="#ffffff" opacity="${light}"/>
      <path d="M${cx} ${cy} L${cx + rx * 0.1} ${cy - ry} L${cx + rx * 0.8} ${cy - ry * 0.5} Z" fill="#1b0528" opacity="0.28"/>
      <path d="M${cx} ${cy} L${cx - rx * 0.85} ${cy + ry * 0.55} L${cx - rx * 0.15} ${cy + ry} Z" fill="#1b0528" opacity="0.22"/>
      <path d="M${cx} ${cy} L${cx + rx * 0.9} ${cy + ry * 0.5} L${cx + rx * 0.2} ${cy + ry} Z" fill="#ffffff" opacity="${light * 0.35}"/>
    </g>
    <ellipse cx="${cx - rx * 0.28}" cy="${cy - ry * 0.38}" rx="${rx * 0.3}" ry="${ry * 0.16}" fill="#ffffff" opacity="0.32" transform="rotate(-24 ${cx} ${cy})"/>
    <ellipse cx="${cx + rx * 0.22}" cy="${cy + ry * 0.42}" rx="${rx * 0.34}" ry="${ry * 0.12}" fill="#ffffff" opacity="0.1" transform="rotate(-24 ${cx} ${cy})"/>`;
}

function gem(cx, cy, rx, ry, { fill = "url(#gemAmethyst)", rotation = 0, facets = 0.22 } = {}) {
  return `<g transform="rotate(${rotation} ${cx} ${cy})">
    <ellipse cx="${cx}" cy="${cy}" rx="${rx * 1.06}" ry="${ry * 1.06}" fill="#2a0638" opacity="0.55" filter="url(#blurSoft)"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#f0c9ff" stroke-opacity="0.4" stroke-width="2.5"/>
    ${gemFacets(cx, cy, rx, ry, facets)}
  </g>`;
}

function pearl(cx, cy, r) {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r * 1.12}" fill="#f9e8ff" opacity="0.18" filter="url(#blurSoft)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pearl)"/>
    <circle cx="${cx - r * 0.32}" cy="${cy - r * 0.36}" r="${r * 0.3}" fill="#ffffff" opacity="0.75" filter="url(#blurTiny)"/>
    <circle cx="${cx + r * 0.3}" cy="${cy + r * 0.36}" r="${r * 0.42}" fill="#c9a6d8" opacity="0.22" filter="url(#blurTiny)"/>
  </g>`;
}

function diamond(x, y, r, glow = 0.1) {
  return `<g>
    ${glow > 0 ? `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="#f6ecff" opacity="${glow}" filter="url(#blurTiny)"/>` : ""}
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#diamond)"/>
    <circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.42}" fill="#ffffff" opacity="0.85"/>
  </g>`;
}

function pearGem(cx, cy, w, h, fill, rotation = 0) {
  const top = cy - h / 2;
  const bottom = cy + h / 2;
  const d = `M${cx} ${top} C${cx + w * 0.62} ${top + h * 0.16}, ${cx + w * 0.52} ${bottom - h * 0.12}, ${cx} ${bottom} C${cx - w * 0.52} ${bottom - h * 0.12}, ${cx - w * 0.62} ${top + h * 0.16}, ${cx} ${top} Z`;
  return `<g transform="rotate(${rotation} ${cx} ${cy})">
    <path d="${d}" fill="#2a0638" opacity="0.5" transform="translate(0 10)" filter="url(#blurSoft)"/>
    <path d="${d}" fill="${fill}" stroke="#f0c9ff" stroke-opacity="0.42" stroke-width="2.5"/>
    <path d="M${cx} ${top + h * 0.1} C${cx + w * 0.2} ${top + h * 0.16}, ${cx + w * 0.24} ${bottom - h * 0.34}, ${cx} ${bottom - h * 0.2} C${cx - w * 0.24} ${bottom - h * 0.34}, ${cx - w * 0.2} ${top + h * 0.16}, ${cx} ${top + h * 0.1} Z" fill="#ffffff" opacity="0.12"/>
    <path d="M${cx - w * 0.3} ${cy + h * 0.02} L${cx + w * 0.32} ${cy - h * 0.12}" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2"/>
    <path d="M${cx - w * 0.18} ${cy + h * 0.24} L${cx + w * 0.2} ${cy + h * 0.08}" stroke="#1b0528" stroke-opacity="0.4" stroke-width="3"/>
    <ellipse cx="${cx - w * 0.18}" cy="${cy - h * 0.16}" rx="${w * 0.16}" ry="${h * 0.06}" fill="#ffffff" opacity="0.35" transform="rotate(-20 ${cx} ${cy})"/>
  </g>`;
}

function chain(path, { width = 7, opacity = 1 } = {}) {
  return `<g opacity="${opacity}">
    <path d="${path}" fill="none" stroke="#4a2a10" stroke-width="${width + 2.5}" stroke-linecap="round" opacity="0.55"/>
    <path d="${path}" fill="none" stroke="${GOLD}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="0.1 ${width + 5}"/>
    <path d="${path}" fill="none" stroke="#ffe9ad" stroke-width="1.4" stroke-linecap="round" opacity="0.5"/>
  </g>`;
}

function bail(x, y, r = 26) {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="#4a2a10" stroke-width="9" opacity="0.7"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="7"/>
    <circle cx="${x}" cy="${y - 2}" r="${r}" fill="none" stroke="#ffe9ad" stroke-width="1.6" opacity="0.55"/>
  </g>`;
}

function halo(cx, cy, rx, ry, count = 20, r = 5) {
  let out = "";
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    out += diamond(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r);
  }
  return out;
}

/* ---------------------------------- shapes --------------------------------- */

const pieces = {
  pendant(tint = "amethyst", drop = 1) {
    const fill = tint === "sapphire" ? "url(#gemSapphire)" : "url(#gemAmethyst)";
    return `
      ${chain("M 356 404 C 392 706, 506 872, 600 916 C 694 872, 808 706, 844 404")}
      ${bail(600, 930, 28)}
      ${halo(600, 1038, 92 * drop, 120 * drop, 22, 5)}
      ${gem(600, 1038, 74 * drop, 98 * drop, { fill, facets: 0.26 })}
    `;
  },

  sapphirePendant() {
    return `
      ${chain("M 356 404 C 392 706, 506 872, 600 916 C 694 872, 808 706, 844 404")}
      ${bail(600, 930, 28)}
      ${halo(600, 1036, 102, 126, 24, 5)}
      ${gem(600, 1036, 76, 96, { fill: "url(#gemSapphire)", facets: 0.24 })}
    `;
  },

  dropEarrings(tint = "amethyst") {
    const fill = tint === "sapphire" ? "url(#gemSapphire)" : "url(#gemAmethyst)";
    return [448, 752]
      .map(
        (x, i) => `
        <g transform="translate(${x} 0) rotate(${i ? 4 : -4} 0 500)">
          <path d="M0 386 C 24 390, 34 410, 34 436" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="34" cy="444" r="9" fill="${GOLD}"/>
          <path d="M0 386 L0 452" stroke="${GOLD}" stroke-width="4.5" stroke-linecap="round"/>
          ${diamond(0, 468, 13)}
          <path d="M0 486 L0 502" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>
          ${pearGem(0, 640, 104, 200, fill, i ? 2 : -2)}
          <path d="M-34 548 C -12 534, 12 534, 34 548" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>
        </g>`
      )
      .join("");
  },

  pearlEarrings() {
    return [452, 748]
      .map(
        (x, i) => `
        <g transform="translate(${x} 0) rotate(${i ? 3 : -3} 0 500)">
          <path d="M0 392 C 28 394, 40 416, 40 444" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="40" cy="452" r="9" fill="${GOLD}"/>
          <path d="M0 392 L0 456" stroke="${GOLD}" stroke-width="4.5" stroke-linecap="round"/>
          <path d="M-20 500 C -8 470, 8 470, 20 500" fill="none" stroke="${GOLD}" stroke-width="7"/>
          ${pearl(0, 636, 118)}
          <path d="M-40 522 C -14 502, 14 502, 40 522" fill="none" stroke="${GOLD}" stroke-width="6" opacity="0.9"/>
          <circle cx="0" cy="508" r="11" fill="none" stroke="${GOLD}" stroke-width="4"/>
        </g>`
      )
      .join("");
  },

  ring({ cabochon = false, mode = "halo" } = {}) {
    const stone = cabochon
      ? `<ellipse cx="600" cy="560" rx="96" ry="118" fill="url(#moonstone)" stroke="#dff3ff" stroke-opacity="0.5" stroke-width="2"/>
         <ellipse cx="558" cy="512" rx="34" ry="44" fill="#ffffff" opacity="0.4" filter="url(#blurSoft)" transform="rotate(-18 558 512)"/>
         <path d="M528 600 C 570 646, 630 646, 672 600" fill="none" stroke="#b9d8e8" stroke-opacity="0.35" stroke-width="4"/>`
      : `${halo(600, 548, 120, 142, 24, 5.4)}${gem(600, 548, 94, 116, { facets: 0.26 })}`;

    if (mode === "signet") {
      return `
        <ellipse cx="600" cy="840" rx="206" ry="212" fill="none" stroke="#4a2a10" stroke-width="58" opacity="0.55"/>
        <ellipse cx="600" cy="840" rx="206" ry="212" fill="none" stroke="${GOLD}" stroke-width="48"/>
        <ellipse cx="600" cy="840" rx="206" ry="212" fill="none" stroke="#ffe9ad" stroke-width="3" opacity="0.4"/>
        <ellipse cx="600" cy="840" rx="160" ry="166" fill="none" stroke="#2a1008" stroke-width="10" opacity="0.35"/>
        ${stone}
      `;
    }
    return `
      <ellipse cx="600" cy="856" rx="214" ry="222" fill="none" stroke="#4a2a10" stroke-width="60" opacity="0.5"/>
      <ellipse cx="600" cy="850" rx="212" ry="220" fill="none" stroke="${GOLD}" stroke-width="50"/>
      <ellipse cx="600" cy="850" rx="212" ry="220" fill="none" stroke="#ffe9ad" stroke-width="3" opacity="0.45"/>
      <ellipse cx="600" cy="850" rx="164" ry="170" fill="none" stroke="#2a1008" stroke-width="12" opacity="0.32"/>
      <path d="M444 576 L470 640 L468 692" fill="none" stroke="${GOLD}" stroke-width="10" stroke-linecap="round"/>
      <path d="M756 576 L730 640 L732 692" fill="none" stroke="${GOLD}" stroke-width="10" stroke-linecap="round"/>
      ${stone}
      ${sparkle(560, 500, 34, 0.85)}
    `;
  },

  bracelet({ tennis = false } = {}) {
    const cx = 600;
    const cy = 780;
    const rx = 336;
    const ry = 256;
    let stones = "";
    if (tennis) {
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2 + 0.08;
        stones += diamond(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 15, 0.045);
      }
    } else {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        stones += gem(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 30, 38, { rotation: 12 });
      }
    }
    return `
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#4a2a10" stroke-width="14" opacity="0.5"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${GOLD}" stroke-width="9"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#ffe9ad" stroke-width="2" opacity="0.55" stroke-dasharray="2 17"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx - 20}" ry="${ry - 16}" fill="none" stroke="#ffe9ad" stroke-width="2" opacity="0.2"/>
      ${stones}
      <g transform="translate(${cx + rx} ${cy + 8})">
        <circle r="20" fill="${GOLD}" stroke="#4a2a10" stroke-opacity="0.4"/>
        <circle r="9" fill="#3d2109"/>
      </g>
    `;
  },

  layeredNecklace() {
    return `
      ${chain("M 372 392 C 404 604, 498 748, 600 792 C 702 748, 796 604, 828 392", { width: 5, opacity: 0.85 })}
      ${chain("M 384 398 C 420 672, 506 836, 600 882 C 694 836, 780 672, 816 398", { width: 6 })}
      ${chain("M 396 406 C 436 736, 516 920, 600 962 C 684 920, 764 736, 804 406", { width: 7 })}
      ${gem(600, 800, 26, 34, { rotation: 10 })}
      ${bail(600, 962, 18)}
      ${pearGem(600, 1028, 62, 108, "url(#gemAmethyst)", 8)}
      ${gem(600, 884, 30, 30, { fill: "url(#gemMoon)" })}
    `;
  },

  goldWatch() {
    return `
      <path d="M 486 292 L 714 292 L 690 512 L 510 512 Z" fill="${GOLD}" stroke="#4a2a10" stroke-opacity="0.35"/>
      <path d="M 510 512 L 690 512 L 714 1040 L 486 1040 Z" fill="url(#strap)" stroke="#4a2a10" stroke-opacity="0.35"/>
      <path d="M 470 1040 L 730 1040 L 750 1120 L 450 1120 Z" fill="${GOLD}" opacity="0.95"/>
      <g opacity="0.35" stroke="#3a1f08" stroke-width="2">
        <path d="M 520 560 L 680 560"/><path d="M 516 610 L 684 610"/><path d="M 512 660 L 688 660"/>
        <path d="M 512 890 L 688 890"/><path d="M 516 940 L 684 940"/><path d="M 520 990 L 680 990"/>
      </g>
      <circle cx="600" cy="742" r="228" fill="#4a2a10" opacity="0.55" filter="url(#blurSoft)"/>
      <circle cx="600" cy="742" r="216" fill="${GOLD}" stroke="#4a2a10" stroke-opacity="0.5" stroke-width="3"/>
      <circle cx="600" cy="742" r="196" fill="url(#watchDial)" stroke="#3a1f08" stroke-width="3"/>
      <circle cx="600" cy="742" r="188" fill="none" stroke="#ffe9ad" stroke-opacity="0.35" stroke-width="2"/>
      ${Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const r1 = i % 3 === 0 ? 154 : 166;
        const r2 = 180;
        return `<path d="M${600 + Math.cos(a) * r1} ${742 + Math.sin(a) * r1} L${600 + Math.cos(a) * r2} ${742 + Math.sin(a) * r2}" stroke="#F4C96B" stroke-width="${i % 3 === 0 ? 7 : 3.5}" stroke-linecap="round" opacity="${i % 3 === 0 ? 0.95 : 0.6}"/>`;
      }).join("")}
      <path d="M600 742 L600 620" stroke="#F8F5FA" stroke-width="7" stroke-linecap="round"/>
      <path d="M600 742 L676 786" stroke="#F8F5FA" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
      <path d="M600 742 L540 700" stroke="#D4A044" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
      <circle cx="600" cy="742" r="10" fill="#F4C96B"/>
      <circle cx="600" cy="742" r="4" fill="#2a1008"/>
      <rect x="808" y="722" width="34" height="52" rx="12" fill="${GOLD}"/>
      <path d="M520 640 C 560 596, 640 596, 684 640" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="26" stroke-linecap="round"/>
    `;
  },

  jewellerySet() {
    return `
      ${chain("M 428 380 C 462 600, 526 714, 600 754 C 674 714, 738 600, 772 380", { width: 5.5 })}
      ${bail(600, 768, 20)}
      ${halo(600, 858, 74, 92, 16, 4)}
      ${gem(600, 858, 60, 78, { facets: 0.26 })}
      <g transform="translate(330 1008)">
        <circle r="40" fill="${GOLD}" stroke="#4a2a10" stroke-opacity="0.35" stroke-width="3"/>
        <circle r="30" fill="#2a0638" opacity="0.4"/>
        ${gem(0, 0, 26, 30, { facets: 0.3 })}
      </g>
      <g transform="translate(870 1008)">
        <circle r="40" fill="${GOLD}" stroke="#4a2a10" stroke-opacity="0.35" stroke-width="3"/>
        <circle r="30" fill="#2a0638" opacity="0.4"/>
        ${gem(0, 0, 26, 30, { facets: 0.3 })}
      </g>
      <ellipse cx="600" cy="1086" rx="330" ry="52" fill="none" stroke="${GOLD_SOFT}" stroke-width="2" opacity="0.28"/>
    `;
  },

  pearlHoops() {
    return [430, 770]
      .map(
        (x, i) => `
        <g transform="translate(${x} 0) rotate(${i ? 3 : -3} 0 600)">
          <path d="M0 408 C 0 386, 22 378, 28 398" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>
          <ellipse cx="0" cy="620" rx="132" ry="168" fill="none" stroke="#4a2a10" stroke-width="38" opacity="0.5"/>
          <ellipse cx="0" cy="620" rx="132" ry="168" fill="none" stroke="${GOLD}" stroke-width="28"/>
          <ellipse cx="0" cy="620" rx="132" ry="168" fill="none" stroke="#ffe9ad" stroke-width="3" opacity="0.5"/>
          <ellipse cx="0" cy="620" rx="110" ry="144" fill="none" stroke="#2a1008" stroke-width="5" opacity="0.25"/>
          ${pearl(0, 788, 48)}
        </g>`
      )
      .join("");
  },

  brooch() {
    return `
      <circle cx="600" cy="720" r="220" fill="none" stroke="${GOLD}" stroke-width="18"/>
      <circle cx="600" cy="720" r="220" fill="none" stroke="#ffe9ad" stroke-width="2" opacity="0.4"/>
      ${Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return `<g transform="translate(${600 + Math.cos(a) * 210} ${720 + Math.sin(a) * 210})">${pearGem(0, 0, 54, 92, "url(#gemAmethyst)", (a * 180) / Math.PI + 90)}</g>`;
      }).join("")}
      ${gem(600, 720, 96, 96, { facets: 0.3 })}
      ${sparkle(600, 720, 52, 0.9)}
    `;
  },
};

/* ---------------------------------- scenes --------------------------------- */

function sharedDefs(seed) {
  return `
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5c3a12"/>
      <stop offset="0.2" stop-color="#c28d2e"/>
      <stop offset="0.42" stop-color="#f9e6ac"/>
      <stop offset="0.58" stop-color="#d4a044"/>
      <stop offset="0.78" stop-color="#8a5a1f"/>
      <stop offset="1" stop-color="#eccd85"/>
    </linearGradient>
    <linearGradient id="goldSoft" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a5a1f"/>
      <stop offset="0.5" stop-color="#F4C96B"/>
      <stop offset="1" stop-color="#a8752a"/>
    </linearGradient>
    <linearGradient id="strap" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7a4e16"/>
      <stop offset="0.35" stop-color="#e8c877"/>
      <stop offset="0.55" stop-color="#D4A044"/>
      <stop offset="0.8" stop-color="#8a5a1f"/>
      <stop offset="1" stop-color="#5c3a12"/>
    </linearGradient>
    <radialGradient id="gemAmethyst" cx="0.34" cy="0.28" r="0.85">
      <stop offset="0" stop-color="#f3d4ff"/>
      <stop offset="0.28" stop-color="#c77bf0"/>
      <stop offset="0.62" stop-color="#8a1fbd"/>
      <stop offset="0.86" stop-color="#4a0a6b"/>
      <stop offset="1" stop-color="#220433"/>
    </radialGradient>
    <radialGradient id="gemSapphire" cx="0.34" cy="0.28" r="0.85">
      <stop offset="0" stop-color="#dfe4ff"/>
      <stop offset="0.3" stop-color="#8f9cf5"/>
      <stop offset="0.65" stop-color="#3e35b8"/>
      <stop offset="0.87" stop-color="#1d1468"/>
      <stop offset="1" stop-color="#0a062e"/>
    </radialGradient>
    <radialGradient id="gemMoon" cx="0.35" cy="0.3" r="0.9">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.42" stop-color="#dcecff"/>
      <stop offset="0.75" stop-color="#9fbfe8"/>
      <stop offset="1" stop-color="#5b7fa8"/>
    </radialGradient>
    <radialGradient id="moonstone" cx="0.32" cy="0.26" r="0.9">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.35" stop-color="#e6f5ff"/>
      <stop offset="0.66" stop-color="#b9d8ec"/>
      <stop offset="0.88" stop-color="#8ba9cf"/>
      <stop offset="1" stop-color="#63799c"/>
    </radialGradient>
    <radialGradient id="pearl" cx="0.34" cy="0.28" r="0.82">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.34" stop-color="#fbf3ff"/>
      <stop offset="0.66" stop-color="#e6d2ee"/>
      <stop offset="0.86" stop-color="#c8a9d6"/>
      <stop offset="1" stop-color="#9d7cae"/>
    </radialGradient>
    <radialGradient id="diamond" cx="0.35" cy="0.3" r="0.8">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.45" stop-color="#f2e9ff"/>
      <stop offset="0.8" stop-color="#cbb9e6"/>
      <stop offset="1" stop-color="#9b86bf"/>
    </radialGradient>
    <radialGradient id="watchDial" cx="0.38" cy="0.3" r="0.9">
      <stop offset="0" stop-color="#4a1668"/>
      <stop offset="0.55" stop-color="#2a0a3d"/>
      <stop offset="1" stop-color="#120418"/>
    </radialGradient>
    <radialGradient id="bg" cx="0.5" cy="0.18" r="0.95">
      <stop offset="0" stop-color="#341240"/>
      <stop offset="0.42" stop-color="#1d0d28"/>
      <stop offset="0.78" stop-color="#0e0715"/>
      <stop offset="1" stop-color="#08050B"/>
    </radialGradient>
    <radialGradient id="floorGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#7a2bb0" stop-opacity="0.55"/>
      <stop offset="0.55" stop-color="#4d1080" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#4d1080" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
      <stop offset="0.82" stop-color="#000000" stop-opacity="0.34"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.72"/>
    </radialGradient>
    <linearGradient id="platform" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a1a52"/>
      <stop offset="0.4" stop-color="#22102f"/>
      <stop offset="1" stop-color="#0c0612"/>
    </linearGradient>
    <filter id="blurSoft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="blurTiny" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="${seed}" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="table" tableValues="0 0.16"/></feComponentTransfer>
    </filter>
    <filter id="softShadow" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="#000000" flood-opacity="0.55"/>
    </filter>`;
}

function ambient(seed, width, height) {
  const rand = rng(seed);
  let out = "";
  for (let i = 0; i < 16; i++) {
    const x = 90 + rand() * (width - 180);
    const y = 100 + rand() * (height * 0.72);
    const s = 4 + rand() * 13;
    out += sparkle(x, y, s, 0.12 + rand() * 0.4, rand() > 0.72 ? "#ffffff" : "#F4C96B");
  }
  return out;
}

function productScene(svgBody, seed) {
  const rand = rng(seed + 99);
  const glowX = 480 + rand() * 240;
  const platformY = 1212;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500" role="img">
  <defs>${sharedDefs(seed)}</defs>
  <rect width="1200" height="1500" fill="url(#bg)"/>
  <ellipse cx="${glowX}" cy="420" rx="620" ry="520" fill="url(#floorGlow)" opacity="0.75"/>
  <ellipse cx="${glowX}" cy="1210" rx="620" ry="230" fill="url(#floorGlow)" opacity="0.5"/>
  <ellipse cx="600" cy="${platformY}" rx="436" ry="86" fill="#0b0510" opacity="0.9"/>
  <ellipse cx="600" cy="${platformY - 14}" rx="428" ry="82" fill="url(#platform)"/>
  <ellipse cx="600" cy="${platformY - 14}" rx="428" ry="82" fill="none" stroke="#D4A044" stroke-opacity="0.22" stroke-width="2"/>
  <ellipse cx="600" cy="${platformY - 22}" rx="330" ry="54" fill="#000000" opacity="0.45" filter="url(#blurSoft)"/>
  <g id="piece">
    <g filter="url(#softShadow)">${svgBody}</g>
  </g>
  <use href="#piece" transform="translate(0 2360) scale(1 -1)" opacity="0.1" filter="url(#blurSoft)"/>
  ${ambient(seed, 1200, 1500)}
  <rect width="1200" height="1500" fill="url(#vignette)"/>
  <rect width="1200" height="1500" filter="url(#grain)" opacity="0.55" style="mix-blend-mode:overlay"/>
</svg>`;
}

function wideScene(svgBody, seed, width, height, { glowX, glowY } = {}) {
  const gx = glowX ?? width * 0.68;
  const gy = glowY ?? height * 0.46;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">
  <defs>${sharedDefs(seed)}</defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <ellipse cx="${gx}" cy="${gy}" rx="${width * 0.5}" ry="${height * 0.72}" fill="url(#floorGlow)" opacity="0.8"/>
  <path d="M0 ${height * 0.82} C ${width * 0.3} ${height * 0.7}, ${width * 0.72} ${height * 0.9}, ${width} ${height * 0.76} L${width} ${height} L0 ${height} Z" fill="#0b0510" opacity="0.75"/>
  <g filter="url(#softShadow)">${svgBody}</g>
  <g opacity="0.5">
    <path d="M${width * 0.08} ${height * 0.7} C ${width * 0.3} ${height * 0.45}, ${width * 0.52} ${height * 0.62}, ${width * 0.7} ${height * 0.36}" fill="none" stroke="${GOLD_SOFT}" stroke-width="1.2" opacity="0.5"/>
    <path d="M${width * 0.06} ${height * 0.2} L ${width * 0.42} ${height * 0.12}" stroke="#F4C96B" stroke-width="1" opacity="0.25"/>
  </g>
  ${ambient(seed, width, height)}
  <rect width="${width}" height="${height}" fill="url(#vignette)"/>
  <rect width="${width}" height="${height}" filter="url(#grain)" opacity="0.5" style="mix-blend-mode:overlay"/>
</svg>`;
}

/* ------------------------------- compositions ------------------------------ */

const heroArt = `
  <g opacity="0.9">
    ${chain("M 800 20 C 960 330, 1120 520, 1300 610 C 1480 520, 1640 330, 1800 20", { width: 9 })}
    ${chain("M 880 0 C 1020 250, 1150 410, 1300 480 C 1450 410, 1580 250, 1720 0", { width: 5, opacity: 0.45 })}
  </g>
  ${bail(1300, 646, 34)}
  ${halo(1300, 790, 168, 206, 28, 9)}
  ${gem(1300, 790, 132, 168, { facets: 0.3 })}
  <g transform="translate(1580 880)">
    ${pearl(0, 0, 58)}
    ${pearl(-96, 66, 30)}
  </g>
  ${diamond(1010, 700, 9, 0.14)}
  ${diamond(1650, 300, 7, 0.12)}
  ${sparkle(1080, 300, 30, 0.6)}
  ${sparkle(1700, 620, 24, 0.55)}
  ${sparkle(1520, 140, 34, 0.45)}
`;

const bannerNecklaces = `
  ${chain("M 980 40 C 1090 300, 1180 470, 1250 530", { width: 8 })}
  ${chain("M 1450 30 C 1370 290, 1310 460, 1250 530", { width: 8 })}
  ${chain("M 1030 10 C 1130 250, 1200 400, 1260 450", { width: 4.5, opacity: 0.45 })}
  ${bail(1250, 548, 24)}
  ${halo(1250, 672, 108, 136, 22, 6)}
  ${gem(1250, 672, 86, 112, { facets: 0.28 })}
  <g transform="translate(1050 700) rotate(-12)">
    ${halo(0, 0, 54, 68, 12, 4)}
    ${gem(0, 0, 44, 58, { facets: 0.26 })}
  </g>
  ${sparkle(1430, 220, 38, 0.65)}
  ${sparkle(1120, 300, 22, 0.5)}
`;

const bannerGifts = `
  ${chain("M 1090 120 C 1160 330, 1230 430, 1300 480", { width: 6 })}
  ${chain("M 1470 120 C 1400 330, 1340 430, 1300 480", { width: 6 })}
  ${bail(1300, 498, 20)}
  ${halo(1300, 600, 90, 112, 18, 5.4)}
  ${gem(1300, 600, 72, 94, { facets: 0.26 })}
  <g transform="translate(1110 690)">
    <ellipse cx="0" cy="0" rx="112" ry="86" fill="none" stroke="#4a2a10" stroke-width="16" opacity="0.45"/>
    <ellipse cx="0" cy="0" rx="112" ry="86" fill="none" stroke="${GOLD}" stroke-width="10"/>
    ${Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2;
      return pearl(Math.cos(a) * 112, Math.sin(a) * 86, 24);
    }).join("")}
  </g>
  <g transform="translate(1490 700)">
    ${halo(0, 0, 62, 76, 12, 4.4)}
    ${gem(0, 0, 50, 64, { facets: 0.28 })}
  </g>
  ${gem(1470, 828, 34, 44, { rotation: 14 })}
  ${sparkle(1200, 250, 32, 0.6)}
  ${sparkle(1530, 540, 26, 0.55)}
`;

/* ---------------------------------- output --------------------------------- */

const productArt = {
  "aurora-pendant": pieces.pendant("amethyst"),
  "royal-earrings": pieces.dropEarrings("amethyst"),
  "pearl-earrings": pieces.pearlEarrings(),
  "halo-ring": pieces.ring(),
  "amethyst-bracelet": pieces.bracelet(),
  "tennis-bracelet": pieces.bracelet({ tennis: true }),
  "moonstone-ring": pieces.ring({ cabochon: true, mode: "signet" }),
  "layered-necklace": pieces.layeredNecklace(),
  "sapphire-pendant": pieces.sapphirePendant(),
  "gold-watch": pieces.goldWatch(),
  "jewellery-set": pieces.jewellerySet(),
  "pearl-hoops": pieces.pearlHoops(),
  "amethyst-brooch": pieces.brooch(),
};

let seed = 11;
for (const [name, body] of Object.entries(productArt)) {
  writeFileSync(`${OUT}/products/${name}.svg`, productScene(body, seed++));
}

writeFileSync(`${OUT}/hero.svg`, wideScene(heroArt, 101, 1920, 1080, { glowX: 1280, glowY: 480 }));
writeFileSync(`${OUT}/banner-necklaces.svg`, wideScene(bannerNecklaces, 202, 1600, 900, { glowX: 1320, glowY: 480 }));
writeFileSync(`${OUT}/banner-gifts.svg`, wideScene(bannerGifts, 303, 1600, 900, { glowX: 1330, glowY: 500 }));

console.log("Generated", Object.keys(productArt).length + 3, "art files in", OUT);
