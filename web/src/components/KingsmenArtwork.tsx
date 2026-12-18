import { useEffect, useRef, useState } from "react";
import { ExternalLink, BookOpen, Pause, Play, Waves, X } from "lucide-react";

const theme = "Seeking God and Knowing His Face";
const messages = [
  { name: "Still waters", verse: "Psalm 23:2", link: "We come to know God as our shepherd when we follow Him to still waters.", image: "/kingsmen-0.webp" },
  { name: "Praise", verse: "Isaiah 12:3–4", link: "Praise turns our attention to God and helps us remember what He has done.", image: "/kingsmen-1.webp" },
  { name: "Courage", verse: "Joshua 1:9", link: "The courage to keep watch grows from knowing that God is with us.", image: "/kingsmen-2.webp" },
  { name: "Protection", verse: "Psalm 46:4–5", link: "The psalmist finds security in the presence of God, even when the earth shakes.", image: "/kingsmen-3.webp" },
  { name: "The well", verse: "John 4:14", link: "At the well, Jesus invites us to know the One who offers living water.", image: "/kingsmen-4.webp" },
];
const positions = [[50,12],[84,39],[72,82],[28,82],[16,39]];
const labels = ["Ministry", "Sermon map", "Message art"];

function Network({ selected, choose }: { selected: number; choose?: (index: number) => void }) {
  return <div className="relative w-full aspect-square">
    <svg viewBox="0 0 100 100" className="absolute inset-0 w-full" aria-hidden="true">
      <polygon points="50,12 84,39 72,82 28,82 16,39" fill="none" stroke="#506080" strokeWidth=".35"/>
      {positions.map(([x,y], i) => <g key={x} stroke={i === selected ? "#ffca53" : "#8b9ec2"}>
        <line x1="50" y1="50" x2={x} y2={y} strokeWidth=".6"/>
        <circle cx={x} cy={y} r="4" fill={i === selected ? "#ffca53" : "#15203b"}/>
      </g>)}
    </svg>
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[39%] rounded-2xl border border-amber-400 bg-slate-950 px-1 py-2 text-[11px] leading-tight text-amber-200">
      <strong className="block mb-1 text-amber-400">2026</strong>{theme}
    </div>
    {choose && positions.map(([x,y], i) => <button type="button" key={x}
      style={{left:x+'%',top:y+'%'}} aria-pressed={selected === i} onClick={() => choose(i)}
      className="absolute -translate-x-1/2 -translate-y-1/2 w-[31%] min-h-11 rounded-xl bg-slate-800 border border-slate-500 text-xs text-white aria-pressed:bg-amber-400 aria-pressed:text-black">
      {messages[i].name}
    </button>)}
  </div>;
}

export function KingsmenArtwork({ track, onTap }: { track: number; onTap: () => boolean }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(track);
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<number | undefined>(undefined);
  const message = messages[track];

  useEffect(() => {
    if (paused || expanded) return;
    const timer = window.setTimeout(() => setSlide((slide + 1) % 3), 30000);
    return () => window.clearTimeout(timer);
  }, [slide, paused, expanded]);
  useEffect(() => () => window.clearTimeout(pending.current), []);

  function activate() {
    if (slide === 0) window.location.assign("https://wellofchristministriesza.vercel.app/");
    if (slide === 1) {
      setSelected(track);
      setExpanded(true);
      dialog.current?.showModal();
    }
  }

  return <section aria-label="Album artwork" className="mx-auto max-w-60">
    <button type="button" data-testid="album-art-sensor"
      aria-label={["Visit Well of Christ Ministries", "Expand sermon map", message.verse][slide]}
      onClick={event => {
        window.clearTimeout(pending.current);
        if (onTap()) return;
        if (event.detail === 0 && event.isTrusted) activate();
        else pending.current = window.setTimeout(activate, 800);
      }}
      className="relative w-full aspect-square overflow-hidden rounded-2xl border border-amber-300/40 text-amber-200 shadow-xl block"
      style={{background:"radial-gradient(ellipse at top,#203751,#091322 80%)"}}>
      {slide === 0 && <>
        <ExternalLink className="absolute right-3 top-3" size={16}/>
        <div className="mx-auto rounded-full border border-amber-300/60 w-24 h-24 flex flex-col items-center justify-center ring-1 ring-offset-4 ring-offset-slate-900 ring-amber-200/25">
          <svg width="30" height="34" aria-hidden="true"><path d="M15 2V32M4 12H26" stroke="currentColor" strokeWidth="3"/></svg>
          <BookOpen size={28} strokeWidth={1.3}/><Waves size={23} strokeWidth={1.4}/>
        </div>
        <div className="mt-4 font-serif text-2xl">Well of Christ</div>
        <div className="text-[10px] tracking-[.32em]">MINISTRIES</div>
        <div className="mt-2 text-[10px] tracking-widest text-slate-300">WELKOM · ZA</div>
      </>}
      {slide === 1 && <><Network selected={track}/><span className="absolute right-3 top-3">⛶</span></>}
      {messages.map((item, index) => (
        <img key={item.image} src={item.image} alt="" hidden={slide !== 2 || track !== index}
          className="absolute inset-0 w-full h-full object-cover" />
      ))}
      {slide === 2 && <>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        <div className="absolute bottom-5 w-full font-serif text-2xl">{message.name}<div className="text-sm">{message.verse}</div></div>
      </>}
    </button>
    <div className="flex items-center justify-center gap-1 mt-1">
      {labels.map((label,i) => <button key={label} type="button" aria-label={label} aria-pressed={slide===i}
        className="p-2" onClick={() => { window.clearTimeout(pending.current); setSlide(i); }}>
        <span className={slide===i ? "block rounded-full h-2 w-6 bg-amber-400" : "block rounded-full size-2 bg-slate-500"}/>
      </button>)}
      <button type="button" className="p-2 text-amber-200" aria-label={paused ? "Resume artwork rotation" : "Pause artwork rotation"} onClick={() => setPaused(!paused)}>
        {paused ? <Play size={14}/> : <Pause size={14}/>}
      </button>
    </div>
    <dialog ref={dialog} onClose={() => setExpanded(false)} aria-label="Sermon connections"
      className="m-auto w-[94vw] max-w-md rounded-2xl bg-slate-950 text-white p-4 backdrop:bg-black/80">
      <button className="float-right p-2" type="button" aria-label="Close map" onClick={() => dialog.current?.close()}><X/></button>
      <h2 className="text-xl font-serif text-amber-200">Sermon connections</h2>
      <p className="text-xs text-slate-300">2026 theme · {theme}</p>
      <Network selected={selected} choose={setSelected}/>
      <p className="text-amber-300">{messages[selected].verse}</p>
      <p className="text-sm my-2">{messages[selected].link}</p>
      <button type="button" className="underline text-sm p-2" onClick={() => setSelected(track)}>Now playing · {message.name}</button>
    </dialog>
  </section>;
}
