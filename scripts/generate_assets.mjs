import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, "..", "assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif`;
const MONO = `'Cascadia Code', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function writeSvg(name, content) {
  const outPath = path.join(ASSETS_DIR, name);
  fs.writeFileSync(outPath, content.trim() + "\n", "utf8");
}

function chipWidth(label, fontSize = 10.5, padX = 20) {
  return Math.max(46, Math.ceil(label.length * fontSize * 0.62 + padX));
}

function getTheme(mode) {
  if (mode === "dark") {
    return {
      mode: "dark",
      bgA: "#060A14",
      bgB: "#0D1117",
      bgC: "#0B1325",
      card: "#0F172A",
      cardAlt: "#111827",
      panelTop: "#0F172A",
      panelBot: "#090F1E",
      border: "#1E293B",
      borderStrong: "#2B3B55",
      grid: "#94A3B8",
      gridOp: 0.06,
      text: "#F8FAFC",
      textSub: "#CBD5E1",
      muted: "#94A3B8",
      dim: "#64748B",
      chipBg: "#111827",
      chipBorder: "#263449",
      chipText: "#CBD5E1",
      metricBg: "#0B1221",
      glowOp: 0.16,
      glow2Op: 0.11,
      useGlow: true,
      accents: {
        cyan: { main: "#12E6F8", soft: "#0EA5E9", tint: "#082F49", border: "#0E7490", text: "#67E8F9" },
        violet: { main: "#A855F7", soft: "#8B5CF6", tint: "#2E1065", border: "#6D28D9", text: "#D8B4FE" },
        rose: { main: "#EC4899", soft: "#F43F5E", tint: "#4A0E2E", border: "#BE185D", text: "#F9A8D4" },
        indigo: { main: "#6366F1", soft: "#818CF8", tint: "#1E1B4B", border: "#4338CA", text: "#A5B4FC" },
        emerald: { main: "#10B981", soft: "#34D399", tint: "#063626", border: "#047857", text: "#6EE7B7" },
        sky: { main: "#38BDF8", soft: "#0EA5E9", tint: "#0C2D48", border: "#0284C7", text: "#7DD3FC" },
        amber: { main: "#F59E0B", soft: "#FBBF24", tint: "#3B2205", border: "#B45309", text: "#FCD34D" },
      },
      code: {
        kw: "#C084FC",
        id: "#38BDF8",
        key: "#67E8F9",
        str: "#86EFAC",
        punc: "#94A3B8",
        num: "#475569",
        comment: "#64748B",
      },
    };
  }
  return {
    mode: "light",
    bgA: "#FFFFFF",
    bgB: "#F8FAFC",
    bgC: "#F1F5F9",
    card: "#FFFFFF",
    cardAlt: "#F8FAFC",
    panelTop: "#FFFFFF",
    panelBot: "#F8FAFC",
    border: "#CBD5E1",
    borderStrong: "#94A3B8",
    grid: "#94A3B8",
    gridOp: 0.16,
    text: "#0A1628",
    textSub: "#334155",
    muted: "#475569",
    dim: "#64748B",
    chipBg: "#F1F5F9",
    chipBorder: "#CBD5E1",
    chipText: "#334155",
    metricBg: "#F8FAFC",
    glowOp: 0.1,
    glow2Op: 0.06,
    useGlow: false,
    accents: {
      cyan: { main: "#0284C7", soft: "#0EA5E9", tint: "#E0F2FE", border: "#7DD3FC", text: "#0369A1" },
      violet: { main: "#7C3AED", soft: "#8B5CF6", tint: "#EDE9FE", border: "#C4B5FD", text: "#6D28D9" },
      rose: { main: "#DB2777", soft: "#EC4899", tint: "#FCE7F3", border: "#F9A8D4", text: "#BE185D" },
      indigo: { main: "#4F46E5", soft: "#6366F1", tint: "#E0E7FF", border: "#A5B4FC", text: "#4338CA" },
      emerald: { main: "#059669", soft: "#10B981", tint: "#D1FAE5", border: "#6EE7B7", text: "#047857" },
      sky: { main: "#0284C7", soft: "#38BDF8", tint: "#E0F2FE", border: "#7DD3FC", text: "#0369A1" },
      amber: { main: "#D97706", soft: "#F59E0B", tint: "#FEF3C7", border: "#FCD34D", text: "#B45309" },
    },
    code: {
      kw: "#7C3AED",
      id: "#0284C7",
      key: "#0369A1",
      str: "#059669",
      punc: "#64748B",
      num: "#94A3B8",
      comment: "#64748B",
    },
  };
}

function renderHeader(mode) {
  const t = getTheme(mode);
  const cy = t.accents.cyan.main;
  const vi = t.accents.violet.main;
  const in_ = t.accents.indigo.main;
  const em = t.accents.emerald.main;
  const am = t.accents.amber.main;
  const glowAttr = t.useGlow ? ` filter="url(#hdr-glow-${mode})"` : "";
  const ecgPath =
    "M 762 190 L 792 190 C 799 190, 803 178, 811 178 C 819 178, 822 190, 829 190 L 842 190 L 849 203 L 862 140 L 875 219 L 885 190 L 901 190 C 911 190, 916 173, 927 173 C 938 173, 943 190, 953 190 L 976 190 L 983 199 L 992 155 L 1001 208 L 1009 190 L 1028 190";

  const pills = [
    { label: "Clinical AI & ML", color: cy, x: 56, w: 158 },
    { label: "C++20 & Graphics", color: vi, x: 226, w: 162 },
    { label: "Full-Stack Web", color: em, x: 400, w: 146 },
    { label: "Unity 6 FPS", color: am, x: 558, w: 126 },
  ];

  const pillsSvg = pills
    .map(
      (p) => `
    <g>
      <rect x="${p.x}" y="264" width="${p.w}" height="32" rx="8" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <circle cx="${p.x + 15}" cy="280" r="3.6" fill="${p.color}"/>
      <text x="${p.x + 26}" y="284" class="mono" font-size="11.5" font-weight="500" fill="${t.chipText}">${esc(p.label)}</text>
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 336" width="1200" height="336" role="img" aria-label="Olaoluwa Oluwarotimi — Software and AI Systems Engineer">
  <defs>
    <linearGradient id="hdr-bg-${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.bgA}"/>
      <stop offset="50%" stop-color="${t.bgB}"/>
      <stop offset="100%" stop-color="${t.bgC}"/>
    </linearGradient>
    <linearGradient id="hdr-rail-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cy}"/>
      <stop offset="48%" stop-color="${in_}"/>
      <stop offset="82%" stop-color="${vi}"/>
      <stop offset="100%" stop-color="${vi}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="hdr-rule-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cy}"/>
      <stop offset="55%" stop-color="${vi}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${vi}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="hdr-aurora-r-${mode}" cx="82%" cy="40%" r="44%">
      <stop offset="0%" stop-color="${cy}" stop-opacity="${t.glowOp}"/>
      <stop offset="58%" stop-color="${in_}" stop-opacity="${(t.glowOp * 0.35).toFixed(3)}"/>
      <stop offset="100%" stop-color="${t.bgB}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="hdr-aurora-l-${mode}" cx="16%" cy="88%" r="40%">
      <stop offset="0%" stop-color="${vi}" stop-opacity="${t.glow2Op}"/>
      <stop offset="100%" stop-color="${t.bgB}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hdr-panel-${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.panelTop}" stop-opacity="0.94"/>
      <stop offset="100%" stop-color="${t.panelBot}" stop-opacity="0.96"/>
    </linearGradient>
    <linearGradient id="hdr-ecg-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accents.cyan.soft}" stop-opacity="0.4"/>
      <stop offset="45%" stop-color="${cy}"/>
      <stop offset="100%" stop-color="${vi}"/>
    </linearGradient>
    <pattern id="hdr-grid-${mode}" width="36" height="36" patternUnits="userSpaceOnUse">
      <path d="M 36 0 L 0 0 0 36" fill="none" stroke="${t.grid}" stroke-width="0.7" opacity="${t.gridOp}"/>
      <circle cx="0" cy="0" r="0.9" fill="${t.grid}" opacity="${(t.gridOp * 2.1).toFixed(3)}"/>
    </pattern>
    <filter id="hdr-glow-${mode}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="2.6" result="b"/>
      <feMerge>
        <feMergeNode in="b"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="hdr-clip-${mode}">
      <rect x="1" y="1" width="1198" height="334" rx="16"/>
    </clipPath>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      @keyframes blink { 0%, 48% { opacity: 1; } 50%, 96% { opacity: 0.12; } 100% { opacity: 1; } }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.38; } }
      @keyframes ecg-sweep {
        0% { stroke-dashoffset: 480; opacity: 0.15; }
        12% { opacity: 1; }
        68% { stroke-dashoffset: -120; opacity: 1; }
        88% { opacity: 0.2; }
        100% { stroke-dashoffset: -120; opacity: 0.15; }
      }
      @keyframes flow {
        from { stroke-dashoffset: 24; }
        to { stroke-dashoffset: 0; }
      }
      .cursor-blink { animation: blink 1.35s steps(1, end) infinite; }
      .pulse-dot { animation: pulse 2.2s ease-in-out infinite; }
      .pulse-dot-delay { animation: pulse 2.2s ease-in-out 1.1s infinite; }
      .ecg-anim { stroke-dasharray: 155 345; animation: ecg-sweep 3.4s linear infinite; }
      .edge-flow { stroke-dasharray: 5 7; animation: flow 2.4s linear infinite; }
    </style>
  </defs>

  <g clip-path="url(#hdr-clip-${mode})">
    <rect x="0" y="0" width="1200" height="336" fill="url(#hdr-bg-${mode})"/>
    <rect x="0" y="0" width="1200" height="336" fill="url(#hdr-grid-${mode})"/>
    <rect x="0" y="0" width="1200" height="336" fill="url(#hdr-aurora-r-${mode})"/>
    <rect x="0" y="0" width="1200" height="336" fill="url(#hdr-aurora-l-${mode})"/>
    <rect x="0" y="0" width="1200" height="3.5" fill="url(#hdr-rail-${mode})"/>

    <!-- Corner crosshairs -->
    <g stroke="${t.borderStrong}" stroke-width="1" opacity="0.65">
      <path d="M 24 22 H 36 M 30 16 V 28"/>
      <path d="M 1164 314 H 1176 M 1170 308 V 320"/>
    </g>

    <!-- Top bar: Monogram + status pill -->
    <g>
      <rect x="56" y="30" width="76" height="34" rx="8" fill="${t.cardAlt}" stroke="${t.borderStrong}" stroke-width="1.1"/>
      <text x="94" y="52" text-anchor="middle" class="mono" font-size="14.5" font-weight="700" letter-spacing="0.4" fill="${t.text}">O.O<tspan class="cursor-blink" fill="${cy}">_</tspan></text>
    </g>

    <g>
      <rect x="812" y="30" width="332" height="34" rx="17" fill="${t.cardAlt}" stroke="${t.borderStrong}" stroke-width="1.1"/>
      <circle cx="834" cy="47" r="4.2" fill="${cy}" class="pulse-dot"${glowAttr}/>
      <text x="849" y="51" class="mono" font-size="10.2" font-weight="600" letter-spacing="0.75" fill="${t.textSub}">OPEN TO INTERNSHIPS &amp; R&amp;D · EUL '27</text>
    </g>

    <!-- Main typography -->
    <text x="56" y="138" class="sans" font-size="47" font-weight="800" letter-spacing="-1.3" fill="${t.text}">Olaoluwa Oluwarotimi</text>
    <rect x="56" y="156" width="340" height="3" rx="1.5" fill="url(#hdr-rule-${mode})"/>

    <text x="56" y="196" class="mono" font-size="19.5" font-weight="600" letter-spacing="-0.2" fill="${t.textSub}"><tspan fill="${cy}" font-weight="800">&lt;</tspan> Software &amp; AI Systems Engineer <tspan fill="${vi}" font-weight="800">/&gt;</tspan></text>

    <text x="56" y="232" class="sans" font-size="14.5" font-weight="400" fill="${t.muted}">Turning clinical AI, native C++20 &amp; full-stack web into reliable software.</text>

    <!-- Domain pills -->
    ${pillsSvg}

    <!-- Right-side Animated Telemetry Panel -->
    <g>
      <rect x="744" y="88" width="400" height="208" rx="13" fill="url(#hdr-panel-${mode})" stroke="${t.borderStrong}" stroke-width="1.2"/>

      <!-- Panel top bar -->
      <line x1="744" y1="120" x2="1144" y2="120" stroke="${t.border}" stroke-width="1"/>
      <circle cx="764" cy="104" r="3.5" fill="${t.accents.rose.main}" opacity="0.85"/>
      <circle cx="777" cy="104" r="3.5" fill="${am}" opacity="0.85"/>
      <circle cx="790" cy="104" r="3.5" fill="${em}" opacity="0.9"/>
      <text x="808" y="108" class="mono" font-size="9.5" font-weight="600" letter-spacing="0.7" fill="${t.muted}">SIGNAL → INFERENCE → GRAPH</text>
      <circle cx="1090" cy="104" r="3.2" fill="${cy}" class="pulse-dot"${glowAttr}/>
      <text x="1128" y="108" text-anchor="end" class="mono" font-size="9.2" font-weight="700" letter-spacing="0.8" fill="${cy}">LIVE</text>

      <!-- Oscilloscope grid -->
      <g stroke="${t.border}" stroke-width="0.8" opacity="0.75">
        <line x1="762" y1="145" x2="1126" y2="145"/>
        <line x1="762" y1="175" x2="1126" y2="175"/>
        <line x1="762" y1="205" x2="1126" y2="205"/>
        <line x1="762" y1="235" x2="1126" y2="235"/>
        <line x1="816" y1="130" x2="816" y2="248"/>
        <line x1="876" y1="130" x2="876" y2="248"/>
        <line x1="936" y1="130" x2="936" y2="248"/>
        <line x1="996" y1="130" x2="996" y2="248"/>
      </g>

      <!-- Dim baseline ECG trace -->
      <path d="${ecgPath}" fill="none" stroke="${t.accents.cyan.soft}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="${mode === "dark" ? "0.28" : "0.24"}"/>
      <!-- Animated glowing ECG sweep -->
      <path d="${ecgPath}" fill="none" stroke="url(#hdr-ecg-${mode})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="ecg-anim"${glowAttr}/>

      <!-- Animated neural / dependency graph edges -->
      <g stroke="${in_}" stroke-width="1.3" opacity="0.5">
        <line x1="1028" y1="190" x2="1062" y2="152"/>
        <line x1="1028" y1="190" x2="1068" y2="190"/>
        <line x1="1028" y1="190" x2="1062" y2="226"/>
        <line x1="1062" y1="152" x2="1114" y2="168"/>
        <line x1="1062" y1="152" x2="1114" y2="210"/>
        <line x1="1068" y1="190" x2="1114" y2="168"/>
        <line x1="1068" y1="190" x2="1114" y2="210"/>
        <line x1="1062" y1="226" x2="1114" y2="210"/>
      </g>
      <g stroke="${cy}" stroke-width="1.4" opacity="0.85" class="edge-flow">
        <line x1="1028" y1="190" x2="1062" y2="152"/>
        <line x1="1028" y1="190" x2="1068" y2="190"/>
        <line x1="1062" y1="152" x2="1114" y2="168"/>
        <line x1="1068" y1="190" x2="1114" y2="210"/>
      </g>

      <!-- Graph nodes -->
      <circle cx="1028" cy="190" r="5" fill="${cy}" class="pulse-dot"${glowAttr}/>
      <circle cx="1062" cy="152" r="4.5" fill="${t.card}" stroke="${cy}" stroke-width="2"/>
      <circle cx="1068" cy="190" r="4.5" fill="${t.card}" stroke="${in_}" stroke-width="2"/>
      <circle cx="1062" cy="226" r="4.5" fill="${t.card}" stroke="${vi}" stroke-width="2"/>
      <circle cx="1114" cy="168" r="5.2" fill="${vi}" class="pulse-dot-delay"${glowAttr}/>
      <circle cx="1114" cy="210" r="4.8" fill="${t.accents.cyan.soft}" class="pulse-dot"/>

      <!-- Panel bottom bar -->
      <line x1="744" y1="260" x2="1144" y2="260" stroke="${t.border}" stroke-width="1"/>
      <text x="762" y="282" class="mono" font-size="9.5" font-weight="500" letter-spacing="0.4" fill="${t.dim}">ECG · 250Hz   C++20 · &lt;1ms   URP 17</text>
      <text x="1126" y="282" text-anchor="end" class="mono" font-size="9.5" font-weight="700" letter-spacing="0.6" fill="${t.muted}">@SAIVI-9</text>
    </g>
  </g>

  <rect x="1" y="1" width="1198" height="334" rx="16" fill="none" stroke="${t.border}" stroke-width="1.4"/>
</svg>`;
}

function renderDivider(mode) {
  const t = getTheme(mode);
  const cy = t.accents.cyan.main;
  const vi = t.accents.violet.main;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 24" width="1200" height="24" role="presentation">
  <defs>
    <linearGradient id="div-l-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cy}" stop-opacity="0"/>
      <stop offset="40%" stop-color="${cy}" stop-opacity="0.35"/>
      <stop offset="50%" stop-color="${vi}" stop-opacity="0.85"/>
      <stop offset="60%" stop-color="${cy}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${cy}" stop-opacity="0"/>
    </linearGradient>
    <style>
      @keyframes div-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      .dp { animation: div-pulse 2.8s ease-in-out infinite; }
    </style>
  </defs>
  <rect x="40" y="11" width="1120" height="1.6" rx="0.8" fill="url(#div-l-${mode})"/>
  <g transform="translate(600,12)" class="dp">
    <rect x="-5" y="-5" width="10" height="10" rx="1.5" transform="rotate(45)" fill="${t.bgB}" stroke="${cy}" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="1.8" fill="${vi}"/>
  </g>
</svg>`;
}

function renderAbout(mode) {
  const t = getTheme(mode);
  const c = t.code;
  const cy = t.accents.cyan;
  const vi = t.accents.violet;
  const em = t.accents.emerald;
  const am = t.accents.amber;

  const lines = [
    `<tspan fill="${c.kw}">const</tspan> <tspan fill="${c.id}">engineer</tspan> <tspan fill="${c.punc}">=</tspan> <tspan fill="${c.punc}">{</tspan>`,
    `  <tspan fill="${c.key}">name</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.str}">"Olaoluwa Oluwarotimi"</tspan><tspan fill="${c.punc}">,</tspan>`,
    `  <tspan fill="${c.key}">handle</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.str}">"@Saivi-9"</tspan><tspan fill="${c.punc}">,</tspan>`,
    `  <tspan fill="${c.key}">degree</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.str}">"BSc Software Eng · EUL '27"</tspan><tspan fill="${c.punc}">,</tspan>`,
    `  <tspan fill="${c.key}">domains</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.punc}">[</tspan><tspan fill="${c.str}">"Clinical AI"</tspan><tspan fill="${c.punc}">,</tspan> <tspan fill="${c.str}">"C++20"</tspan><tspan fill="${c.punc}">,</tspan> <tspan fill="${c.str}">"Web"</tspan><tspan fill="${c.punc}">,</tspan> <tspan fill="${c.str}">"Unity 6"</tspan><tspan fill="${c.punc}">],</tspan>`,
    `  <tspan fill="${c.key}">principles</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.punc}">[</tspan>`,
    `    <tspan fill="${c.str}">"Measured Benchmarks"</tspan><tspan fill="${c.punc}">,</tspan> <tspan fill="${c.str}">"Explainable AI"</tspan><tspan fill="${c.punc}">,</tspan>`,
    `    <tspan fill="${c.str}">"Fail-Closed Security"</tspan><tspan fill="${c.punc}">,</tspan> <tspan fill="${c.str}">"Automated CI"</tspan>`,
    `  <tspan fill="${c.punc}">],</tspan>`,
    `  <tspan fill="${c.key}">openTo</tspan><tspan fill="${c.punc}">:</tspan> <tspan fill="${c.str}">"SWE · ML/AI · Full-Stack Internships"</tspan>`,
    `<tspan fill="${c.punc}">}</tspan><tspan class="cursor-blink" fill="${cy.main}">▊</tspan>`,
  ];

  const codeSvg = lines
    .map((line, i) => {
      const y = 60 + i * 18.2;
      const ln = String(i + 1).padStart(2, "0");
      return `<text x="20" y="${y}" class="mono" font-size="11" fill="${c.num}">${ln}</text>
      <text x="48" y="${y}" class="mono" font-size="11.2" xml:space="preserve">${line}</text>`;
    })
    .join("\n");

  const pillars = [
    {
      x: 600,
      y: 0,
      accent: cy,
      title: "Clinical AI & ML",
      line1: "Chest X-Ray Grad-CAM, 12-lead ECG",
      line2: "& calibrated uncertainty pipelines.",
      icon: `<path d="M 3 12 H 7 L 9.5 6.5 L 12.5 17.5 L 15 12 H 19" fill="none" stroke="${cy.main}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
    {
      x: 910,
      y: 0,
      accent: vi,
      title: "Native C++20 & Graphics",
      line1: "Sub-ms hybrid search, Gorgon 4.2",
      line2: "rasterizers & real-time SSAA.",
      icon: `<rect x="4" y="4" width="14" height="14" rx="2.5" fill="none" stroke="${vi.main}" stroke-width="1.7"/><rect x="8" y="8" width="6" height="6" rx="1" fill="${vi.main}" opacity="0.8"/>`,
    },
    {
      x: 600,
      y: 142,
      accent: em,
      title: "Full-Stack Platforms",
      line1: "Next.js, FastAPI, Cloudflare Edge",
      line2: "& type-safe 4-language RTL i18n.",
      icon: `<path d="M 4 7 H 18 M 4 12 H 18 M 4 17 H 12" fill="none" stroke="${em.main}" stroke-width="1.9" stroke-linecap="round"/><circle cx="16.5" cy="17" r="2.2" fill="${em.main}"/>`,
    },
    {
      x: 910,
      y: 142,
      accent: am,
      title: "Unity 6 & Shaders",
      line1: "URP 17 tactical FPS architecture,",
      line2: "C# gameplay & custom HLSL/ShaderLab.",
      icon: `<polygon points="11,3 19,7.5 19,16.5 11,21 3,16.5 3,7.5" fill="none" stroke="${am.main}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="11" cy="12" r="2.2" fill="${am.main}"/>`,
    },
  ];

  const pillarsSvg = pillars
    .map(
      (p) => `
    <g transform="translate(${p.x}, ${p.y})">
      <rect x="0.7" y="0.7" width="288.6" height="124.6" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <rect x="1" y="16" width="3.5" height="94" rx="1.75" fill="${p.accent.main}"/>
      <rect x="20" y="18" width="32" height="32" rx="8" fill="${p.accent.tint}" stroke="${p.accent.border}" stroke-width="1"/>
      <g transform="translate(25, 23)">${p.icon}</g>
      <text x="64" y="39" class="sans" font-size="14.5" font-weight="700" fill="${t.text}">${esc(p.title)}</text>
      <text x="20" y="78" class="sans" font-size="12.3" fill="${t.muted}">${esc(p.line1)}</text>
      <text x="20" y="98" class="sans" font-size="12.3" fill="${t.muted}">${esc(p.line2)}</text>
    </g>`
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 268" width="1200" height="268" role="img" aria-label="About Olaoluwa Oluwarotimi and engineering pillars">
  <defs>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      @keyframes blink { 0%, 48% { opacity: 1; } 50%, 96% { opacity: 0.1; } 100% { opacity: 1; } }
      .cursor-blink { animation: blink 1.2s steps(1, end) infinite; }
    </style>
  </defs>

  <!-- Left Pane: IDE Profile Card -->
  <g>
    <rect x="0.7" y="0.7" width="578.6" height="266.6" rx="12" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
    <path d="M 1 13 A 12 12 0 0 1 13 1 L 567 1 A 12 12 0 0 1 579 13 L 579 34 L 1 34 Z" fill="${t.cardAlt}"/>
    <line x1="1" y1="34" x2="579" y2="34" stroke="${t.border}" stroke-width="1"/>
    <circle cx="20" cy="17.5" r="4.2" fill="#EF4444" opacity="0.85"/>
    <circle cx="34" cy="17.5" r="4.2" fill="#F59E0B" opacity="0.85"/>
    <circle cx="48" cy="17.5" r="4.2" fill="#10B981" opacity="0.85"/>
    <text x="290" y="21.5" text-anchor="middle" class="mono" font-size="10.5" font-weight="600" fill="${t.muted}">olaoluwa.profile.ts</text>
    ${codeSvg}
  </g>

  <!-- Right Pane: 2x2 Engineering Pillars -->
  ${pillarsSvg}
</svg>`;
}

function renderBuilding(mode) {
  const t = getTheme(mode);
  const items = [
    {
      x: 0,
      accent: t.accents.cyan,
      badge: "CAPSTONE · PRIVATE",
      title: "CordaIQ",
      desc: [
        "Reliability-aware 12-lead ECG (PTB-XL)",
        "analysis with calibrated abstention and",
        "medical report consistency verification.",
      ],
      metric: "EUL Final-Year Capstone · 6 Modules",
      chips: ["Python 3.11", "uv", "Calibrated ML"],
    },
    {
      x: 408,
      accent: t.accents.violet,
      badge: "SYSTEMS · PRIVATE",
      title: "CortexCPP v2.0",
      desc: [
        "Zero-dependency C++20 code engine with",
        "hybrid BM25F + 128-D search, PageRank,",
        "Tarjan SCC & embedded WinSock2 Studio.",
      ],
      metric: "908k tok/s · <1 ms Query · 0 Deps",
      chips: ["C++20", "CMake", "Win32"],
    },
    {
      x: 816,
      accent: t.accents.amber,
      badge: "GAME DEV · PRIVATE",
      title: "BREACH // ZERO 2.0",
      desc: [
        "Golden-hour tactical FPS engineered in",
        "Unity 6 (URP 17) with modular C# combat",
        "systems and custom ShaderLab/HLSL.",
      ],
      metric: "Unity 6000.5 · URP 17 · Custom HLSL",
      chips: ["Unity 6", "C#", "ShaderLab"],
    },
  ];

  const cards = items
    .map((item) => {
      let cx = 20;
      const chipsSvg = item.chips
        .map((chip) => {
          const w = chipWidth(chip, 10, 18);
          const s = `<rect x="${cx}" y="182" width="${w}" height="24" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
          <text x="${cx + w / 2}" y="198" text-anchor="middle" class="mono" font-size="10" font-weight="500" fill="${t.chipText}">${esc(chip)}</text>`;
          cx += w + 8;
          return s;
        })
        .join("");

      const badgeW = Math.ceil(item.badge.length * 6.3 + 28);

      return `<g transform="translate(${item.x}, 4)">
      <rect x="0.7" y="0.7" width="382.6" height="222.6" rx="13" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
      <path d="M 1 14 A 13 13 0 0 1 14 1 L 370 1 A 13 13 0 0 1 383 14 L 383 5 L 1 5 Z" fill="${item.accent.main}"/>
      <rect x="1" y="1" width="382" height="4" rx="2" fill="${item.accent.main}" opacity="0.9"/>

      <!-- Status pill -->
      <rect x="20" y="20" width="${badgeW}" height="22" rx="11" fill="${item.accent.tint}" stroke="${item.accent.border}" stroke-width="0.9"/>
      <circle cx="32" cy="31" r="3.2" fill="${item.accent.main}" class="pulse-dot"/>
      <text x="41" y="34.5" class="mono" font-size="9.2" font-weight="700" letter-spacing="0.4" fill="${item.accent.text}">${esc(item.badge)}</text>

      <!-- Title & desc -->
      <text x="20" y="70" class="sans" font-size="20" font-weight="800" letter-spacing="-0.4" fill="${t.text}">${esc(item.title)}</text>
      <text x="20" y="95" class="sans" font-size="12.5" fill="${t.muted}">${esc(item.desc[0])}</text>
      <text x="20" y="113" class="sans" font-size="12.5" fill="${t.muted}">${esc(item.desc[1])}</text>
      <text x="20" y="131" class="sans" font-size="12.5" fill="${t.muted}">${esc(item.desc[2])}</text>

      <!-- Metric bar -->
      <rect x="20" y="146" width="344" height="24" rx="6" fill="${t.metricBg}" stroke="${t.border}" stroke-width="0.9"/>
      <text x="30" y="161.5" class="mono" font-size="9.8" font-weight="600" fill="${item.accent.text}">▸ ${esc(item.metric)}</text>

      <!-- Chips -->
      ${chipsSvg}
    </g>`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 232" width="1200" height="232" role="img" aria-label="Currently building active R&amp;D projects">
  <defs>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse-dot { animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>
  ${cards}
</svg>`;
}

const FEATURED_CARDS = [
  {
    file: "card-deep-health",
    accent: "cyan",
    eyebrow: "CLINICAL AI · PYTORCH & PACS",
    metric: "0.9926 AUC · 30/30 Tests",
    title: "Deep Health AI v2.0",
    desc: [
      "Multi-modal clinical AI suite & React 19 PACS workstation combining",
      "CXR Grad-CAM CNNs (3,148 scans), 1D ECG ResNet/AE (17.5k beats),",
      "and 20-biomarker Cardiology EHR risk fusion with live HF Hub.",
    ],
    chips: ["Python", "PyTorch", "FastAPI", "React 19", "Docker"],
    icon: (col) =>
      `<path d="M 2 11 H 6 L 8.5 5.5 L 11.5 16.5 L 14 11 H 18" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    file: "card-student-predictor",
    accent: "violet",
    eyebrow: "ML STUDIO · SCIKIT-LEARN & LGBM",
    metric: "20k Rows · 9-Model CV",
    title: "Student Performance Predictor v2.0",
    desc: [
      "20,000-student academic forecasting studio featuring 28 engineered",
      "behavioral features, a 9-model 5-fold CV tournament, What-If",
      "intervention simulator, and Hugging Face Hub benchmark integration.",
    ],
    chips: ["Python", "Scikit-Learn", "LightGBM", "FastAPI", "React 19"],
    icon: (col) =>
      `<path d="M 3 16 L 7.5 11 L 11 13.5 L 17 6" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="6" r="2" fill="${col}"/>`,
  },
  {
    file: "card-polar-lab",
    accent: "rose",
    eyebrow: "GRAPHICS · C++17 & GORGON 4.2",
    metric: "5 Rasterizers · Live",
    title: "Polar Drawing Lab",
    desc: [
      "Interactive C++17 polar geometry workbench comparing 5 rasterizers",
      "(Direct Plot, Bresenham, Xiaolin Wu AA, Gorgon CGI Vector & Implicit",
      "Scan) on Rose & Maurer curves plus AET scanline polygon fill.",
    ],
    chips: ["C++17", "Gorgon 4.2", "CMake", "Rasterization"],
    icon: (col) =>
      `<circle cx="10" cy="10" r="7" fill="none" stroke="${col}" stroke-width="1.4" opacity="0.45"/><path d="M 10 3 C 13 6, 13 14, 10 17 C 7 14, 7 6, 10 3 Z M 3 10 C 6 7, 14 7, 17 10 C 14 13, 6 13, 3 10 Z" fill="none" stroke="${col}" stroke-width="1.6"/>`,
  },
  {
    file: "card-moire-lab",
    accent: "indigo",
    eyebrow: "OPTICAL SIM · C++17 & SSAA",
    metric: "1× vs 4×4 SSAA",
    title: "Moiré Lab",
    desc: [
      "Real-time optical interference visualizer built in C++17 & Gorgon 4.2",
      "featuring 2D inverse affine transforms, live Nyquist aliasing",
      "warnings, and split-screen 1× center-point vs. 4×4 SSAA comparison.",
    ],
    chips: ["C++17", "Gorgon SDK", "CMake", "SSAA"],
    icon: (col) =>
      `<circle cx="8.5" cy="10" r="6" fill="none" stroke="${col}" stroke-width="1.4" opacity="0.85"/><circle cx="12.5" cy="10" r="6" fill="none" stroke="${col}" stroke-width="1.4" opacity="0.6"/><circle cx="10.5" cy="10" r="2.2" fill="${col}"/>`,
  },
  {
    file: "card-clinic",
    accent: "emerald",
    eyebrow: "HEALTHCARE WEB · NEXT.JS",
    metric: "Zero-PII · Production",
    title: "Oluwarotimi Specialist Clinic",
    desc: [
      "Production cardiology clinic & diagnostic centre platform with",
      "stateless zero-PII design, fail-closed Origin/rate-limit/UUIDv4",
      "appointment delivery, WhatsApp booking, and restored SVG crest.",
    ],
    chips: ["TypeScript", "Next.js", "Cloudflare Workers", "SVG"],
    icon: (col) =>
      `<path d="M 10 2.5 L 16.5 5.2 V 10 C 16.5 13.8 13.7 16.8 10 18 C 6.3 16.8 3.5 13.8 3.5 10 V 5.2 Z" fill="none" stroke="${col}" stroke-width="1.7" stroke-linejoin="round"/><path d="M 10 7 V 13 M 7 10 H 13" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    file: "card-cysocial",
    accent: "sky",
    eyebrow: "MONOREPO · 4-LANG + RTL",
    metric: "OpenAPI 3.1 · Drizzle",
    title: "CySocial",
    desc: [
      "Full-stack pnpm workspace monorepo for a Cyprus digital agency with",
      "type-safe 4-language localization (TR / EN / RU / AR + full RTL),",
      "OpenAPI 3.1 + Orval codegen, Express 5, Zod v4, and Drizzle ORM.",
    ],
    chips: ["TypeScript", "React", "Express 5", "Drizzle", "PostgreSQL"],
    icon: (col) =>
      `<circle cx="10" cy="10" r="7" fill="none" stroke="${col}" stroke-width="1.6"/><ellipse cx="10" cy="10" rx="3.2" ry="7" fill="none" stroke="${col}" stroke-width="1.3"/><line x1="3.5" y1="10" x2="16.5" y2="10" stroke="${col}" stroke-width="1.3"/>`,
  },
];

function renderProjectCard(card, mode) {
  const t = getTheme(mode);
  const acc = t.accents[card.accent];
  const metricW = Math.ceil(card.metric.length * 6.0 + 22);
  let cx = 24;
  const chipsSvg = card.chips
    .map((chip) => {
      const w = chipWidth(chip, 10.2, 18);
      const s = `<rect x="${cx}" y="180" width="${w}" height="24" rx="6" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <text x="${cx + w / 2}" y="196" text-anchor="middle" class="mono" font-size="10.2" font-weight="500" fill="${t.chipText}">${esc(chip)}</text>`;
      cx += w + 8;
      return s;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 228" width="580" height="228" role="img" aria-label="${esc(card.title)}">
  <defs>
    <linearGradient id="c-bg-${card.file}-${mode}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.card}"/>
      <stop offset="100%" stop-color="${t.panelBot}"/>
    </linearGradient>
    <radialGradient id="c-gl-${card.file}-${mode}" cx="92%" cy="10%" r="48%">
      <stop offset="0%" stop-color="${acc.main}" stop-opacity="${mode === "dark" ? "0.14" : "0.08"}"/>
      <stop offset="100%" stop-color="${t.card}" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="c-clip-${card.file}-${mode}">
      <rect x="1" y="1" width="578" height="226" rx="14"/>
    </clipPath>
    <style>
      .sans { font-family: ${SANS}; }
      .mono { font-family: ${MONO}; }
    </style>
  </defs>

  <g clip-path="url(#c-clip-${card.file}-${mode})">
    <rect x="0" y="0" width="580" height="228" fill="url(#c-bg-${card.file}-${mode})"/>
    <rect x="0" y="0" width="580" height="228" fill="url(#c-gl-${card.file}-${mode})"/>
    <rect x="0" y="0" width="580" height="4" fill="${acc.main}"/>

    <!-- Icon badge + eyebrow -->
    <rect x="24" y="20" width="34" height="34" rx="9" fill="${acc.tint}" stroke="${acc.border}" stroke-width="1"/>
    <g transform="translate(31, 27)">${card.icon(acc.main)}</g>
    <text x="69" y="41" class="mono" font-size="10.2" font-weight="700" letter-spacing="0.55" fill="${acc.text}">${esc(card.eyebrow)}</text>

    <!-- Metric pill -->
    <rect x="${556 - metricW}" y="25" width="${metricW}" height="24" rx="12" fill="${t.metricBg}" stroke="${acc.border}" stroke-width="0.9"/>
    <text x="${556 - metricW / 2}" y="40.5" text-anchor="middle" class="mono" font-size="9.6" font-weight="700" fill="${acc.text}">${esc(card.metric)}</text>

    <!-- Title + arrow -->
    <text x="24" y="88" class="sans" font-size="21" font-weight="800" letter-spacing="-0.45" fill="${t.text}">${esc(card.title)}</text>
    <text x="556" y="87" text-anchor="end" class="mono" font-size="16" font-weight="600" fill="${acc.main}">↗</text>

    <!-- Description -->
    <text x="24" y="116" class="sans" font-size="13" fill="${t.muted}">${esc(card.desc[0])}</text>
    <text x="24" y="136" class="sans" font-size="13" fill="${t.muted}">${esc(card.desc[1])}</text>
    <text x="24" y="156" class="sans" font-size="13" fill="${t.muted}">${esc(card.desc[2])}</text>

    <!-- Subtle separator -->
    <line x1="24" y1="170" x2="556" y2="170" stroke="${t.border}" stroke-width="0.8" opacity="0.65"/>

    <!-- Tech chips -->
    ${chipsSvg}
  </g>
  <rect x="1" y="1" width="578" height="226" rx="14" fill="none" stroke="${t.border}" stroke-width="1.3"/>
</svg>`;
}

function renderFooter(mode) {
  const t = getTheme(mode);
  const cy = t.accents.cyan.main;
  const vi = t.accents.violet.main;
  const horizon =
    "M 60 30 L 538 30 L 549 30 L 556 22 L 564 38 L 573 12 L 582 43 L 591 30 L 606 30 L 617 23 L 628 30 L 1140 30";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 96" width="1200" height="96" role="img" aria-label="O.O_ Olaoluwa Oluwarotimi Engineered for Impact @Saivi-9">
  <defs>
    <linearGradient id="ft-line-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0"/>
      <stop offset="22%" stop-color="${cy}" stop-opacity="0.45"/>
      <stop offset="50%" stop-color="${cy}"/>
      <stop offset="78%" stop-color="${vi}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${t.border}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="ft-sweep-${mode}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${cy}"/>
      <stop offset="50%" stop-color="${cy}"/>
      <stop offset="100%" stop-color="${vi}"/>
    </linearGradient>
    <style>
      .mono { font-family: ${MONO}; }
      @keyframes ft-sweep {
        0% { stroke-dashoffset: 1120; }
        100% { stroke-dashoffset: -240; }
      }
      .ft-anim { stroke-dasharray: 180 940; animation: ft-sweep 4.2s linear infinite; }
    </style>
  </defs>

  <rect x="1" y="1" width="1198" height="94" rx="14" fill="${t.cardAlt}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Static dim horizon -->
  <path d="${horizon}" fill="none" stroke="url(#ft-line-${mode})" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
  <!-- Animated glowing pulse sweep -->
  <path d="${horizon}" fill="none" stroke="url(#ft-sweep-${mode})" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="ft-anim"/>

  <text x="600" y="62" text-anchor="middle" class="mono" font-size="11.5" font-weight="600" letter-spacing="1.5" fill="${t.textSub}">
    <tspan fill="${t.text}" font-weight="800">O.O</tspan><tspan fill="${cy}" font-weight="800">_</tspan>  ·  OLAOLUWA OLUWAROTIMI  ·  ENGINEERED FOR IMPACT  ·  <tspan fill="${cy}">@SAIVI-9</tspan>
  </text>
  <text x="600" y="80" text-anchor="middle" class="mono" font-size="9.5" letter-spacing="1.1" fill="${t.dim}">
    EUROPEAN UNIVERSITY OF LEFKE '27  ·  CLINICAL AI · C++20 · FULL-STACK · UNITY 6
  </text>
</svg>`;
}

for (const mode of ["dark", "light"]) {
  writeSvg(`header-${mode}.svg`, renderHeader(mode));
  writeSvg(`divider-${mode}.svg`, renderDivider(mode));
  writeSvg(`about-${mode}.svg`, renderAbout(mode));
  writeSvg(`building-${mode}.svg`, renderBuilding(mode));
  for (const card of FEATURED_CARDS) {
    writeSvg(`${card.file}-${mode}.svg`, renderProjectCard(card, mode));
  }
  writeSvg(`footer-${mode}.svg`, renderFooter(mode));
}

console.log(`Generated 22 SVG assets in ${ASSETS_DIR}`);
