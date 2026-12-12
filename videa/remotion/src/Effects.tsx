import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

// ---------- efekty ----------
export const FireGlow: React.FC<{ x?: string; y?: string; w?: number; h?: number }> = ({ x = "50%", y = "70%", w = 35, h = 40 }) => {
  const f = useCurrentFrame();
  const o = 0.22 + 0.1 * Math.sin(f / 4) + 0.06 * Math.sin(f / 1.7);
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse ${w}% ${h}% at ${x} ${y}, rgba(255,150,60,1), rgba(255,150,60,0) 70%)`, opacity: o, mixBlendMode: "screen" }}
    />
  );
};
export const Glow: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [frames * 0.3, frames], [0, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 45% at 60% 50%, #fff, rgba(255,255,255,0) 70%)", opacity: o }} />;
};

// kouř z komínů: body v procentech obrazu
export const Smoke: React.FC<{ pts: [number, number][]; scale?: number }> = ({ pts, scale = 1 }) => {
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
export const Sparks: React.FC<{ x: number; y: number }> = ({ x, y }) => {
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


// padající sníh; vrstva malých ostrých vloček a několik velkých rozmazaných v popředí
export const Snow: React.FC<{ count?: number; speed?: number; seed?: string; big?: boolean }> = ({ count = 90, speed = 1, seed = "s", big = true }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const flake = (i: number, layer: "far" | "near") => {
    const k = `${seed}${layer}${i}`;
    const near = layer === "near";
    const size = near ? 14 + random(k + "z") * 12 : 3 + random(k + "z") * 6;
    const v = (near ? 3.2 : 1.1 + random(k + "v") * 1.3) * speed;
    const span = H + 60;
    const y = ((random(k + "y") * span + f * v) % span) - 30;
    const x = random(k + "x") * (W + 100) - 50 + Math.sin(f / (40 + random(k + "w") * 40) + i) * (near ? 40 : 18) + f * 0.25 * speed;
    return (
      <div key={k} style={{
        position: "absolute", left: ((x % (W + 100)) + W + 100) % (W + 100) - 50, top: y, width: size, height: size, borderRadius: "50%",
        background: "#fff", opacity: near ? 0.55 : 0.75 + random(k + "o") * 0.25,
        filter: near ? "blur(4px)" : undefined,
        boxShadow: near ? undefined : "0 0 2px rgba(70,90,110,0.55)",
      }} />
    );
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => flake(i, "far"))}
      {big && Array.from({ length: Math.round(count / 12) }).map((_, i) => flake(i, "near"))}
    </AbsoluteFill>
  );
};

// plamen svíčky: malá mihotavá teplá záře
export const Candle: React.FC<{ x: string; y: string; r?: number }> = ({ x, y, r = 12 }) => {
  const f = useCurrentFrame();
  const o = 0.35 + 0.12 * Math.sin(f / 2.3) + 0.08 * Math.sin(f / 0.9 + 1);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle ${r}vw at ${x} ${y}, rgba(255,190,90,1), rgba(255,170,70,0) 70%)`, opacity: o, mixBlendMode: "screen" }} />
  );
};
