import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import data4 from "../../04-keltove/scenes.json";
import durations4 from "../../04-keltove/audio/durations.json";
import { makeEpisode } from "./Episode";
import { Buttons, FlashOut, NextEpisode, makeVerdict } from "./Episode2";
import { Caption, INK, ORANGE, PAPER, Title, font, usePop } from "./Overlays";

const DIR = "04-keltove";

// ---------- mapa keltské Evropy (S04) ----------
const W = 1920, H = 1080;
const LON0 = -12, LON1 = 34;
const SX = W / (LON1 - LON0);
const SY = SX / 0.7;
const LAT0 = 39.5;
const px = (lon: number, lat: number) => [(lon - LON0) * SX, H - (lat - LAT0) * SY] as const;
type P = [number, number][];
const path = (pts: P, close = true) =>
  pts.map(([lo, la], i) => `${i ? "L" : "M"}${px(lo, la).map((v) => v.toFixed(1)).join(" ")}`).join(" ") + (close ? " Z" : "");

// hrubé obrysy pobřeží (jen pro orientaci)
const MAINLAND: P = [
  [-9, 37], [-9.5, 39], [-8.8, 42], [-9, 43.2], [-8, 43.7], [-4, 43.5], [-1.5, 43.4], [-1.2, 44.5], [-1.2, 46], [-2.2, 47.2],
  [-4.5, 47.9], [-4.5, 48.6], [-1.6, 48.7], [-1.3, 49.7], [0.2, 49.5], [1.5, 50.2], [2.5, 51.1], [4, 51.4], [4.8, 52.9],
  [6.8, 53.4], [8.5, 53.6], [8.8, 54.2], [8.6, 55.5], [8.1, 56.8], [10.5, 57.7], [10.8, 56.4], [10.2, 55.0], [11, 54.2],
  [13, 54.4], [14.2, 53.9], [16, 54.5], [18.5, 54.8], [20, 54.6], [21.2, 55.2], [21, 56.8], [23.5, 57.2], [24.3, 57.9],
  [24, 59.3], [28, 59.6], [35, 60], [35, 46.5], [30.5, 46], [29.6, 45.2], [28.6, 44.2], [28, 43], [28, 41.5], [26, 40.8],
  [23.5, 40.2], [22.6, 40.5], [24, 38], [22.5, 36.5], [21.5, 37.5], [19.5, 40.5], [19.4, 41.9], [16.5, 43.5], [14, 45.2],
  [13.6, 45.6], [12.3, 45.2], [12.4, 44.2], [13.6, 43.5], [16, 41.5], [18.5, 40.2], [17, 39], [16, 38], [15.6, 38.3],
  [16.2, 39.5], [15.6, 40.1], [14, 40.8], [12.5, 41.7], [11, 42.5], [10, 44], [8.8, 44.4], [7.5, 43.8], [6, 43.1],
  [4.5, 43.4], [3.1, 43.1], [3.2, 42], [0.8, 41], [-0.3, 39.5], [0.2, 38.8], [-0.7, 37.6], [-2.1, 36.7], [-4.4, 36.7],
  [-5.6, 36.0], [-6.3, 36.8], [-7.4, 37.2],
];
const BRITAIN: P = [
  [-5.7, 50.1], [-4, 50.4], [-1, 50.7], [1.4, 51.2], [1.7, 52.6], [0.3, 53.4], [-0.2, 54.3], [-1.6, 55.6], [-2.1, 57.1],
  [-1.8, 57.6], [-4, 57.6], [-3.1, 58.6], [-5, 58.6], [-6.2, 57.5], [-5.6, 56.2], [-4.9, 55], [-3, 54.9], [-3.4, 54.3],
  [-3, 53.4], [-4.6, 53.3], [-4.2, 52.5], [-5.3, 51.8], [-3.2, 51.5],
];
const IRELAND: P = [[-6, 52], [-6.2, 53.5], [-5.6, 54.5], [-7.3, 55.3], [-8.5, 54.9], [-10, 54.2], [-9.6, 53], [-10.4, 51.8], [-8.5, 51.6]];
const SCANDI: P = [[5, 58], [7, 58], [8.5, 58.3], [10.6, 59.4], [11.2, 58.6], [12.5, 56.3], [14.3, 55.5], [16, 56.4], [16.5, 57.8], [18.5, 59.4], [19, 61], [4, 61]];
const SICILY: P = [[12.4, 38], [15.6, 38.2], [15.1, 36.7], [12.5, 37.6]];
const SARDINIA: P = [[8.4, 39], [9.6, 39.1], [9.8, 41], [8.2, 40.9]];
const CORSICA: P = [[8.6, 41.4], [9.4, 41.4], [9.5, 43], [8.6, 42.5]];

// přibližné území keltských kmenů kolem 200–100 př. n. l. (oříznuté pevninou)
const CELTS: P = [
  [-12, 60], [-1, 60], [3, 55], [8, 52.5], [11, 51.3], [14, 51.3], [16.5, 50.8], [19, 49.8], [22, 48.6], [21.5, 46.8],
  [19.5, 45.2], [16.5, 45.3], [13.8, 45.8], [12.6, 44.3], [10.3, 44], [8, 44], [5, 43], [3, 42.6], [0.5, 42.6], [-1, 41],
  [-3, 40], [-6, 39.6], [-10, 39.6], [-10, 44], [-12, 48],
];
const BOHEMIA: P = [
  [12.1, 50.3], [12.5, 50.4], [13.0, 50.6], [14.3, 51.05], [14.8, 50.9], [15.0, 51.0], [16.3, 50.7], [16.6, 50.1],
  [15.9, 49.6], [15.4, 49.2], [15.0, 49.0], [14.7, 48.6], [13.8, 48.8], [13.0, 49.3], [12.4, 49.8],
];
const DANUBE: P = [[8.2, 47.9], [10, 48.5], [11.5, 48.75], [12.6, 48.9], [13.5, 48.55], [15.0, 48.3], [16.4, 48.2], [17.1, 48.1], [18.9, 47.8], [19.0, 46.5], [20.0, 45.3], [22, 44.6], [25, 43.7], [28, 44.5], [29.6, 45.2]];

const CeltMap: React.FC<{ frames: number }> = () => {
  const f = useCurrentFrame();
  const spread = interpolate(f, [15, 75], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const boh = interpolate(f, [150, 180], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lab = usePop(70);
  const bLab = usePop(185);
  const [cx, cy] = px(14.4, 49.9);
  const [r0x, r0y] = px(14.4, 49.9);
  const R = spread * 2200;
  const islands = [BRITAIN, IRELAND, SCANDI, SICILY, SARDINIA, CORSICA];
  return (
    <AbsoluteFill style={{ background: "#b9d3d8" }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <clipPath id="land">
            <path d={path(MAINLAND)} />
            {islands.map((p, i) => <path key={i} d={path(p)} />)}
          </clipPath>
          <clipPath id="grow">
            <circle cx={r0x} cy={r0y} r={R} />
          </clipPath>
        </defs>
        <g fill="#e6dfc8" stroke="#8c8670" strokeWidth={3} strokeLinejoin="round">
          <path d={path(MAINLAND)} />
          {islands.map((p, i) => <path key={i} d={path(p)} />)}
        </g>
        <g clipPath="url(#land)">
          <path d={path(CELTS)} clipPath="url(#grow)" fill="rgba(255,122,26,0.42)" stroke={ORANGE} strokeWidth={5} strokeDasharray="14 10" />
        </g>
        <path d={path(DANUBE, false)} stroke="#6f9cab" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={path(BOHEMIA)} fill={`rgba(255,122,26,${0.75 * boh})`} stroke={INK} strokeWidth={6} strokeOpacity={boh} strokeLinejoin="round" />
      </svg>
      <Label lon={1.5} lat={47.2} text="KELTOVÉ" p={lab} big />
      <Label lon={2.5} lat={46.0} text="Galie" p={lab} small />
      <Label lon={-2.2} lat={52.6} text="Británie" p={lab} small />
      <Label lon={-4.5} lat={41.2} text="Keltiberové" p={lab} small />
      <Label lon={19.5} lat={46.6} text="Podunají" p={lab} small />
      <Label lon={12.5} lat={41.6} text="ŘÍM" p={lab} small dark />
      <div style={{ position: "absolute", left: cx + 60, top: cy - 110, opacity: bLab, transform: `translateY(${(1 - bLab) * 20}px)` }}>
        <div style={{ fontFamily: font, fontWeight: 700, fontSize: 46, color: PAPER, background: INK, padding: "6px 20px", borderRadius: 6, borderLeft: `10px solid ${ORANGE}` }}>
          ◀ ČECHY · BÓJOVÉ
        </div>
      </div>
    </AbsoluteFill>
  );
};
const Label: React.FC<{ lon: number; lat: number; text: string; p: number; big?: boolean; small?: boolean; dark?: boolean }> = ({ lon, lat, text, p, big, small, dark }) => {
  const [x, y] = px(lon, lat);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, opacity: p,
        transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`,
        fontFamily: font, fontWeight: big ? 700 : 500, fontSize: big ? 92 : small ? 40 : 56,
        letterSpacing: big ? 10 : 2, color: big ? "#b84f00" : dark ? "#555" : INK, whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// ---------- efekty ----------
const FireGlow: React.FC<{ x?: string; y?: string }> = ({ x = "50%", y = "70%" }) => {
  const f = useCurrentFrame();
  const o = 0.22 + 0.1 * Math.sin(f / 4) + 0.06 * Math.sin(f / 1.7);
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse 35% 40% at ${x} ${y}, rgba(255,150,60,1), rgba(255,150,60,0) 70%)`, opacity: o, mixBlendMode: "screen" }}
    />
  );
};
const Glow: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [frames * 0.3, frames], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 45% at 60% 50%, #fff, rgba(255,255,255,0) 70%)", opacity: o }} />;
};

// kouř z komínů: body v procentech obrazu
const Smoke: React.FC<{ pts: [number, number][]; scale?: number }> = ({ pts, scale = 1 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {pts.flatMap(([x, y], i) =>
        Array.from({ length: 6 }).map((_, k) => {
          const life = 120;
          const t = ((f + k * (life / 6) + random(`o${i}`) * life) % life) / life;
          const sz = (14 + t * 46) * scale;
          return (
            <div
              key={`${i}-${k}`}
              style={{
                position: "absolute",
                left: `calc(${x}% + ${Math.sin(t * 5 + i) * 10 * scale + t * 30 * scale}px - ${sz / 2}px)`,
                top: `calc(${y}% - ${t * 150 * scale}px - ${sz / 2}px)`,
                width: sz, height: sz, borderRadius: "50%",
                background: "rgba(235,232,225,0.9)", filter: `blur(${4 + t * 8}px)`,
                opacity: Math.sin(t * Math.PI) * 0.55,
              }}
            />
          );
        })
      )}
    </AbsoluteFill>
  );
};
const Sparks: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 14 }).map((_, i) => {
        const life = 40 + random(`l${i}`) * 30;
        const t = ((f + random(`p${i}`) * life) % life) / life;
        return (
          <div key={i} style={{
            position: "absolute",
            left: `calc(${x}% + ${(random(`d${i}`) - 0.5) * 120 * t}px)`,
            top: `calc(${y}% - ${t * 220}px)`,
            width: 5, height: 5, borderRadius: "50%", background: "#ffc46b",
            boxShadow: "0 0 8px 3px rgba(255,150,50,0.8)", opacity: 1 - t,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

// titulní karta: obrázek posunutý dolů, aby nadpis nepřekrýval postavu
const TitleCard: React.FC<{ frames: number }> = () => (
  <AbsoluteFill style={{ background: "#efe7d6" }}>
    <Img src={staticFile(`${DIR}/flow/S03.png`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "translateY(150px) scale(0.86)" }} />
  </AbsoluteFill>
);

// Veo klipy, které zatím chybí -> statický obrázek s Ken Burns
const MISSING_CLIPS = ["S01", "S08", "S10", "S16", "S21", "S23", "S27", "S31"];

const Overlay4: React.FC<{ id: string; frames: number }> = ({ id, frames }) => {
  const still = (s: string) => MISSING_CLIPS.includes(s);
  switch (id) {
    case "S01":
      return (
        <>
          {still(id) && <Smoke pts={[[25, 19], [36, 21], [72, 19]]} scale={0.7} />}
          <Caption text="Čechy · 100 let př. n. l." delay={20} />
        </>
      );
    case "S03":
      return <Title text="KELTOVÉ" sub="Přežil bys mezi Kelty?" />;
    case "S05":
      return <Caption text="Boiohaemum → Bohemia" delay={60} />;
    case "S08":
      return (
        <>
          {still(id) && <Smoke pts={[[38, 36], [52, 30], [61, 38], [72, 33]]} scale={0.5} />}
          <Caption text="Oppidum Závist u Prahy" delay={60} />
        </>
      );
    case "S10":
      return still(id) ? <FireGlow x="50%" y="78%" /> : null;
    case "S12":
      return <Caption text="Plinius Starší: mýdlo vymysleli Galové" delay={40} />;
    case "S16":
      return still(id) ? (
        <>
          <FireGlow x="88%" y="58%" />
          <Sparks x={88} y={58} />
        </>
      ) : null;
    case "S20":
      return <Caption text="Duhovky · keltské zlaté mince" delay={60} />;
    case "S23":
      return still(id) ? <FireGlow x="50%" y="35%" /> : null;
    case "S29":
      return (
        <>
          <FireGlow x="45%" y="45%" />
          <Caption text="Samhain → Halloween" delay={60} />
        </>
      );
    case "S30":
      return <Caption text="Boudica · 1. století n. l." delay={90} />;
    case "S32":
      return <Caption text="Galové vyplenili Řím · kolem 390 př. n. l." delay={80} />;
    case "S35":
      return <Caption text="Markomani · král Marobud" delay={40} />;
    case "S40":
      return <NextEpisode text="PŘÍŠTĚ: VELKÁ MORAVA" />;
    case "S41":
      return (
        <>
          <Glow frames={frames} />
          <FlashOut frames={frames} />
        </>
      );
    case "S42":
      return <Buttons />;
    default:
      return null;
  }
};

const ep4 = makeEpisode({
  dir: DIR,
  scenes: data4.scenes,
  durations: durations4 as Record<string, number>,
  Overlay: Overlay4,
  imageFor: Object.fromEntries(MISSING_CLIPS.map((s) => [s, `${s}.png`])),
  staticIds: new Set(["S03", "S42"]),
  Custom: {
    S03: TitleCard,
    S04: CeltMap,
    S38: makeVerdict(DIR, [
      { img: "S14.png", t: "1. DEN" },
      { img: "S22.png", t: "1. MĚSÍC" },
      { img: "S32.png", t: "ROKY" },
    ]),
  },
});
export const Episode4 = ep4.Component;
export const Episode4Visual = ep4.Visual;
export const episode4Frames = ep4.frames;
