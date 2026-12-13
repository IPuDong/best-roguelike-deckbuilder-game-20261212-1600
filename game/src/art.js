// art.js — all of Emberfall's pictures are inline SVG drawn by code:
// creatures with glowing eyes, card glyphs, intent and relic icons.
// No image files, no network: the tower is painted from shapes.

const ICON_PATHS = {
  flame: 'M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 2 1 4 3.5 4 6.5A6 6 0 0 1 6 13.5C6 8 11 6 12 2z',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  bell: 'M12 3a6 6 0 0 1 6 6c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6a6 6 0 0 1 6-6zM10 18a2 2 0 0 0 4 0',
  sword: 'M5 19l9.5-9.5M14 4l6-1-1 6-7 7-3-3zM4 16l4 4M3 21l2-2',
  sparks: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3',
  lash: 'M4 20C8 14 6 8 12 5c4-2 7 1 8 4M4 20l-1 1M20 9l1-3',
  hammer: 'M14 4l6 6M11 7l6-3 3 3-3 6zM11 7L4 14l3 3 7-7M3 21l3-3',
  sweep: 'M3 18c5-1 12-6 16-13M6 21c5-1 10-5 13-11M4 14c4 0 8-3 11-7',
  brand: 'M12 3v10M8 7l4 4 4-4M7 21h10M12 13v8',
  crack: 'M12 3l-2 6 4 3-3 5 2 4M7 21h10',
  muffle: 'M6 10v4l6 5V5zM16 9c2 2 2 4 0 6M4 4l16 16',
  breath: 'M3 8h9a3 3 0 1 0-3-3M2 12h13a3 3 0 1 1-3 3M4 16h6',
  coal: 'M7 18l-2-6 5-4 6 2 2 6-4 4zM9 12l2 3 3-2',
  ward: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 8v6M9 11h6',
  oil: 'M12 3c3 4 6 7 6 11a6 6 0 1 1-12 0c0-4 3-7 6-11z',
  dampen: 'M7 4c2 3 2 5 0 7M12 3c2 3 2 5 0 7M17 4c2 3 2 5 0 7M4 17c3 2 13 2 16 0M5 21c3 1.5 11 1.5 14 0',
  anvil: 'M4 9h13l3-3v4c-4 1-6 2-7 4v3h4v3H7v-3h4v-3c-2-1-4-2-7-2z',
  rain: 'M7 4l-2 5M12 3l-2 5M17 4l-2 5M6 12l-2 5M11 11l-2 5M16 12l-2 5M8 20h.01M14 20h.01',
  peal: 'M12 4a5 5 0 0 1 5 5c0 3 1 4 1.5 5h-13C6 13 7 12 7 9a5 5 0 0 1 5-5zM4 6c-1 2-1 4 0 6M20 6c1 2 1 4 0 6M10 18a2 2 0 0 0 4 0',
  bloodbell: 'M12 3a6 6 0 0 1 6 6c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6a6 6 0 0 1 6-6zM12 15v6',
  shatter: 'M12 3l3 6-4 2 3 4-2 6M5 8l4 3M19 7l-4 4M6 18l4-2',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 13h14a3 3 0 1 1-3 3M5 18h5',
  bellows: 'M5 5l9 4-9 4zM14 9h6M5 13l-1 6 10-4M8 8v7',
  veil: 'M5 21V10a7 7 0 0 1 14 0v11c-2-2-4-2-7 0-3-2-5-2-7 0zM9 11h.01M15 11h.01',
  heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  might: 'M6 18V9a3 3 0 0 1 6 0V7a3 3 0 0 1 6 2v4a7 7 0 0 1-7 7h-1a4 4 0 0 1-4-2z',
  warden: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
  bigbell: 'M12 2a7 7 0 0 1 7 7c0 5 2 6.5 2.5 7.5h-19C3 15.5 5 14 5 9a7 7 0 0 1 7-7zM9.5 20a2.5 2.5 0 0 0 5 0',
  execution: 'M12 3v13M7 8l5-5 5 5M5 21h14M12 16l-3 5M12 16l3 5',
  phoenix: 'M12 21c-4-3-6-7-5-11 2 1 3 2 4 4 0-4 2-8 6-11-1 4 0 6 2 8 1-1 2-2 2-4 2 5-1 11-5 13-1.5.8-2.5.8-4 1z',
  darkbell: 'M12 3a6 6 0 0 1 6 6c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6a6 6 0 0 1 6-6zM9 10h.01M15 10h.01M10 18a2 2 0 0 0 4 0',
  forge: 'M6 21V11l6-6 6 6v10M9 21v-6h6v6M12 2v3',
  rekindle: 'M12 21a7 7 0 0 1-7-7c0-4 3-6 4-10 1 2 2 3 3 3 0-2 1-4 3-5 2 3 4 6 4 9a7 7 0 0 1-7 10z',
  wall: 'M4 21V8l4-4 4 4 4-4 4 4v13zM4 13h16M9 8v5M15 8v5M12 13v8',
  wildfire: 'M12 22c-5 0-8-3.5-8-8 0-5 4-7 5-12 2 2 3 4 3 6 1-3 3-5 5-6 1 4 3 6 3 10 0 5.5-3.5 10-8 10z',
  swords: 'M5 5l11 11M19 5L8 16M5 5H3v2M19 5h2v2M8 16l-3 3M16 16l3 3M5 19l-2 2M19 19l2 2',
  skull: 'M12 3a7 7 0 0 1 7 7c0 3-1.5 4.5-3 5.5V19H8v-3.5C6.5 14.5 5 13 5 10a7 7 0 0 1 7-7zM9 11h.01M15 11h.01M10 19v2M14 19v2',
  question: 'M9 9a3 3 0 1 1 4.5 2.5c-1 .5-1.5 1-1.5 2.5M12 18h.01M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v10M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.1 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.2-1.7',
  chest: 'M4 10h16v9H4zM4 10c0-4 3.5-6 8-6s8 2 8 6M10 10v4h4v-4M4 14h16',
  clapper: 'M12 4v9M9 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM8 4h8',
  locket: 'M12 21s-6-4-8-8a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c-2 4-8 8-8 8zM12 3v3',
  purse: 'M7 8h11l2 12H6zM7 8c0-3 2-5 5-5s5 2 5 5M10 13h.01M15 13h.01',
  boots: 'M7 3v10l-3 5h9v-4l-3-3V3zM16 3v8l5 3v4h-8v-4',
  key: 'M14 10a5 5 0 1 1 5 5c0 .5 0 1-.2 1.4L21 18v3h-3v-3h-3l-2.6-2.6A5 5 0 0 1 14 10zM16 8h.01',
  apple: 'M12 8c-4-3-9 0-9 5 0 4 4 8 6 8 1 0 2-.5 3-.5s2 .5 3 .5c2 0 6-4 6-8 0-5-5-8-9-5zM12 8c0-3 2-5 5-5 0 3-2 5-5 5z',
  lung: 'M12 3v7M12 10c-2 0-3 1-4 3l-2 6c-.3 1 .5 2 1.5 2H10c1 0 2-1 2-2zM12 10c2 0 3 1 4 3l2 6c.3 1-.5 2-1.5 2H14c-1 0-2-1-2-2z',
  wing: 'M20 4c-6 0-12 4-14 12l-2 4 4-2C16 16 20 10 20 4zM6 16c2-5 6-9 11-11',
  glove: 'M8 21v-8a4 4 0 0 1 8 0v3l3-2c1 3 0 7-4 7zM8 13l-3-2c-1 3 0 6 3 7',
  rope: 'M9 3c4 3 4 6 0 9s-4 6 0 9M15 3c-4 3-4 6 0 9s4 6 0 9',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  feather: 'M20 4c-7 0-13 5-15 13l-1 3 3-1C15 17 20 11 20 4zM5 19C8 13 13 8 18 6',
  energy: 'M13 2L5 13h5l-1 9 8-11h-5z',
  deck: 'M7 4h11v16H7zM4 7v13h11M10 9l3 3-3 3',
  draw: 'M5 19h11V5M5 19l-2-2M16 5l3-2M9 12h7',
  discard: 'M5 5h11v14H5zM8 9l5 5M13 9l-5 5',
  buff: 'M12 19V6M6 11l6-6 6 6M5 21h14',
  debuff: 'M12 5v13M6 13l6 6 6-6M5 3h14',
  unknown: 'M9 9a3 3 0 1 1 4.5 2.5c-1 .5-1.5 1-1.5 2.5M12 18h.01',
  strength: 'M6 18V9a3 3 0 0 1 6 0V7a3 3 0 0 1 6 2v4a7 7 0 0 1-7 7h-1a4 4 0 0 1-4-2z',
  weak: 'M5 5l14 14M9 4c3 2 3 5 0 7M15 13c3 2 3 5 0 7',
  vuln: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM12 7l-2 5 3 2-2 4',
  burn: 'M12 3c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 2 1 4 3.5 4 6.5A6 6 0 0 1 6 13.5C6 8 11 6 12 2z',
};

export function icon(name, size = 24, cls = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.unknown;
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

// ---- creatures -------------------------------------------------------
// Each creature is a flat silhouette in ember tones with glowing eyes.
// viewBox 0 0 200 200; the renderer scales and bobs them.

function eyes(x1, x2, y, r = 5, color = '#ffd166') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

const CREATURES = {
  imp: () => `
    <path d="M100 30 L78 8 L88 38 Z" fill="#7a2e1d"/><path d="M100 30 L122 8 L112 38 Z" fill="#7a2e1d"/>
    <ellipse cx="100" cy="105" rx="52" ry="62" fill="#93371f"/>
    <ellipse cx="100" cy="128" rx="30" ry="36" fill="#c65a33"/>
    <path d="M52 92 Q22 110 30 148 L48 140 Q44 116 60 104 Z" fill="#7a2e1d"/>
    <path d="M148 92 Q178 110 170 148 L152 140 Q156 116 140 104 Z" fill="#7a2e1d"/>
    <path d="M78 168 L70 192 L92 192 L96 172 Z" fill="#7a2e1d"/><path d="M122 168 L130 192 L108 192 L104 172 Z" fill="#7a2e1d"/>
    ${eyes(82, 118, 82, 7)}
    <path d="M82 108 Q100 120 118 108 L112 122 L104 112 L96 122 L88 112 Z" fill="#2b1408"/>`,
  archer: () => `
    <path d="M100 18 L66 66 L134 66 Z" fill="#274b4f"/>
    <ellipse cx="100" cy="118" rx="44" ry="58" fill="#1d3a3e"/>
    <path d="M58 176 L100 92 L142 176 L118 176 L100 130 L82 176 Z" fill="#152c2f"/>
    <path d="M148 40 Q186 100 148 162" stroke="#8a5a2b" stroke-width="7" fill="none"/>
    <path d="M148 40 L148 162" stroke="#d9c9a3" stroke-width="2"/>
    <path d="M104 100 L162 100 M150 90 L164 100 L150 110" stroke="#e8dcc0" stroke-width="4" fill="none"/>
    ${eyes(86, 114, 70, 5, '#9be7c4')}`,
  hound: () => `
    <ellipse cx="102" cy="122" rx="62" ry="40" fill="#4a2c20"/>
    <circle cx="52" cy="96" r="34" fill="#5a3626"/>
    <path d="M30 78 L14 44 L46 62 Z" fill="#3c2318"/><path d="M66 70 L72 34 L88 64 Z" fill="#3c2318"/>
    <ellipse cx="34" cy="110" rx="18" ry="13" fill="#6e4530"/>
    <circle cx="22" cy="106" r="5" fill="#1c0f08"/>
    <path d="M24 120 L30 132 L38 120 L44 132 L50 120" fill="#e8dcc0"/>
    <path d="M158 104 Q192 88 186 52 Q172 78 150 84 Z" fill="#3c2318"/>
    <path d="M66 156 L60 192 L80 192 L84 158 Z" fill="#3c2318"/><path d="M128 156 L134 192 L154 192 L146 154 Z" fill="#3c2318"/>
    <path d="M84 88 Q100 70 118 86 Q104 92 96 104 Q88 96 84 88Z" fill="#e2703a"/>
    ${eyes(44, 66, 92, 5, '#ffb347')}`,
  wraith: () => `
    <path d="M100 16 C60 16 48 58 50 96 L44 186 L68 164 L84 190 L100 166 L116 190 L132 164 L156 186 L150 96 C152 58 140 16 100 16Z" fill="#33555e" opacity="0.92"/>
    <ellipse cx="100" cy="66" rx="30" ry="34" fill="#10262b"/>
    ${eyes(88, 112, 62, 6, '#a8ecff')}
    <ellipse cx="100" cy="88" rx="7" ry="11" fill="#0a1a1e"/>
    <path d="M54 104 Q24 118 30 150 L48 140 Q46 122 60 114Z" fill="#27434b"/>
    <path d="M146 104 Q176 118 170 150 L152 140 Q154 122 140 114Z" fill="#27434b"/>
    <path d="M84 128 Q100 118 116 128" stroke="#7fd4e8" stroke-width="3" fill="none"/>`,
  golem: () => `
    <path d="M58 62 L142 62 L156 168 L44 168 Z" fill="#5c554b"/>
    <path d="M70 30 L130 30 L138 66 L62 66 Z" fill="#6e665a"/>
    <path d="M44 76 L14 96 L26 158 L52 150 Z" fill="#4c463e"/>
    <path d="M156 76 L186 96 L174 158 L148 150 Z" fill="#4c463e"/>
    <path d="M64 168 L60 194 L92 194 L94 168 Z" fill="#4c463e"/><path d="M106 168 L108 194 L140 194 L136 168 Z" fill="#4c463e"/>
    <path d="M78 96 L96 118 L84 142 M122 88 L110 112 L126 136" stroke="#e2703a" stroke-width="4" fill="none"/>
    <circle cx="100" cy="128" r="10" fill="#ffb347"/>
    ${eyes(84, 116, 48, 5, '#ffb347')}`,
  moth: () => `
    <path d="M96 84 Q30 30 16 74 Q10 118 62 122 Q88 124 96 108Z" fill="#7a6a9e"/>
    <path d="M104 84 Q170 30 184 74 Q190 118 138 122 Q112 124 104 108Z" fill="#8a7ab0"/>
    <circle cx="52" cy="84" r="13" fill="#2c2140"/><circle cx="148" cy="84" r="13" fill="#2c2140"/>
    <circle cx="52" cy="84" r="5" fill="#cdbcf5"/><circle cx="148" cy="84" r="5" fill="#cdbcf5"/>
    <ellipse cx="100" cy="118" rx="20" ry="52" fill="#4a3d66"/>
    <path d="M92 70 Q76 38 56 32 M108 70 Q124 38 144 32" stroke="#4a3d66" stroke-width="5" fill="none"/>
    ${eyes(92, 108, 92, 5, '#e6dcff')}`,
  brute: () => `
    <ellipse cx="100" cy="112" rx="64" ry="66" fill="#6e3b22"/>
    <ellipse cx="100" cy="134" rx="38" ry="40" fill="#96502c"/>
    <circle cx="100" cy="52" r="30" fill="#7d4526"/>
    <path d="M74 36 L58 12 L84 26Z" fill="#d9c9a3"/><path d="M126 36 L142 12 L116 26Z" fill="#d9c9a3"/>
    <path d="M40 96 Q8 120 20 162 L44 152 Q40 124 54 108Z" fill="#5c301b"/>
    <path d="M160 96 Q192 120 180 162 L156 152 Q160 124 146 108Z" fill="#5c301b"/>
    <rect x="150" y="128" width="34" height="14" rx="6" fill="#3a3a3a" transform="rotate(38 167 135)"/>
    <path d="M82 66 Q100 76 118 66 L110 80 L100 70 L90 80Z" fill="#241106"/>
    ${eyes(88, 112, 50, 5, '#ffcf6e')}`,
  gravebell: () => `
    <path d="M100 22 a52 52 0 0 1 52 52 c0 34 12 46 18 54 H30 c6-8 18-20 18-54 a52 52 0 0 1 52-52Z" fill="#4f5a52"/>
    <path d="M52 74 a48 48 0 0 1 30-44" stroke="#8fa393" stroke-width="6" fill="none"/>
    <rect x="24" y="128" width="152" height="14" rx="6" fill="#39423c"/>
    <circle cx="100" cy="162" r="17" fill="#2c332e"/>
    <path d="M66 96 Q100 82 134 96" stroke="#1e2621" stroke-width="5" fill="none"/>
    ${eyes(80, 120, 88, 7, '#b7f0c9')}
    <path d="M84 118 L94 106 L104 120 L114 108" stroke="#1e2621" stroke-width="4" fill="none"/>`,
  choir: () => `
    <path d="M62 60 C40 60 34 92 36 120 L32 186 L50 168 L62 188 L72 166 L84 186 L82 120 C84 92 82 60 62 60Z" fill="#3d4a63"/>
    <path d="M138 60 C116 60 114 92 116 120 L114 186 L128 166 L138 188 L150 168 L168 186 L164 120 C166 92 160 60 138 60Z" fill="#46536e"/>
    <path d="M100 34 C74 34 68 70 70 104 L66 190 L86 168 L100 192 L114 168 L134 190 L130 104 C132 70 126 34 100 34Z" fill="#54648a"/>
    ${eyes(90, 110, 76, 5, '#cfe0ff')}${eyes(54, 70, 92, 4, '#cfe0ff')}${eyes(130, 146, 92, 4, '#cfe0ff')}
    <ellipse cx="100" cy="98" rx="6" ry="10" fill="#141c2c"/>
    <ellipse cx="62" cy="112" rx="5" ry="8" fill="#141c2c"/>
    <ellipse cx="138" cy="112" rx="5" ry="8" fill="#141c2c"/>`,
  knight: () => `
    <path d="M62 84 L138 84 L148 178 L52 178Z" fill="#5a4a3a"/>
    <path d="M70 84 L70 44 a30 30 0 0 1 60 0 L130 84Z" fill="#7a6650"/>
    <rect x="82" y="58" width="36" height="7" rx="3" fill="#1c130a"/>
    <path d="M100 14 Q122 30 118 48 Q106 36 100 40 Q94 36 82 48 Q78 30 100 14Z" fill="#c6532e"/>
    <path d="M52 92 L18 112 L30 168 L58 156Z" fill="#4a3c2e"/>
    <path d="M148 92 L178 74 L188 88 L156 116Z" fill="#4a3c2e"/>
    <path d="M176 30 L190 16 L184 84 L170 88Z" fill="#c9ccd4"/>
    <circle cx="100" cy="122" r="13" fill="#ffb347"/>
    <path d="M64 178 L62 196 L92 196 L94 178Z" fill="#4a3c2e"/><path d="M106 178 L108 196 L138 196 L136 178Z" fill="#4a3c2e"/>
    ${eyes(90, 110, 61, 3.5, '#ffd166')}`,
  founder: () => `
    <ellipse cx="72" cy="112" rx="46" ry="62" fill="#74513a"/>
    <ellipse cx="130" cy="112" rx="46" ry="62" fill="#835c40"/>
    <circle cx="72" cy="52" r="27" fill="#8a6547"/><circle cx="130" cy="52" r="27" fill="#966f4d"/>
    <path d="M50 34 L38 12 L60 24Z" fill="#d9c9a3"/><path d="M152 34 L164 12 L142 24Z" fill="#d9c9a3"/>
    <circle cx="72" cy="122" r="11" fill="#ffb347"/><circle cx="130" cy="122" r="11" fill="#ffb347"/>
    <path d="M30 104 Q6 128 16 162 L38 152 Q36 126 46 112Z" fill="#5f4230"/>
    <path d="M172 104 Q196 128 186 162 L164 152 Q166 126 156 112Z" fill="#5f4230"/>
    ${eyes(62, 82, 50, 5, '#ffd166')}${eyes(120, 140, 50, 5, '#ffd166')}`,
  widow: () => `
    <path d="M100 14 C58 14 46 62 50 104 L40 190 L66 166 L84 192 L100 168 L116 192 L134 166 L160 190 L150 104 C154 62 142 14 100 14Z" fill="#2e2438"/>
    <path d="M100 14 C76 14 66 40 68 66 L132 66 C134 40 124 14 100 14Z" fill="#1d1626"/>
    <ellipse cx="100" cy="72" rx="24" ry="28" fill="#cbb8a6"/>
    ${eyes(90, 110, 68, 4.5, '#3a2b4d')}
    <path d="M90 92 Q100 86 110 92" stroke="#7a4a5e" stroke-width="3.5" fill="none"/>
    <path d="M56 112 Q22 128 28 164 L50 152 Q48 130 62 120Z" fill="#241b30"/>
    <path d="M144 112 Q178 128 172 164 L150 152 Q152 130 138 120Z" fill="#241b30"/>
    <circle cx="100" cy="128" r="9" fill="#9b7ed9"/>
    <path d="M84 30 L100 14 L116 30" stroke="#9b7ed9" stroke-width="3" fill="none"/>`,
  bellkeeper: () => `
    <path d="M100 6 a58 58 0 0 1 58 58 c0 38 14 52 20 60 H22 c6-8 20-22 20-60 a58 58 0 0 1 58-58Z" fill="#5d5142"/>
    <path d="M56 66 a52 52 0 0 1 34-50" stroke="#a08c6c" stroke-width="7" fill="none"/>
    <rect x="14" y="124" width="172" height="16" rx="7" fill="#453b2e"/>
    <path d="M40 140 L34 196 L66 196 L70 140Z" fill="#3a3126"/>
    <path d="M160 140 L166 196 L134 196 L130 140Z" fill="#3a3126"/>
    <circle cx="100" cy="164" r="20" fill="#2c251b"/>
    <circle cx="100" cy="164" r="9" fill="#ffb347"/>
    <path d="M62 92 Q100 74 138 92" stroke="#2c251b" stroke-width="6" fill="none"/>
    ${eyes(78, 122, 84, 8, '#ffd166')}
    <path d="M78 114 L90 100 L102 116 L114 102 L124 114" stroke="#2c251b" stroke-width="5" fill="none"/>
    <path d="M100 6 L100 -6" stroke="#a08c6c" stroke-width="6"/>`,
  warden: () => `
    <path d="M100 16 L64 58 L80 58 L72 178 L128 178 L120 58 L136 58Z" fill="#274b4f"/>
    <circle cx="100" cy="66" r="24" fill="#e0b48c"/>
    <path d="M74 62 a26 26 0 0 1 52 0 l4-16 a30 30 0 0 0-60 0Z" fill="#8a5a2b"/>
    <path d="M72 100 Q40 116 46 152 L66 142 Q64 120 78 110Z" fill="#1d3a3e"/>
    <path d="M128 100 Q160 92 166 60 L148 56 Q144 84 122 90Z" fill="#1d3a3e"/>
    <circle cx="162" cy="48" r="14" fill="#ffb347"/>
    <circle cx="162" cy="48" r="22" fill="#ffb347" opacity="0.25"/>
    <path d="M84 178 L80 196 L98 196 L100 178Z" fill="#152c2f"/><path d="M102 178 L104 196 L122 196 L118 178Z" fill="#152c2f"/>
    ${eyes(92, 108, 66, 3.5, '#2b1408')}`,
};

export function creatureArt(artKey, cls = '') {
  const draw = CREATURES[artKey] || CREATURES.imp;
  return `<svg class="creature ${cls}" viewBox="0 0 200 200" aria-hidden="true">${draw()}</svg>`;
}

// The tower backdrop: layered silhouettes, a huge bell, drifting embers.
// Embers are CSS-animated dots the renderer sprinkles in.
export function backdropSvg() {
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d1b22"/><stop offset="0.55" stop-color="#14303a"/>
        <stop offset="1" stop-color="#3a2418"/>
      </linearGradient>
      <radialGradient id="bellglow" cx="0.5" cy="0.42" r="0.55">
        <stop offset="0" stop-color="#ffb347" stop-opacity="0.34"/>
        <stop offset="1" stop-color="#ffb347" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="640" cy="300" r="330" fill="url(#bellglow)"/>
    <g fill="#0a1418" opacity="0.85">
      <path d="M0 720 L0 470 L90 470 L90 400 L150 400 L150 720Z"/>
      <path d="M1130 720 L1130 400 L1190 400 L1190 470 L1280 470 L1280 720Z"/>
      <path d="M180 720 L180 540 L260 540 L260 720Z"/>
      <path d="M1020 720 L1020 540 L1100 540 L1100 720Z"/>
    </g>
    <g opacity="0.5">
      <path d="M640 66 a86 86 0 0 1 86 86 c0 56 20 76 30 88 H524 c10-12 30-32 30-88 a86 86 0 0 1 86-86Z" fill="#1d2f36"/>
      <rect x="512" y="240" width="256" height="18" rx="8" fill="#16242b"/>
      <circle cx="640" cy="288" r="24" fill="#16242b"/>
    </g>
    <g fill="#ffb347" opacity="0.75">
      <rect x="52" y="500" width="12" height="18"/><rect x="196" y="576" width="10" height="15"/>
      <rect x="1214" y="500" width="12" height="18"/><rect x="1052" y="576" width="10" height="15"/>
    </g>
    <path d="M0 720 L0 656 Q640 606 1280 656 L1280 720Z" fill="#0a1210"/>
  </svg>`;
}
