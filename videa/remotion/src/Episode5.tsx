import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import data5 from "../../05-velka-morava/scenes.json";
import durations5 from "../../05-velka-morava/audio/durations.json";
import { makeEpisode } from "./Episode";
import { Buttons, FlashOut, makeVerdict } from "./Episode2";
import { Candle, FireGlow, Glow, Snow, Sparks } from "./Effects";
import { Caption, INK, ORANGE, PAPER, Title, font, usePop } from "./Overlays";

const DIR = "05-velka-morava";

// ---------- mapa Velké Moravy (S04) ----------
const W = 1920, H = 1080;
const LON0 = 8, LON1 = 26;
const SX = W / (LON1 - LON0);
const SY = SX / 0.655; // cos(49°)
const LAT0 = 45.6;
const px = (lon: number, lat: number) => [(lon - LON0) * SX, H - (lat - LAT0) * SY] as const;
type P = [number, number][];
const path = (pts: P, close = true) =>
  pts.map(([lo, la], i) => `${i ? "L" : "M"}${px(lo, la).map((v) => v.toFixed(1)).join(" ")}`).join(" ") + (close ? " Z" : "");
// hladká křivka přes body (Catmull-Rom → Bézier), pro řeky a hranice
const smooth = (pts: P, close = false) => {
  const p = pts.map(([lo, la]) => px(lo, la));
  const n = p.length;
  const at = (i: number) => (close ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (close ? " Z" : "");
};

// řeky (přibližně)
const RIVERS: P[] = [
  // Dunaj
  [[8, 47.95], [10, 48.45], [12.1, 49.0], [13.45, 48.57], [14.3, 48.3], [15.6, 48.4], [16.37, 48.2], [17.1, 48.14], [18.1, 47.76], [18.8, 47.8], [19.1, 47.6], [19.0, 47.0], [18.9, 46.2], [19.0, 45.4]],
  // Morava
  [[16.9, 50.2], [17.1, 49.6], [17.35, 49.2], [17.2, 48.85], [17.0, 48.6], [16.98, 48.17]],
  // Labe
  [[15.6, 50.7], [15.83, 50.2], [15.2, 50.03], [14.47, 50.35], [14.04, 50.66], [13.74, 51.05], [12.5, 51.6], [11.63, 52.13], [11.0, 52.7]],
  // Vltava
  [[14.0, 48.75], [14.47, 48.97], [14.35, 49.6], [14.42, 50.08], [14.47, 50.35]],
  // Odra
  [[17.6, 49.65], [18.28, 49.84], [17.93, 50.67], [17.03, 51.11], [16.08, 51.66], [15.0, 52.2], [14.6, 52.7]],
  // Visla
  [[18.9, 49.65], [19.94, 50.05], [21.75, 50.68], [21.5, 51.6], [21.0, 52.23], [20.3, 52.7]],
  // Váh
  [[19.6, 49.05], [18.74, 49.22], [18.04, 48.89], [17.83, 48.59], [18.0, 48.0], [18.1, 47.76]],
  // Tisa
  [[23.8, 48.2], [22.4, 48.2], [21.4, 48.12], [20.6, 47.6], [20.2, 47.17], [20.15, 46.25], [20.2, 45.6]],
];
const BALATON: P = [[17.25, 46.72], [17.6, 46.78], [18.1, 47.0], [18.2, 47.08], [17.95, 47.0], [17.45, 46.88], [17.25, 46.8]];

// jádro říše kolem roku 863 (Morava a Nitransko)
const CORE: P = [
  [15.45, 49.2], [15.65, 49.85], [16.3, 50.05], [16.9, 50.3], [17.6, 50.2], [18.3, 49.9], [18.9, 49.55], [19.35, 49.2],
  [19.5, 48.7], [19.0, 48.2], [18.6, 47.85], [18.0, 47.75], [17.15, 48.0], [16.9, 48.6], [16.2, 48.75], [15.6, 48.9],
];
// největší rozsah za Svatopluka kolem roku 890 (přibližně, hranice jsou sporné)
const MAX: P = [
  [12.1, 50.3], [12.9, 50.75], [14.3, 51.1], [15.3, 51.35], [16.5, 51.55], [17.8, 51.35], [19.0, 50.85], [20.6, 50.45],
  [21.6, 49.6], [22.3, 49.0], [22.0, 48.3], [21.0, 47.8], [19.6, 47.5], [18.9, 46.5], [18.0, 45.95], [16.8, 46.3],
  [16.0, 46.8], [15.9, 47.6], [16.3, 48.05], [15.0, 48.6], [13.8, 48.75], [12.6, 49.4],
];

// dnešní hranice Česka a Slovenska (jen pro orientaci)
const CZ: P = [
  [12.09, 50.25], [12.5, 50.4], [13.0, 50.6], [13.5, 50.7], [14.3, 51.05], [14.8, 50.87], [15.0, 51.0], [15.5, 50.78], [16.2, 50.66],
  [16.45, 50.3], [16.9, 50.45], [17.0, 50.25], [17.7, 50.33], [18.0, 50.0], [18.58, 49.9], [18.85, 49.52], [18.55, 49.48],
  [18.1, 49.05], [17.65, 48.85], [17.1, 48.83], [16.9, 48.6], [16.5, 48.78], [15.0, 49.0], [14.7, 48.6], [13.8, 48.77],
  [13.0, 49.3], [12.4, 49.75], [12.5, 49.98],
];
const SK: P = [
  [16.85, 48.6], [17.1, 48.83], [17.65, 48.85], [18.1, 49.05], [18.55, 49.48], [18.85, 49.52], [19.25, 49.4], [19.8, 49.2],
  [20.3, 49.35], [21.0, 49.4], [21.6, 49.45], [22.56, 49.08], [22.15, 48.4], [21.5, 48.5], [20.8, 48.57], [20.3, 48.27],
  [19.6, 48.23], [18.9, 47.95], [18.75, 47.82], [17.8, 47.74], [17.15, 48.0], [17.0, 48.15],
];

const MapLabel: React.FC<{ lon: number; lat: number; text: string; p: number; size?: number; color?: string; weight?: number; spacing?: number }> = ({
  lon, lat, text, p, size = 44, color = INK, weight = 500, spacing = 2,
}) => {
  const [x, y] = px(lon, lat);
  return (
    <div style={{
      position: "absolute", left: x, top: y, opacity: p, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * p})`,
      fontFamily: font, fontWeight: weight, fontSize: size, letterSpacing: spacing, color, whiteSpace: "nowrap",
      textShadow: "0 0 10px rgba(239,231,214,0.9)",
    }}>
      {text}
    </div>
  );
};

const Dot: React.FC<{ lon: number; lat: number; p: number; label: string; dx?: number; dy?: number }> = ({ lon, lat, p, label, dx = 22, dy = -24 }) => {
  const [x, y] = px(lon, lat);
  return (
    <>
      <div style={{ position: "absolute", left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: "50%", background: INK, border: `4px solid ${PAPER}`, transform: `scale(${p})` }} />
      <div style={{ position: "absolute", left: x + dx, top: y + dy, opacity: p, fontFamily: font, fontWeight: 700, fontSize: 36, color: INK, textShadow: "0 0 8px rgba(239,231,214,0.95)" }}>
        {label}
      </div>
    </>
  );
};

const MoravaMap: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const core = interpolate(f, [15, 55], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tMax = Math.round(frames * 0.5); // „v době největší slávy…“ – zhruba v půlce věty
  const max = interpolate(f, [tMax, tMax + 50], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lab = usePop(40);
  const towns = usePop(70);
  const regions = usePop(tMax + 30);
  const [cx, cy] = px(17.6, 48.9);
  // pomalý dojezd kamery na jádro říše
  const zoom = interpolate(f, [0, frames], [1.0, 1.08], clamp);
  return (
    <AbsoluteFill style={{ background: "#efe7d6", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
          <defs>
            <clipPath id="grow5"><circle cx={cx} cy={cy} r={max * 1500} /></clipPath>
            <pattern id="hatch5" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="22" height="22" fill="rgba(255,122,26,0.16)" />
              <line x1="0" y1="0" x2="0" y2="22" stroke="rgba(255,122,26,0.45)" strokeWidth="6" />
            </pattern>
          </defs>
          {RIVERS.map((r, i) => <path key={i} d={smooth(r)} stroke="#7fa7b5" strokeWidth={i === 0 ? 7 : 4} fill="none" strokeLinecap="round" />)}
          {[CZ, SK].map((b, i) => <path key={i} d={path(b)} fill="none" stroke="#9a907c" strokeWidth={3} strokeDasharray="4 9" strokeLinecap="round" strokeLinejoin="round" />)}
          <path d={smooth(BALATON, true)} fill="#9fc1cc" stroke="#7fa7b5" strokeWidth={3} />
          <path d={smooth(MAX, true)} clipPath="url(#grow5)" fill="url(#hatch5)" stroke={ORANGE} strokeWidth={5} strokeDasharray="16 12" opacity={max} />
          <path d={smooth(CORE, true)} fill={`rgba(255,122,26,${0.7 * core})`} stroke={INK} strokeWidth={6} strokeOpacity={core} strokeLinejoin="round" />
        </svg>
        <MapLabel lon={17.9} lat={49.35} text="VELKÁ MORAVA" p={lab} size={78} weight={700} spacing={6} color="#7a3300" />
        <MapLabel lon={10.0} lat={49.6} text="FRANKOVÉ" p={lab} size={52} color="#6b6356" spacing={8} />
        <MapLabel lon={23.6} lat={46.3} text="↘ BYZANC" p={lab} size={44} color="#6b6356" spacing={4} />
        <Dot lon={17.05} lat={48.8} p={towns} label="Mikulčice" dx={-200} dy={-58} />
        <Dot lon={18.08} lat={48.31} p={towns} label="Nitra" dx={24} dy={-14} />
        <MapLabel lon={14.4} lat={50.05} text="Čechy" p={regions} size={46} />
        <MapLabel lon={17.4} lat={50.95} text="Slezsko" p={regions} size={46} />
        <MapLabel lon={17.6} lat={46.45} text="Panonie" p={regions} size={46} />
      </AbsoluteFill>
      <Snow count={60} speed={0.7} big={false} seed="map" />
      <div style={{
        position: "absolute", left: 60, bottom: 220, opacity: regions, fontFamily: font, fontSize: 34, color: INK,
        background: "rgba(239,231,214,0.85)", padding: "10px 18px", borderRadius: 6, lineHeight: 1.5,
      }}>
        <div><span style={{ display: "inline-block", width: 34, height: 20, background: "rgba(255,122,26,0.7)", border: `3px solid ${INK}`, marginRight: 12, verticalAlign: "middle" }} />kolem roku 863</div>
        <div><span style={{ display: "inline-block", width: 34, height: 20, background: "rgba(255,122,26,0.25)", border: `3px dashed ${ORANGE}`, marginRight: 12, verticalAlign: "middle" }} />největší rozsah, kolem 890</div>
        <div><span style={{ display: "inline-block", width: 34, borderTop: "3px dotted #9a907c", marginRight: 12, verticalAlign: "middle" }} />dnešní hranice</div>
      </div>
    </AbsoluteFill>
  );
};

// titulní karta: obrázek posunutý dolů, aby nadpis nepřekrýval postavu
const TitleCard: React.FC<{ frames: number }> = () => (
  <AbsoluteFill style={{ background: "#eef0f2" }}>
    <Img src={staticFile(`${DIR}/flow/S03.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "translateY(150px) scale(0.86)" }} />
    <Snow count={70} speed={0.8} seed="title" />
  </AbsoluteFill>
);

const KrasneVanoce: React.FC = () => {
  const p = usePop(20);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 90 }}>
      <div style={{
        opacity: p, transform: `scale(${0.8 + 0.2 * p})`, fontFamily: font, fontWeight: 700, fontSize: 120, letterSpacing: 8,
        color: PAPER, textShadow: `0 6px 0 ${INK}, 0 0 30px rgba(255,190,90,0.8)`,
      }}>
        KRÁSNÉ VÁNOCE
      </div>
    </AbsoluteFill>
  );
};

// venkovní scény se sněhem
const SNOW = new Set(["S01", "S02", "S07", "S08", "S09", "S12", "S13", "S14", "S19", "S21", "S24", "S26", "S30", "S31", "S35"]);

// polohy ohně a svíček jsou odhad – doladit podle hotových obrázků
const Overlay5: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const snow = SNOW.has(id) ? <Snow seed={id} /> : null;
  const extra = (() => {
    switch (id) {
      case "S01": return <Caption text="Velká Morava · prosinec 863" delay={20} />;
      case "S03": return <Title text="VÁNOCE NA VELKÉ MORAVĚ" sub="Přežil bys Vánoce v roce 863?" />;
      case "S05": return (
        <>
          <FireGlow x="50%" y="60%" w={14} h={18} />
          <Caption text="Kníže Rostislav · 846–870" delay={30} />
        </>
      );
      case "S07": return <Caption text="Konstantin (Cyril) a Metoděj · 863" delay={40} />;
      case "S08": return <Caption text="Mikulčice" delay={30} />;
      case "S09": return <Caption text="nejméně 12 kostelů" delay={60} />;
      case "S10": return <FireGlow x="73%" y="52%" w={22} h={30} />;
      case "S11": return <FireGlow x="71%" y="42%" w={22} h={30} />;
      case "S13": return <Caption text="Gombíky · velkomoravské knoflíky" delay={120} />;
      case "S15": return <Caption text="Vánoce ← wîhe naht · svatá noc" delay={60} />;
      case "S16": return <Candle x="14%" y="35%" r={14} />;
      case "S17": return (
        <>
          <Candle x="28%" y="38%" />
          <Caption text="Hlaholice" delay={40} />
        </>
      );
      case "S18": return <Candle x="12%" y="42%" r={18} />;
      case "S19": return (
        <>
          <FireGlow x="50%" y="65%" w={25} h={30} />
          <Sparks x={50} y={55} />
          <Caption text="Zimní slunovrat" delay={60} />
        </>
      );
      case "S20": return (
        <>
          <Candle x="57%" y="55%" />
          <Caption text="Kračún · karácsony" delay={40} />
        </>
      );
      case "S21": return (
        <>
          <FireGlow x="11%" y="38%" w={14} h={20} />
          <Caption text="koleda ← calendae" delay={30} />
        </>
      );
      case "S23": return <Candle x="50.5%" y="52%" r={16} />;
      case "S25": return <FireGlow x="14%" y="45%" w={18} h={25} />;
      case "S26": return <Caption text="1812 · první stromek v Čechách" delay={60} />;
      case "S28": return <FireGlow x="16%" y="43%" w={18} h={25} />;
      case "S30": return <Caption text="864 · Ludvík Němec" delay={60} />;
      case "S32": return <Caption text="kolem 906 · konec Velké Moravy" delay={60} />;
      case "S34": return (
        <>
          <Candle x="43%" y="57%" r={12} />
          <Candle x="62.5%" y="61%" r={10} />
          <FireGlow x="83.5%" y="52%" w={16} h={24} />
        </>
      );
      case "S35": return (
        <>
          <KrasneVanoce />
          <Glow frames={frames} />
          <FlashOut frames={frames} />
        </>
      );
      case "S36": return (
        <>
          <Snow count={40} speed={0.6} big={false} seed="end" />
          <Buttons />
        </>
      );
      default: return null;
    }
  })();
  return (
    <>
      {snow}
      {extra}
    </>
  );
};

const ep5 = makeEpisode({
  dir: DIR,
  scenes: data5.scenes,
  durations: durations5 as Record<string, number>,
  Overlay: Overlay5,
  staticIds: new Set(["S03", "S36"]),
  Custom: {
    S03: TitleCard,
    S04: MoravaMap,
    S33: makeVerdict(DIR, [
      { img: "S11.png", t: "1. DEN" },
      { img: "S23.png", t: "ŠTĚDRÝ VEČER" },
      { img: "S29.png", t: "KONEC ZIMY" },
    ]),
  },
});
export const Episode5 = ep5.Component;
export const Episode5Visual = ep5.Visual;
export const episode5Frames = ep5.frames;

// náhledové kompozice (mapa a sníh na obrázku z E3), dokud nejsou obrázky
export const MoravaMapPreview: React.FC = () => <MoravaMap frames={420} />;
export const SnowPreview: React.FC = () => (
  <AbsoluteFill>
    <Img src={staticFile("03-doba-ledova/flow/S02.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Snow seed="pv" />
  </AbsoluteFill>
);
