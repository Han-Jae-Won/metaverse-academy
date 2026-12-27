import type { ReactNode } from "react";
import type { RelicId } from "@/lib/historyRelics";

/** Pictures of the relics, 300 by 300. The background changes across the picture so that every puzzle piece looks different. */
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rad = (deg: number) => (deg * Math.PI) / 180;

function Pottery() {
  // half width of the pot at height y
  const half = (y: number) => 88 * Math.sqrt(Math.max(0, 1 - ((y - 62) / 212) ** 2));
  return (
    <>
      <path d="M0 236 Q80 218 160 234 T300 226 V300 H0Z" fill="#d9b679" />
      <path d="M0 262 Q90 248 180 262 T300 256 V300 H0Z" fill="#c79f5e" />
      <path d="M62 60 C62 170 118 262 150 272 C182 262 238 170 238 60Z" fill="#b5713f" />
      <path d="M190 60 C190 170 160 250 150 272 C182 262 238 170 238 60Z" fill="#8f5530" opacity=".55" />
      <ellipse cx="150" cy="60" rx="88" ry="17" fill="#6d3f24" />
      <ellipse cx="150" cy="60" rx="88" ry="17" fill="none" stroke="#d29463" strokeWidth="5" />
      {range(9).map((row) => {
        const y = 92 + row * 18;
        const w = half(y) - 17;
        const n = Math.max(2, Math.round(w / 6));
        return range(n).map((i) => {
          const x = 150 - w + (i * 2 * w) / (n - 1);
          const lean = row % 2 ? 6 : -6;
          return <path key={`${row}-${i}`} d={`M${x} ${y} l${lean} 12`} stroke="#5f361d" strokeWidth="2.6" strokeLinecap="round" />;
        });
      })}
      <path d="M96 240 Q150 288 204 240 L214 262 Q150 300 88 262Z" fill="#d9b679" />
    </>
  );
}

function Crown() {
  const jade = (x: number, y: number, k: number) => (
    <path key={k} d={`M${x} ${y} c7 -1 10 8 4 13 c-3 3 -8 3 -9 1 c5 0 6 -4 3 -6 c-5 -1 -4 -8 2 -8Z`} fill="#3f9a72" stroke="#1f5f45" strokeWidth="1" />
  );
  const branch = (x: number, k: number) => (
    <g key={k}>
      <path d={`M${x} 206 V52 M${x - 21} 78 V98 H${x + 21} V78 M${x - 21} 118 V138 H${x + 21} V118 M${x - 21} 158 V178 H${x + 21} V158`} fill="none" stroke="#e8b93a" strokeWidth="10" strokeLinejoin="round" />
      <circle cx={x} cy="46" r="10" fill="#f3cf62" />
      {[78, 118, 158].flatMap((y, i) => [jade(x - 23, y - 12, i * 2), jade(x + 19, y - 12, i * 2 + 1)])}
      {[70, 110, 150, 190].map((y) => (
        <circle key={y} cx={x} cy={y} r="4" fill="#fff0b5" />
      ))}
    </g>
  );
  return (
    <>
      <ellipse cx="150" cy="268" rx="126" ry="20" fill="#3a1220" />
      {[-1, 1].map((e) => (
        <path key={e} d={`M${150 + e * 96} 210 Q${150 + e * 122} 140 ${150 + e * 112} 60 M${150 + e * 112} 150 q${e * 20} -14 ${e * 18} -40 M${150 + e * 118} 110 q${-e * 18} -12 ${-e * 14} -36`} fill="none" stroke="#c98f22" strokeWidth="9" strokeLinecap="round" />
      ))}
      {[82, 150, 218].map((x, k) => branch(x, k))}
      <path d="M48 200 Q150 232 252 200 V236 Q150 268 48 236Z" fill="#edbf44" stroke="#a8741a" strokeWidth="2" />
      {range(9).map((i) => {
        const x = 62 + i * 22;
        const y = 219 + 15 * Math.sin((Math.PI * (x - 48)) / 204);
        return <circle key={i} cx={x} cy={y} r="6" fill={i % 2 ? "#3f9a72" : "#fff0b5"} stroke="#a8741a" />;
      })}
      {[70, 230].map((x) => (
        <g key={x}>
          <path d={`M${x} 240 V282`} stroke="#e8b93a" strokeWidth="4" strokeDasharray="6 3" />
          <circle cx={x} cy="286" r="7" fill="#3f9a72" />
        </g>
      ))}
    </>
  );
}

function MoonJar() {
  return (
    <>
      <circle cx="238" cy="58" r="30" fill="#fdf2c8" />
      {range(4).map((i) => (
        <path key={i} d={`M${i * 34 + 10} 0 V206`} stroke="#5a4636" strokeWidth="5" />
      ))}
      {range(5).map((i) => (
        <path key={i} d={`M0 ${i * 42 + 12} H124`} stroke="#5a4636" strokeWidth="5" />
      ))}
      <rect y="216" width="300" height="84" fill="#7a4f31" />
      <path d="M0 232 H300 M0 262 H300" stroke="#64402a" strokeWidth="3" />
      <ellipse cx="160" cy="262" rx="88" ry="13" fill="#4a2d1c" opacity=".6" />
      <path d="M126 58 H188 L190 72 C240 84 256 122 253 160 C250 210 214 240 190 250 L186 262 H132 L128 250 C96 240 66 208 66 158 C66 118 88 82 124 72Z" fill="#f4f1e8" stroke="#c9c3b2" strokeWidth="2" />
      <path d="M190 72 C240 84 256 122 253 160 C250 210 214 240 190 250 L186 262 H166 C214 226 226 130 176 72Z" fill="#cfcabb" opacity=".7" />
      <path d="M67 164 Q160 178 253 160" fill="none" stroke="#d3cdbc" strokeWidth="3" />
      <ellipse cx="157" cy="59" rx="31" ry="6" fill="#b9b3a2" />
      <path d="M96 112 Q84 138 88 166" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <path d="M210 206 q14 -10 18 -26" fill="none" stroke="#ddc9a4" strokeWidth="8" strokeLinecap="round" opacity=".7" />
    </>
  );
}

function Bell() {
  return (
    <>
      <path d="M0 0 H300 V26 H0Z" fill="#8c3b2a" />
      {range(8).map((i) => (
        <rect key={i} x={i * 40 + 2} y="26" width="16" height="12" fill={i % 2 ? "#3f8c6b" : "#d9a441"} />
      ))}
      <path d="M0 270 H300 V300 H0Z" fill="#a99b84" />
      <path d="M14 38 V270 M286 38 V270" stroke="#7a3324" strokeWidth="20" />
      <path d="M126 66 Q124 36 150 38 Q178 38 174 66" fill="none" stroke="#3d5a4c" strokeWidth="11" />
      <rect x="164" y="32" width="15" height="36" rx="4" fill="#4d6e5d" />
      <path d="M92 72 Q150 54 208 72 C228 128 226 200 232 250 Q150 270 68 250 C74 200 72 128 92 72Z" fill="#5d8270" />
      <path d="M180 66 L208 72 C228 128 226 200 232 250 Q212 257 186 260 C194 190 194 120 180 66Z" fill="#3d5a4c" opacity=".6" />
      <path d="M90 78 Q150 62 210 78 L213 92 Q150 76 87 92Z" fill="#a9c2a0" />
      <path d="M70 230 Q150 250 230 230 L232 250 Q150 270 68 250Z" fill="#a9c2a0" />
      {[100, 164].map((x) => (
        <g key={x}>
          <rect x={x} y="96" width="38" height="34" fill="none" stroke="#a9c2a0" strokeWidth="4" />
          {range(9).map((i) => (
            <circle key={i} cx={x + 9 + (i % 3) * 10} cy={104 + Math.floor(i / 3) * 9} r="2.8" fill="#d6e4c6" />
          ))}
        </g>
      ))}
      <g stroke="#d6e4c6" strokeWidth="3.4" fill="none" strokeLinecap="round">
        <circle cx="112" cy="160" r="6" fill="#d6e4c6" />
        <path d="M112 168 q-2 14 8 20 h-22 q-2 -12 14 -20 M116 172 l14 -2 M104 176 q-14 -22 -8 -34 M100 184 q-16 -4 -14 -22 M118 186 q10 8 -2 14 h-20" />
        <circle cx="188" cy="160" r="6" fill="#d6e4c6" />
        <path d="M188 168 q2 14 -8 20 h22 q2 -12 -14 -20 M184 172 l-14 -2 M196 176 q14 -22 8 -34 M200 184 q16 -4 14 -22 M182 186 q-10 8 2 14 h20" />
      </g>
      <circle cx="150" cy="206" r="15" fill="#a9c2a0" />
      {range(8).map((i) => (
        <ellipse key={i} cx={150 + Math.cos(rad(i * 45)) * 10} cy={206 + Math.sin(rad(i * 45)) * 10} rx="5" ry="3.4" fill="#d6e4c6" transform={`rotate(${i * 45} ${150 + Math.cos(rad(i * 45)) * 10} ${206 + Math.sin(rad(i * 45)) * 10})`} />
      ))}
      <path d="M300 196 H246" stroke="#94683d" strokeWidth="18" />
    </>
  );
}

function Celadon() {
  const crane = (x: number, y: number, up: boolean) => (
    <g transform={`translate(${x} ${y}) rotate(${up ? -32 : 32})`}>
      <path d="M-11 0 Q0 -5 12 0 Q0 5 -11 0Z M-3 -2 L-9 -11 L5 -3Z M-3 2 L-8 10 L5 3Z" fill="#fbfaf2" />
      <path d="M11 0 L19 -2 M-11 0 L-18 2" stroke="#2c3b36" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
  const cloud = (x: number, y: number) => <path d={`M${x} ${y} q4 -7 10 -2 q8 -3 7 4 q-8 5 -17 -2Z`} fill="#e4efe2" opacity=".9" />;
  const rings: [number, number][] = [[118, 104], [180, 108], [148, 146], [120, 186], [176, 186]];
  return (
    <>
      <path d="M0 246 H300 V300 H0Z" fill="#7b5a43" />
      <path d="M36 0 V246 M264 0 V246" stroke="#cbbfa8" strokeWidth="7" />
      <ellipse cx="150" cy="276" rx="66" ry="10" fill="#4b3324" opacity=".6" />
      <path d="M130 26 H170 L167 44 C214 52 232 84 226 122 C220 168 192 196 190 238 L194 274 H106 L110 238 C108 196 80 168 74 122 C68 84 86 52 133 44Z" fill="#8fb8a2" stroke="#5f8b77" strokeWidth="2" />
      <path d="M167 44 C214 52 232 84 226 122 C220 168 192 196 190 238 L194 274 H168 C168 200 208 120 167 44Z" fill="#5f8b77" opacity=".5" />
      <path d="M112 56 Q150 44 188 56" fill="none" stroke="#fbfaf2" strokeWidth="4" strokeDasharray="7 4" />
      {rings.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="21" fill="none" stroke="#fbfaf2" strokeWidth="3" />
          <circle cx={x} cy={y} r="17.5" fill="none" stroke="#2c3b36" strokeWidth="1.8" />
          {crane(x, y, true)}
        </g>
      ))}
      {crane(150, 76, false)}
      {crane(94, 142, false)}
      {crane(204, 148, false)}
      {crane(148, 214, false)}
      {cloud(146, 108)}
      {cloud(90, 82)}
      {cloud(198, 78)}
      {cloud(140, 180)}
      {range(9).map((i) => (
        <path key={i} d={`M${110 + i * 9.4} 268 q4 -22 8 0Z`} fill="#fbfaf2" opacity=".85" />
      ))}
      <path d="M94 88 Q84 112 94 138" fill="none" stroke="#dff0e4" strokeWidth="7" strokeLinecap="round" opacity=".8" />
    </>
  );
}

function RainGauge() {
  return (
    <>
      {range(26).map((i) => {
        const x = (i * 47) % 300;
        const y = (i * 71) % 190;
        return <path key={i} d={`M${x} ${y} l-6 20`} stroke="#dff0fb" strokeWidth="3" strokeLinecap="round" />;
      })}
      <path d="M0 226 Q80 204 160 222 T300 214 V300 H0Z" fill="#6b8f5a" />
      <path d="M214 214 V120 L252 98 L290 120 V210Z" fill="#b98a5c" />
      <path d="M200 124 Q252 74 300 122 L300 104 Q252 60 200 110Z" fill="#3e4a52" />
      <rect x="238" y="148" width="28" height="62" fill="#6f4a30" />
      <path d="M78 210 H188 L200 280 H66Z" fill="#a7a49b" />
      <path d="M160 210 H188 L200 280 H170Z" fill="#7f7c74" />
      <path d="M100 232 H164 M100 246 H164 M100 260 H150" stroke="#6a675f" strokeWidth="5" strokeDasharray="9 5" />
      <rect x="106" y="62" width="54" height="152" fill="#4f5d63" />
      <rect x="112" y="62" width="11" height="152" fill="#91a2a8" />
      <rect x="146" y="62" width="14" height="152" fill="#364247" />
      {[62, 112, 162].map((y) => (
        <rect key={y} x="101" y={y - 4} width="64" height="13" rx="4" fill="#7e8f95" />
      ))}
      <ellipse cx="133" cy="58" rx="32" ry="8" fill="#22303a" />
      <ellipse cx="133" cy="60" rx="24" ry="5" fill="#6fb2dc" />
      <path d="M44 268 L92 42 L100 44 L54 270Z" fill="#e6c88f" />
      {range(10).map((i) => (
        <path key={i} d={`M${51 + i * 4.3} ${250 - i * 20} l6 1.6`} stroke="#5d3c1c" strokeWidth="2.6" />
      ))}
    </>
  );
}

function Dagger() {
  return (
    <>
      {range(5).map((i) => (
        <path key={i} d={`M${-20 + i * 72} 300 Q${20 + i * 72} 150 ${-30 + i * 80} 0`} stroke="#8a7657" strokeWidth={6 + i * 3} fill="none" opacity=".45" />
      ))}
      <circle cx="58" cy="236" r="36" fill="#6f8f7f" stroke="#48665a" strokeWidth="5" />
      <path d="M30 236 L58 206 L86 236 L58 266Z M40 218 L76 254 M76 218 L40 254" fill="none" stroke="#48665a" strokeWidth="4" />
      <path d="M210 60 q46 -10 58 26 q-22 26 -56 10 q18 -14 -2 -36Z" fill="#8f8a80" stroke="#6d685f" strokeWidth="3" />
      <circle cx="236" cy="80" r="4" fill="#4e4a43" />
      <circle cx="248" cy="84" r="4" fill="#4e4a43" />
      <g transform="rotate(28 150 150)">
        <path d="M150 2 C160 26 164 44 178 66 C168 80 164 96 170 118 C178 146 172 170 160 186 H140 C128 170 122 146 130 118 C136 96 132 80 122 66 C136 44 140 26 150 2Z" fill="#7fa08f" stroke="#48665a" strokeWidth="3" />
        <path d="M150 8 V186" stroke="#d3e2d3" strokeWidth="7" />
        <path d="M156 20 C164 48 168 56 174 66 C162 82 160 98 166 120 C172 146 168 166 158 182Z" fill="#48665a" opacity=".5" />
        <path d="M124 186 H176 L170 202 H130Z" fill="#b08a45" />
        <path d="M138 202 H162 L166 254 H134Z" fill="#c6a25a" />
        <path d="M136 216 H164 M135 228 H165 M134 240 H166" stroke="#80602a" strokeWidth="3.4" />
        <path d="M112 254 H188 L180 276 H120Z" fill="#b08a45" stroke="#80602a" strokeWidth="2.6" />
        <circle cx="150" cy="284" r="9" fill="#80602a" />
      </g>
    </>
  );
}

function Sundial() {
  return (
    <>
      <circle cx="46" cy="46" r="25" fill="#ffd45e" />
      {range(8).map((i) => (
        <path key={i} d={`M${46 + Math.cos(rad(i * 45)) * 32} ${46 + Math.sin(rad(i * 45)) * 32} L${46 + Math.cos(rad(i * 45)) * 43} ${46 + Math.sin(rad(i * 45)) * 43}`} stroke="#ffd45e" strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M170 60 q12 -22 34 -12 q18 -18 38 0 q24 -2 24 18 H166Z" fill="#fff" opacity=".85" />
      <path d="M0 238 H300 V300 H0Z" fill="#b3a68e" />
      <path d="M0 262 H300 M70 238 V262 M170 238 V262 M250 238 V262 M30 262 V300 M130 262 V300 M220 262 V300" stroke="#94876f" strokeWidth="3" />
      {[-1, 1].map((e) => (
        <path key={e} d={`M${150 + e * 100} 150 q${e * 24} 44 ${e * 4} 116 h${-e * 24} q${e * 6} -60 ${-e * 20} -96Z`} fill="#7a5a2f" />
      ))}
      <path d="M40 142 C44 220 92 262 150 262 C208 262 256 220 260 142Z" fill="#8f6a37" />
      <path d="M200 142 C200 210 176 250 150 262 C208 262 256 220 260 142Z" fill="#6a4c22" opacity=".6" />
      <ellipse cx="150" cy="142" rx="116" ry="50" fill="#caa15a" />
      <ellipse cx="150" cy="144" rx="92" ry="37" fill="#4c3a22" />
      <g fill="none" stroke="#f1dda8" strokeWidth="2.2">
        {[8, 18, 28].map((d) => (
          <path key={d} d={`M${62 + d / 2} ${142 + d * 0.4} Q150 ${150 + d * 1.5} ${238 - d / 2} ${142 + d * 0.4}`} />
        ))}
        {range(7).map((i) => (
          <path key={i} d={`M${84 + i * 22} ${i === 0 || i === 6 ? 122 : i === 1 || i === 5 ? 114 : 109} Q${117 + i * 11} 150 ${105 + i * 15} ${i === 0 || i === 6 ? 172 : 179}`} />
        ))}
      </g>
      <path d="M150 178 L144 126 L156 126Z" fill="#ffe9ae" />
      <path d="M150 128 L192 156" stroke="#17100a" strokeWidth="6" strokeLinecap="round" opacity=".75" />
      {["🐇", "🐉", "🐍", "🐎", "🐑", "🐒", "🐓"].map((a, i) => (
        <text key={a} x={46 + i * 34.5} y={i === 0 || i === 6 ? 156 : i === 1 || i === 5 ? 181 : i === 3 ? 196 : 192} fontSize="13" textAnchor="middle">
          {a}
        </text>
      ))}
      <path d="M112 262 H188 L198 284 H102Z" fill="#7a5a2f" />
    </>
  );
}

function Jikji() {
  const cols = ["佛祖直指心體", "要節卷下宣光", "七年丁巳七月", "日清州牧外興", "德寺鑄字印施"];
  return (
    <>
      {range(6).map((i) => (
        <path key={i} d={`M0 ${20 + i * 54} H300`} stroke={i % 2 ? "#6b4a35" : "#7b5840"} strokeWidth="26" />
      ))}
      <g transform="rotate(-5 150 150)">
        <rect x="42" y="30" width="226" height="238" rx="3" fill="#2b2019" opacity=".45" />
        <rect x="34" y="22" width="226" height="238" rx="3" fill="#c79a55" />
        <rect x="46" y="28" width="210" height="226" fill="#efe0b9" />
        <path d="M46 28 h210 v40 q-60 26 -210 6Z" fill="#fff4d2" opacity=".55" />
        <path d="M46 214 q90 28 210 -8 v48 h-210Z" fill="#cdb27a" opacity=".5" />
        <rect x="66" y="42" width="176" height="198" fill="none" stroke="#3a2a1c" strokeWidth="3.5" />
        {range(4).map((i) => (
          <path key={i} d={`M${101.2 + i * 35.2} 42 V240`} stroke="#3a2a1c" strokeWidth="1.6" />
        ))}
        {/* read from the right, as in the book */}
        {cols.map((c, i) =>
          [...c].map((ch, j) => (
            <text key={`${i}-${j}`} x={224.4 - i * 35.2} y={69 + j * 31.5} fontSize="24" fontWeight={(i + j) % 3 ? 600 : 800} textAnchor="middle" fill={(i * j) % 4 === 3 ? "#5b4a38" : "#241a12"} fontFamily="serif">
              {ch}
            </text>
          )),
        )}
        {range(5).map((i) => (
          <path key={i} d={`M34 ${46 + i * 46} h14`} stroke="#a23b2d" strokeWidth="4" />
        ))}
      </g>
      <g transform="translate(244 246)">
        <rect x="-20" y="-20" width="38" height="38" fill="#7d868a" />
        <path d="M-20 -20 l8 -9 h38 l-8 9Z M18 -20 l8 -9 v38 l-8 9Z" fill="#a9b2b5" />
        <path d="M-10 -8 h18 M0 -14 v26 M-10 4 h18" stroke="#2f3639" strokeWidth="3.4" />
      </g>
    </>
  );
}

const ART: Record<RelicId, { sky: [string, string]; draw: () => ReactNode }> = {
  pottery: { sky: ["#f7e6c4", "#8fbfc9"], draw: Pottery },
  crown: { sky: ["#8d2f45", "#3f1430"], draw: Crown },
  moonjar: { sky: ["#33507d", "#a9b6cf"], draw: MoonJar },
  bell: { sky: ["#f4dcae", "#9cc3b4"], draw: Bell },
  celadon: { sky: ["#f3e7cf", "#c9a988"], draw: Celadon },
  raingauge: { sky: ["#6f8ba3", "#b7cdda"], draw: RainGauge },
  dagger: { sky: ["#d8c39a", "#96774b"], draw: Dagger },
  sundial: { sky: ["#a7d6f0", "#fbe7bd"], draw: Sundial },
  jikji: { sky: ["#6b4a35", "#7b5840"], draw: Jikji },
};

/** The whole picture, or one piece of it when `piece` is given. */
export function RelicArt({ id, piece, className = "" }: { id: RelicId; piece?: { i: number; n: number }; className?: string }) {
  const { sky, draw: Draw } = ART[id];
  const s = piece ? 300 / piece.n : 300;
  const view = piece ? `${(piece.i % piece.n) * s} ${Math.floor(piece.i / piece.n) * s} ${s} ${s}` : "0 0 300 300";
  const fill = `relic-sky-${id}`;
  return (
    <svg viewBox={view} className={className} aria-hidden>
      <defs>
        <linearGradient id={fill} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="300">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill={`url(#${fill})`} />
      <Draw />
    </svg>
  );
}
