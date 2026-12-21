import { Composition } from "remotion";
import { Episode, episodeFrames, FPS } from "./Episode";
import { Short, ShortProps, shortFrames } from "./Short";
import { XmasShort, xmasFrames, XMAS } from "./XmasShort";
import { Episode2, episode2Frames } from "./Episode2";
import { Episode3, episode3Frames } from "./Episode3";
import { Episode4, episode4Frames } from "./Episode4";
import { Episode5, episode5Frames, MoravaMapPreview, SnowPreview } from "./Episode5";

// shorty z dílu: úseky v sekundách hlavního videa
const SHORTS: Record<string, ShortProps> = {
  "short-1-auto": { title: "V roce 1926 tě v Praze srazí auto ZPRAVA", segments: [{ from: 38.3, to: 74.7 }] },
  "short-2-karta": { title: "Zaplať kartou v Praze roku 1926", segments: [{ from: 142.99, to: 198.24 }] },
  "short-3-zachod": { title: "Jeden záchod pro celé patro", segments: [{ from: 244.65, to: 286.33 }] },
  "short-4-bacily": { title: "Největší zabiják Prahy 1926", segments: [{ from: 326.47, to: 370.55 }] },
  "e2-short-1-carodej": { episode: 2, title: "Ve středověku by tě měli za čaroděje", segments: [{ from: 79.54, to: 124.47 }] },
  "e2-short-2-brambory": { episode: 2, title: "Ve středověku nebyly brambory", segments: [{ from: 197.19, to: 231.54 }] },
  "e2-short-3-lazebnik": { episode: 2, title: "Středověký doktor? Lazebník.", segments: [{ from: 231.89, to: 283.75 }] },
  "e2-short-4-most": { episode: 2, title: "Karlův most a vejce v maltě?", segments: [{ from: 310.03, to: 345.58 }] },
  "e2-short-5-zabava": { episode: 2, title: "Středověký Netflix", segments: [{ from: 345.93, to: 387.94 }] },
  "e2-short-6-katedrala": { episode: 2, title: "Katedrálu sv. Víta stavěli 585 let", segments: [{ from: 39.45, to: 69.93 }] },
  "e3-short-1-mamut": { episode: 3, title: "Potkal bys mamuta?", segments: [{ from: 88.42, to: 121.75 }] },
  "e3-short-2-ledovec": { episode: 3, title: "Pokryl ledovec Čechy?", segments: [{ from: 38.61, to: 75.57 }] },
  "e3-short-3-kosti": { episode: 3, title: "Chýše z mamutích kostí", segments: [{ from: 206.18, to: 251.69 }] },
  "e3-short-4-venuse": { episode: 3, title: "Nejstarší keramika světa je z Moravy", segments: [{ from: 365.95, to: 401.68 }] },
  "e3-short-5-tenisky": { episode: 3, title: "Tvoje tenisky by tě zabily", segments: [{ from: 312.31, to: 336.17 }] },
  "e3-short-6-pes": { episode: 3, title: "Odkud se vzal první pes?", segments: [{ from: 336.52, to: 365.6 }] },
  "e3-short-7-tlupa": { episode: 3, title: "Přijala by tě tlupa?", segments: [{ from: 158.1, to: 205.83 }] },
  "e5-short-1-stromecek": { episode: 5, title: "Vánoce bez stromečku", segments: [{ from: 355.65, to: 390.44 }] },
  "e5-short-2-kapr": { episode: 5, title: "Štědrý večer bez kapra", segments: [{ from: 302.95, to: 341.16 }] },
  "e5-short-3-slunovrat": { episode: 5, title: "Vánoce a zimní slunovrat", segments: [{ from: 262.14, to: 302.6 }] },
  "e5-short-4-hlaholice": { episode: 5, title: "První slovanské písmo", segments: [{ from: 219.35, to: 261.79 }] },
  "e5-short-5-cyril": { episode: 5, title: "Proč přišli Cyril a Metoděj?", segments: [{ from: 56.44, to: 105.07 }] },
  "e5-short-6-mikulcice": { episode: 5, title: "12 kostelů v bažinách", segments: [{ from: 105.42, to: 149.85 }] },
  "e5-short-7-cyrilice": { episode: 5, title: "Konec Velké Moravy", segments: [{ from: 424.68, to: 453.18 }] },
  "e4-short-1-bohemia": { episode: 4, title: "Proč se nám říká Bohemia?", segments: [{ from: 37.86, to: 72.86 }] },
  "e4-short-2-kalhoty": { episode: 4, title: "Římané se smáli kalhotám", segments: [{ from: 145.13, to: 183.0 }] },
  "e4-short-3-mydlo": { episode: 4, title: "Mýdlo vymysleli Keltové?", segments: [{ from: 121.97, to: 144.78 }] },
  "e4-short-4-duhovky": { episode: 4, title: "Zlaté mince z duhy", segments: [{ from: 230.41, to: 256.26 }] },
  "e4-short-5-halloween": { episode: 4, title: "Halloween je keltský", segments: [{ from: 313.24, to: 349.76 }] },
  "e4-short-6-rim": { episode: 4, title: "Keltové vyplenili Řím", segments: [{ from: 361.64, to: 392.14 }] },
  "e4-short-7-zip": { episode: 4, title: "Zip v keltském hradišti", segments: [{ from: 413.26, to: 433.43 }] },
  "short-5-mlcet": {
    title: "Dokázal bys mlčet?",
    segments: [
      { from: 0, to: 14.76 },
      { from: 454.6, to: 477.63 },
    ],
  },
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="Praha1926"
      component={Episode}
      durationInFrames={episodeFrames}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Cechy1357"
      component={Episode2}
      durationInFrames={episode2Frames}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="DobaLedova"
      component={Episode3}
      durationInFrames={episode3Frames}
      fps={FPS}
      width={1920}
      height={1080}
    />    <Composition
      id="Keltove"
      component={Episode4}
      durationInFrames={episode4Frames}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition id="VelkaMorava" component={Episode5} durationInFrames={episode5Frames} fps={FPS} width={1920} height={1080} />
    <Composition id="MoravaMapa" component={MoravaMapPreview} durationInFrames={420} fps={FPS} width={1920} height={1080} />
    <Composition id="SnihTest" component={SnowPreview} durationInFrames={240} fps={FPS} width={1920} height={1080} />
    {Object.keys(XMAS).map((k) => (
      <Composition key={k} id={`vanoce-${k}`} component={XmasShort} defaultProps={{ k }} durationInFrames={xmasFrames(k)} fps={FPS} width={1080} height={1920} />
    ))}
    {Object.entries(SHORTS).map(([id, props]) => (
      <Composition
        key={id}
        id={id}
        component={Short}
        defaultProps={props}
        durationInFrames={shortFrames(props)}
        fps={FPS}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
