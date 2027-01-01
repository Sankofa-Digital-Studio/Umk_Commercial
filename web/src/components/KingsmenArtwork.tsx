import { Network, StudyReader } from "./StudyReader";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, BookOpen, Pause, Play, Waves, X } from "lucide-react";

const theme = "Seeking God and Knowing His Face";
const messages = [
  { name: "Still waters", verse: "Psalm 23:2", image: "/kingsmen-0.webp" },
  { name: "Praise", verse: "Isaiah 12:3–4", image: "/kingsmen-1.webp" },
  { name: "Courage", verse: "Joshua 1:9", image: "/kingsmen-2.webp" },
  { name: "Protection", verse: "Psalm 46:4–5", image: "/kingsmen-3.webp" },
  { name: "The well", verse: "John 4:14", image: "/kingsmen-4.webp" },
];
// Public study snapshot from Sankofa-Digital-Studio/well-of-christ @ 6653cba.
// These entry points are suggestions for the demo queue, not source relationships.
const suggestions = ["finding-rest", "deserve-the-glory", "courage-faith", "casting-cares", "solitary-prayer"];
const labels = ["Ministry", "Sermon map", "Message art"];

export function KingsmenArtwork({ track, onTap }: { track: number; onTap: () => boolean }) {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState(suggestions[track]);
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
      setSelected(suggestions[track]);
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
      {slide === 1 && <><Network selected={suggestions[track]}/><span className="absolute right-3 top-3">⛶</span></>}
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
    <button type="button" className="text-amber-200 text-sm underline py-2" onClick={() => {
      setExpanded(true);
      dialog.current?.showModal();
    }}>Study map &amp; transcripts</button>
    <dialog ref={dialog} onClose={() => setExpanded(false)} aria-label="Sermon connections"
      className="m-auto w-[94vw] max-w-md rounded-2xl bg-slate-950 text-white p-4 backdrop:bg-black/80">
      <button className="float-right p-2" type="button" aria-label="Close map" onClick={() => dialog.current?.close()}><X/></button>
      <h2 className="text-xl font-serif text-amber-200">Sermon connections</h2>
      <p className="text-xs text-slate-300">2026 theme · {theme}</p>
      <StudyReader selected={selected} choose={setSelected}/>
      <button type="button" className="underline text-sm p-2" onClick={() => setSelected(suggestions[track])}>Suggested for {message.name}</button>
    </dialog>
  </section>;
}
