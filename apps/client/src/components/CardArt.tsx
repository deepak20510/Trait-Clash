// Original emblems drawn from the card id. No franchise artwork or symbols.
const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** A brush ring with ink drops and a small red seal. */
function Ink({ seed }: { seed: number }) {
  const turn = seed % 360;
  const gap = 30 + (seed % 50);
  return (
    <>
      <g transform={`rotate(${turn} 60 45)`} fill="none" stroke="var(--ink)" strokeLinecap="round">
        <circle cx="60" cy="45" r="28" strokeWidth="7" strokeDasharray={`${176 - gap} ${gap}`} />
        <circle cx="62" cy="44" r="23" strokeWidth="1.5" strokeDasharray={`${90 + (seed % 40)} 200`} />
      </g>
      {Array.from({ length: 3 + (seed % 4) }, (_, i) => {
        const a = ((seed >>> i) % 628) / 100 + i;
        return <circle key={i} cx={60 + Math.cos(a) * (36 + i * 2)} cy={45 + Math.sin(a) * 34} r={1 + ((seed >>> (i + 3)) % 3)} fill="var(--ink)" />;
      })}
      <rect x="92" y="62" width="17" height="17" rx="2" fill="var(--accent)" transform={`rotate(${(seed % 11) - 5} 100 70)`} />
    </>
  );
}

/** A six-armed frost crystal inside an iron ring. */
function Frost({ seed }: { seed: number }) {
  const branches = [0, 1, 2].map((i) => ({ y: 45 - 9 - i * 8, w: 3 + ((seed >>> (i * 4)) % 9) }));
  return (
    <>
      <polygon points="60,6 94,25.5 94,64.5 60,84 26,64.5 26,25.5" fill="none" stroke="var(--edge)" strokeWidth="3" />
      {Array.from({ length: 6 }, (_, arm) => (
        <g key={arm} transform={`rotate(${arm * 60} 60 45)`} stroke="var(--accent)" strokeWidth="2" fill="none">
          <path d="M60 45V13" />
          {branches.map((b) => <path key={b.y} d={`M${60 - b.w} ${b.y - b.w}L60 ${b.y}L${60 + b.w} ${b.y - b.w}`} />)}
        </g>
      ))}
      <circle cx="60" cy="45" r={3 + (seed % 5)} fill="var(--accent)" />
    </>
  );
}

export function CardArt({ id, theme }: { id: string; theme: string }) {
  const Art = theme === "got" ? Frost : Ink; // new themes: add an entry here
  return (
    <svg className="art" viewBox="0 0 120 90" aria-hidden="true">
      <Art seed={hash(id)} />
    </svg>
  );
}
