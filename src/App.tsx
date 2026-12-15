import { useEffect, useRef, useState } from 'react';

type Spot = 'aero' | 'frunk' | 'engine';
const base = import.meta.env.BASE_URL;
const asset = (name: string) => base + 'media/' + name;

const spots: { id: Spot; label: string; x: number; y: number; category: string; title: string; intro: string; items: string[]; number: string }[] = [
  { id:'aero', label:'Aerodynamics', x:22, y:56, category:'Exterior', title:'Aerodynamic precision', intro:'Every surface has a job.', items:['Front splitter','Side blade','Rear diffuser'], number:'01 / 03' },
  { id:'frunk', label:'Front boot', x:35, y:42, category:'Front bay', title:'Front compartment', intro:'Storage where the engine is not.', items:['Front lid','Front boot','Gas struts'], number:'02 / 03' },
  { id:'engine', label:'Mid-engine V8', x:76, y:68, category:'Powertrain', title:'Mid-mounted engine', intro:'Torque starts at the rear axle.', items:['Twin-turbo V8','Dry sump','Centre exhaust'], number:'03 / 03' },
];
const body = [
  { name:'Rosso Corsa', color:'#d7192d', file:'car-red.webp', cls:'paint-red' },
  { name:'Giallo Modena', color:'#e5b51c', file:'paint-yellow.png', cls:'paint-yellow' },
  { name:'Bianco Avus', color:'#e9e9e7', file:'paint-white.png', cls:'paint-white' },
  { name:'Argento', color:'#aeb1b5', file:'paint-silver.png', cls:'paint-silver' },
  { name:'Nero Daytona', color:'#292b2e', file:'paint-black.png', cls:'paint-black' },
];
const calipers = [
  { name:'Red calipers', color:'#d7192d', file:'', cls:'cal-red' },
  { name:'Silver calipers', color:'#aeb1b5', file:'caliper-silver.png', cls:'cal-silver' },
  { name:'Yellow calipers', color:'#e5b51c', file:'caliper-yellow.png', cls:'cal-yellow' },
];
const clips: Record<Spot, string> = { aero:'clip-aero-fwd.mp4', frunk:'clip-frunk-fwd.mp4', engine:'clip-xray-fwd.mp4' };

function LineIcon({ kind }: { kind: 'search'|'arrow'|'engine'|'layers'|'chip'|'wheel'|'mouse' }) {
  const p = { fill:'none', stroke:'currentColor', strokeWidth:1.4, strokeLinecap:'round' as const, strokeLinejoin:'round' as const };
  if(kind==='search') return <svg viewBox="0 0 24 24" {...p}><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg>;
  if(kind==='arrow') return <svg viewBox="0 0 24 24" {...p}><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;
  if(kind==='engine') return <svg viewBox="0 0 32 32" {...p}><path d="M5 12h4l3-4h8l3 4h4v11H8l-3-4zM12 8V5h8v3M9 16h14m-10 0v4m6-4v4m8-5h3v5h-3"/></svg>;
  if(kind==='layers') return <svg viewBox="0 0 32 32" {...p}><path d="m16 5 12 6-12 6-12-6 12-6ZM4 16l12 6 12-6M4 21l12 6 12-6"/></svg>;
  if(kind==='chip') return <svg viewBox="0 0 32 32" {...p}><rect x="8" y="8" width="16" height="16" rx="2"/><path d="M12 12h8v8h-8zM12 3v5m8-5v5m-8 16v5m8-5v5M3 12h5m-5 8h5m16-8h5m-5 8h5"/></svg>;
  if(kind==='wheel') return <svg viewBox="0 0 32 32" {...p}><circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="3"/><path d="m7 10 7 4m11-4-7 4m-2 5v8"/></svg>;
  return <svg viewBox="0 0 24 28" {...p}><rect x="5" y="2" width="14" height="23" rx="7"/><path d="M12 7v5"/></svg>;
}

export default function App() {
  const [active,setActive] = useState<Spot|null>(null);
  const [paint,setPaint] = useState(0);
  const [brake,setBrake] = useState(0);
  const [videoMissing,setVideoMissing] = useState(false);
  const [videoKey,setVideoKey] = useState(0);
  const timer = useRef<number|undefined>(undefined);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<number|undefined>(undefined);
  const selected = spots.find(s=>s.id===active);

  const clearCanvas = () => {
    if(frame.current) cancelAnimationFrame(frame.current);
    frame.current=undefined;
    const ctx=canvas.current?.getContext('2d');
    if(ctx && canvas.current) ctx.clearRect(0,0,canvas.current.width,canvas.current.height);
  };
  const draw = () => {
    const v=video.current, c=canvas.current;
    if(!v||!c||v.readyState<2) return;
    if(c.width!==v.videoWidth||c.height!==v.videoHeight){c.width=v.videoWidth;c.height=v.videoHeight;}
    const ctx=c.getContext('2d'); if(ctx){ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(v,0,0,c.width,c.height);}
    frame.current=requestAnimationFrame(draw);
  };
  const play = (file:string,rate=1) => {
    const v=video.current; if(!v) return;
    clearCanvas(); v.pause(); v.src=asset(file); v.playbackRate=rate; v.load();
    v.onloadeddata=()=>{void v.play().then(draw).catch(()=>setVideoMissing(true));};
    v.onerror=()=>{setVideoMissing(true);clearCanvas();};
    v.onended=()=>clearCanvas();
  };
  const enter = (id:Spot) => {
    window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>{
      setActive(id);setVideoMissing(false);setVideoKey(k=>k+1);
      play(clips[id]);
    },110);
  };
  const leave = (id:Spot) => {
    window.clearTimeout(timer.current);
    setActive(current=>current===id?null:current);
    const v=video.current;
    if(id==='aero'){v?.pause();clearCanvas();}
    if(id==='frunk'){
      if(v && v.src.includes('clip-frunk-fwd') && !v.ended){v.playbackRate=3;v.onended=()=>play('clip-frunk-rev.mp4');}
      else play('clip-frunk-rev.mp4');
    }
    if(id==='engine'){
      if(v && v.src.includes('clip-xray-fwd') && !v.ended){v.playbackRate=3;v.onended=()=>play('clip-xray-rev.mp4',1.8);}
      else play('clip-xray-rev.mp4',1.8);
    }
  };
  useEffect(()=>{
    [...body.map(x=>x.file),...calipers.map(x=>x.file)].filter(Boolean).forEach(f=>{const i=new Image();i.src=asset(f);});
    return ()=>{window.clearTimeout(timer.current);video.current?.pause();clearCanvas();};
  },[]);
  const changePaint=(i:number)=>setPaint(i);
  const changeBrake=(i:number)=>setBrake(i);
  return <main className="page" id="top">
    <header className="nav">
      <a className="brand" href="#top" aria-label="VEYRA 首页"><img src={base+'veyra-mark.svg'} alt="VEYRA 标志"/></a>
      <nav aria-label="主导航"><a className="current" href="#vehicles">Vehicles</a><a href="#design">Design</a><a href="#technology">Technology</a><a href="#heritage">Heritage</a></nav>
      <div className="actions"><button className="search" aria-label="搜索"><LineIcon kind="search"/> <span>Search</span></button><a className="configure" href="#configure">Configure <LineIcon kind="arrow"/></a></div>
    </header>

    <section className="intro" id="vehicles">
      <h1>More than fast.<br/>A higher <em>standard.</em></h1>
      <p><strong>Built around the driver</strong><br/>Performance. Craft. Sound. All in<br className="desktop"/> perfect balance.</p>
    </section>

    <section className="showcase" aria-label="VEYRA V8 跑车展示">
      <div className="visual">
        <div className="frame">
          <span className="kicker">V8 VELOCITA</span>
          <img className={'car '+body[paint].cls} src={asset('car-red.webp')} alt="红色 VEYRA V8 中置发动机跑车"/>
          <div className={'brake-detail '+calipers[brake].cls} aria-hidden="true"><i/><i/></div>
          <canvas ref={canvas} className="canvas" aria-hidden="true"/>
          <video ref={video} className="video" muted playsInline preload="none" aria-hidden="true"/>
          {spots.map(s=><button key={s.id} className={'hotspot spot-'+s.id+(active===s.id?' active':'')} style={{left:s.x+'%',top:s.y+'%'}} aria-label={'查看 '+s.label} aria-expanded={active===s.id} onMouseEnter={()=>enter(s.id)} onMouseLeave={()=>leave(s.id)} onFocus={()=>enter(s.id)} onBlur={()=>leave(s.id)} onClick={()=>active===s.id?leave(s.id):enter(s.id)}><i/><span>{s.label}</span></button>)}
          {videoMissing&&<span className="media-note">INTERACTIVE FILM ASSET NOT INSTALLED</span>}
        </div>
      </div>
      {selected&&<aside className={'detail detail-'+selected.id} aria-live="polite">
        <div className="detail-meta"><span>{selected.number}</span><span>{selected.category}</span></div>
        <h2>{selected.title}</h2><p>{selected.intro}</p>
        <ol>{selected.items.map((item,i)=><li key={item}><span>0{i+1}</span>{item}</li>)}</ol>
      </aside>}
    </section>

    <section className="controls" id="configure" aria-label="车辆颜色配置">
      <div className="group"><span className="group-name">Body</span><div className="swatches">{body.map((c,i)=><button key={c.name} className={'swatch '+(paint===i?'selected':'')} style={{'--swatch':c.color} as React.CSSProperties} aria-label={c.name} aria-pressed={paint===i} onMouseEnter={()=>changePaint(i)} onFocus={()=>changePaint(i)} onClick={()=>changePaint(i)}><i/></button>)}</div></div>
      <span className="divider"/>
      <div className="group"><span className="group-name">Calipers</span><div className="swatches">{calipers.map((c,i)=><button key={c.name} className={'swatch '+(brake===i?'selected':'')} style={{'--swatch':c.color} as React.CSSProperties} aria-label={c.name} aria-pressed={brake===i} onMouseEnter={()=>changeBrake(i)} onFocus={()=>changeBrake(i)} onClick={()=>changeBrake(i)}><i/></button>)}</div></div>
      <div className="color-name"><strong>{body[paint].name}</strong><span>Body and calipers are separate renders. Latest choice shown.</span></div>
    </section>

    <div className="scroll"><LineIcon kind="mouse"/><span>Scroll to explore</span></div>
    <section className="features" aria-label="车辆特点">
      <article><LineIcon kind="engine"/><div><h3>Mid-engine V8</h3><p>Exhilarating performance</p></div></article>
      <article><LineIcon kind="layers"/><div><h3>Lightweight architecture</h3><p>Strength in every detail</p></div></article>
      <article><LineIcon kind="chip"/><div><h3>Intelligent design</h3><p>Performance with purpose</p></div></article>
      <article><LineIcon kind="wheel"/><div><h3>Pure driving</h3><p>A more connected you</p></div></article>
    </section>
    <footer><span>DRIVEN BY A HIGHER STANDARD</span></footer>
  </main>;
}
