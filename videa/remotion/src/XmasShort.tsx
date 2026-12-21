// vánoční shorty k dílům 1–4: nová narace přes obrázky z dané epizody, sníh, hudba z E5
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FPS } from "./Episode";
import { Snow } from "./Effects";
import meta from "../../vanoce-shorty/meta.json";
import s1 from "../../vanoce-shorty/v1-praha/scenes.json";
import d1 from "../../vanoce-shorty/v1-praha/audio/durations.json";
import c1 from "../../vanoce-shorty/v1-praha/titulky.json";
import s2 from "../../vanoce-shorty/v2-cechy/scenes.json";
import d2 from "../../vanoce-shorty/v2-cechy/audio/durations.json";
import c2 from "../../vanoce-shorty/v2-cechy/titulky.json";
import s3 from "../../vanoce-shorty/v3-ledova/scenes.json";
import d3 from "../../vanoce-shorty/v3-ledova/audio/durations.json";
import c3 from "../../vanoce-shorty/v3-ledova/titulky.json";
import s4 from "../../vanoce-shorty/v4-keltove/scenes.json";
import d4 from "../../vanoce-shorty/v4-keltove/audio/durations.json";
import c4 from "../../vanoce-shorty/v4-keltove/titulky.json";

type Scene = { id: string; narration: string; image: string };
type Cue = { start: number; end: number; text: string };
type Data = { scenes: Scene[]; durs: Record<string, number>; cues: Cue[]; title: string; label: string };

const M = meta as Record<string, { title: string; label: string }>;
const mk = (k: string, s: { scenes: Scene[] }, d: Record<string, number>, c: Cue[]): Data => ({
  scenes: s.scenes, durs: d, cues: c, title: M[k].title, label: M[k].label,
});
export const XMAS: Record<string, Data> = {
  "v1-praha": mk("v1-praha", s1, d1, c1 as Cue[]),
  "v2-cechy": mk("v2-cechy", s2, d2, c2 as Cue[]),
  "v3-ledova": mk("v3-ledova", s3, d3, c3 as Cue[]),
  "v4-keltove": mk("v4-keltove", s4, d4, c4 as Cue[]),
};

const GAP = 0.35;
const END = 3; // s
const INK = "#2a221a";
const PAPER = "#f3e9d6";
const ORANGE = "#ff7a1a";
const RED = "#c8323a";
const font = "'Oswald', 'Arial Narrow', sans-serif";
const FG_W = 1400;
const FG_H = Math.round((FG_W * 9) / 16);
const FG_TOP = 560;

const starts = (d: Data) => {
  let t = 0;
  return d.scenes.map((s) => {
    const a = t;
    t += d.durs[s.id] + GAP;
    return a;
  });
};
const narrFrames = (d: Data) => Math.round(d.scenes.reduce((a, s) => a + d.durs[s.id] + GAP, 0) * FPS);
export const xmasFrames = (k: string) => narrFrames(XMAS[k]) + END * FPS;

const Media: React.FC<{ src: string; style: React.CSSProperties }> = ({ src, style }) =>
  src.endsWith(".mp4") ? (
    <Video src={staticFile(src)} muted loop style={style} />
  ) : (
    <Img src={staticFile(src)} style={style} />
  );

const Shot: React.FC<{ src: string; frames: number; i: number }> = ({ src, frames, i }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, frames], i % 2 ? [1.1, 1.02] : [1.02, 1.1]);
  const fade = interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const cover: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <AbsoluteFill style={{ filter: "blur(40px) brightness(0.5)", transform: "scale(1.2)" }}>
        <Media src={src} style={cover} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: (1080 - FG_W) / 2, top: FG_TOP, width: FG_W, height: FG_H, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>
        <Media src={src} style={{ ...cover, transform: `scale(${z})` }} />
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC<{ cues: Cue[] }> = ({ cues }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cue = cues.find((c) => t >= c.start && t <= c.end + 0.04);
  if (!cue) return null;
  const pop = interpolate((t - cue.start) * FPS, [0, 5], [0.9, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: FG_TOP + FG_H + 70, left: 60, right: 60, textAlign: "center", fontFamily: font, fontWeight: 700, fontSize: 66, lineHeight: 1.18, color: PAPER, textShadow: `0 4px 0 ${INK}, 0 0 18px rgba(0,0,0,0.8)`, transform: `scale(${pop})` }}>
      {cue.text}
    </div>
  );
};

const Title: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 3, fps, config: { damping: 14 } });
  return (
    <div style={{ position: "absolute", top: 130, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 40, letterSpacing: 6, color: PAPER, background: RED, padding: "6px 22px", borderRadius: 8, opacity: p }}>
        ❄ VÁNOČNÍ SPECIÁL ❄
      </div>
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 78, lineHeight: 1.12, textAlign: "center", color: INK, background: PAPER, padding: "18px 36px", borderRadius: 10, borderBottom: `12px solid ${ORANGE}`, transform: `scale(${0.8 + 0.2 * p})`, opacity: p }}>
        {text}
      </div>
    </div>
  );
};

const EndCard: React.FC<{ label: string }> = ({ label }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: INK, opacity: o, justifyContent: "center", alignItems: "center", gap: 34 }}>
      <Snow count={70} seed="end" />
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 130, color: PAPER, textShadow: `7px 7px 0 ${RED}` }}>KRÁSNÉ VÁNOCE</div>
      <div style={{ fontFamily: font, fontWeight: 700, fontSize: 90, color: PAPER, textShadow: `5px 5px 0 ${ORANGE}` }}>{label}</div>
      <div style={{ fontFamily: font, fontWeight: 500, fontSize: 60, color: PAPER }}>Celé video na kanálu ▶</div>
    </AbsoluteFill>
  );
};

export const XmasShort: React.FC<{ k: string }> = ({ k }) => {
  const d = XMAS[k];
  const st = starts(d);
  const nf = narrFrames(d);
  const total = nf + END * FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {d.scenes.map((s, i) => {
        const from = Math.round(st[i] * FPS);
        const to = i + 1 < st.length ? Math.round(st[i + 1] * FPS) : nf;
        return (
          <Sequence key={s.id} from={from} durationInFrames={to - from}>
            <Shot src={s.image} frames={to - from} i={i} />
          </Sequence>
        );
      })}
      <Sequence durationInFrames={nf} layout="none">
        <Snow count={60} speed={0.8} seed={k} />
        <Captions cues={d.cues} />
        <Title text={d.title} />
      </Sequence>
      <Sequence from={nf}>
        <EndCard label={d.label} />
      </Sequence>
      <Audio src={staticFile(`vanoce-shorty/${k}/audio/narace.mp3`)} />
      <Audio
        src={staticFile("05-velka-morava/hudba/src-svatek.mp3")}
        loop
        volume={(f) => 0.14 * interpolate(f, [0, 15, total - 30, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </AbsoluteFill>
  );
};
