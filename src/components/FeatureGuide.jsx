import { useEffect, useRef, useState } from "react";
import { createLessonMusic } from "../utils/lessonMusic";
import { Music, VolumeX, X, ChevronLeft, ChevronRight, Play, Mic, ShieldCheck, Wallet, BatteryCharging, ChevronDown } from "lucide-react";

export function VideoStories({language,demo=false}) {
  const te = language === "te";
  const [playing,setPlaying] = useState(null);
  const music = useRef(null);
  const [sound,setSound] = useState(true);
  useEffect(()=>()=>music.current?.dispose(),[]);
  function openLesson(index) {
    music.current = createLessonMusic();
    setPlaying(index);
  }
  function closeLesson() {
    music.current?.dispose();
    music.current = null;
    setPlaying(null);
  }
  const library = [
    ["receipt",te?"రసీదు సేవ్":"Save a receipt",te?"హిస్టరీలో మూడు చుక్కలు నొక్కి ప్రివ్యూ చూసి JPG సేవ్ చేయండి.":"Open History → Tap the menu → Review details → Save the image."],
    ["privacy",te?"మొత్తాలు దాచండి":"Hide amounts",te?"నికర నిల్వ పక్కన కంటి గుర్తు నొక్కండి. మళ్లీ నొక్కితే మొత్తాలు కనిపిస్తాయి.":"Open Home → Tap the eye → Check privacy → Tap again."],
    ["calendar",te?"రోజువారీ లెక్కలు":"Find a day",te?"విశ్లేషణలో తేదీ ఎంచుకుని హిస్టరీలో ఆ రోజు లెక్కలు చూడండి.":"Open Analytics → Pick a day → See daily totals → See entries."],
    ["notes",te?"నోట్ల లెక్క":"Count notes & coins",te?"నిల్వ లేదా ఆదాయం, ఖర్చు, పెండింగ్‌పై నొక్కి పట్టుకోండి. కంప్యూటర్‌లో రెండుసార్లు క్లిక్ చేయండి.":"Open Home → Choose a total → Press and hold → See the count."],
    ["alerts",te?"అలర్ట్‌లు ఆన్ చేయండి":"Enable alerts",te?"ఇన్‌స్టాల్ చేసిన యాప్‌లో సెట్టింగ్స్, అలర్ట్స్ తెరిచి నోటిఫికేషన్‌లకు అనుమతి ఇవ్వండి.":"Open Settings → Choose Alerts → Enable push → Allow access."],
    ["devices",te?"పరికరాలు చూడండి":"Review devices",te?"సెట్టింగ్స్‌లో పరికరాలు చూసి తెలియని పరికరాన్ని బ్లాక్ చేయండి. కోడ్ పంచుకోకండి.":"Open Settings → Open security → Review devices → Unknown device?."],
    ["entry",te?"ఖర్చు నమోదు":"Add an expense",te?"ప్లస్ నొక్కి ఖర్చు ఎంచుకోండి. మొత్తం, వర్గం, చెల్లింపు విధానం సరిచూసి సేవ్ చేయండి.":"Tap + and select Expense. Enter the amount, choose a category and payment method, then tap Save."],
    ["appearance",te?"ఆటో థీమ్":"Enable Auto theme",te?"సెట్టింగ్స్‌లో ప్రొఫైల్ తెరిచి రూపంలో ఆటో ఎంచుకోండి. ఉదయం 6కి స్కై, సాయంత్రం 6కి మిడ్‌నైట్ వస్తుంది.":"Open Settings, choose Profile and set Appearance to Auto. Sky starts at 6 AM and Midnight at 6 PM."]
  ];
  const lessons = demo ? ["entry","calendar","receipt"].map(key=>library.find(([id])=>id===key)) : library;
  return <>
    {demo ? <button type="button" className="login-demo" onClick={()=>openLesson(0)} aria-haspopup="dialog"><Play size={16} fill="currentColor"/>{te?"డెమో చూడండి · 30 సెకన్లు":"Watch a 30-second demo"}</button> : <>
    <div className="guide-strip-title">{te?"చిన్న వీడియోలు":"Quick videos"} <small>{te?"10 సెకన్లు":"10 sec each"}</small></div>
    <section className="video-stories" aria-label={te?"చిన్న వీడియోలు":"Quick video guides"}>
      {lessons.map(([id,title],i)=>(
        <button type="button" key={id} aria-label={title} title={title} aria-haspopup="dialog" onClick={()=>openLesson(i)}>
          <span className="tutorial-frame">
            <img src={process.env.PUBLIC_URL+"/learn/"+id+".jpg"} alt="" loading="lazy" width="320" height="180"/>
            <Play size={11} fill="currentColor" aria-hidden="true"/>

          </span>
          <strong>{(te ? {entry:"నమోదు",privacy:"గోప్యత",receipt:"రసీదు",alerts:"అలర్ట్‌లు",notes:"నోట్లు",devices:"పరికరాలు",calendar:"తేదీ",appearance:"థీమ్"} : {entry:"Entry",privacy:"Privacy",receipt:"Receipt",alerts:"Alerts",notes:"Cash",devices:"Devices",calendar:"Calendar",appearance:"Theme"})[id]}</strong>
        </button>
      ))}
    </section></>}
    {playing!==null && <LessonViewer demo={demo} lessons={lessons} index={playing} select={setPlaying} te={te} close={closeLesson} music={music.current} sound={sound} setSound={setSound}/>}
  </>;
}

export default function FeatureGuide({language, onVoice}) {
  const te=language==="te";
  const topics = [
    [Wallet, te ? "బ్యాలెన్స్ ఎలా లెక్కిస్తారు?" : "How is my balance calculated?",
      te ? "మొత్తం ఆదాయం నుంచి ఖర్చులు తీసేస్తే మిగిలేది నికర నిల్వ. పెండింగ్ నమోదు చెల్లించినా లేదా అందుకున్నా నిర్ధారించిన తర్వాతే లెక్కలోకి వస్తుంది. నోట్లు, నాణేల లెక్క కోసం నికర నిల్వ, ఆదాయం, ఖర్చు లేదా పెండింగ్‌పై ఫోన్‌లో నొక్కి పట్టుకోండి. కంప్యూటర్‌లో రెండుసార్లు క్లిక్ చేయండి." :
      "Net balance is all income minus all expenses. Today shows only today’s entries. Pending entries count once marked paid or received. Hold Net Balance, Income, Expense or Pending on your phone, or double-click on desktop, to see the amount in notes and coins."],
    [Mic, te ? "మాట్లాడి నమోదు చేయండి" : "Add an entry by voice",
      te ? "మైక్ నొక్కి భాష ఎంచుకోండి. మాట్లాడే బటన్ నొక్కి మైక్ అనుమతి ఇచ్చి ‘భోజనానికి వంద రూపాయలు’ అని చెప్పండి. మొత్తం, రకం, వర్గం చూసి సేవ్ చేయండి. మైక్ అందుబాటులో లేకపోతే టైప్ చేయండి." :
      "Tap the microphone, choose English or Telugu, then tap “Tap to Speak” and allow microphone access. Try “Spent 100 rupees on food”. Check the amount, type and category before saving. You can also type if speech is unavailable."],
    [BatteryCharging, te ? "బ్యాటరీ, యానిమేషన్లు" : "Battery and smooth scrolling",
      te ? "ఆటోలో పరికర సామర్థ్యాన్ని బట్టి ఎఫెక్ట్స్ తగ్గుతాయి. బ్యాటరీ సమాచారం అందితే 20% లేదా తక్కువ ఉన్నప్పుడు యానిమేషన్లు ఆగుతాయి. ఛార్జర్ పెడితే తిరిగి మొదలవుతాయి. సెట్టింగ్స్‌లో ఆన్ లేదా ఆఫ్ ఎంచుకోవచ్చు. పరికరం కదలికలను తగ్గిస్తే ఆ సెట్టింగ్‌కు ప్రాధాన్యం." :
      "Auto uses lighter effects on slower devices. When battery information is available, Auto pauses animations at 20% or less and resumes on charge. Choose On or Off in Settings. Your device’s reduced motion setting takes priority."],
  ];
  return <section className="feature-guide glass-card">
    <h3>{te ? "PMMS ఎలా వాడాలి?" : "Using Subhams PMMS"}</h3>
    <div className="guide-privacy"><ShieldCheck size={23}/><p>{te ?
      "PMMS మీ బ్యాంకు ఖాతాకు లింక్ కాదు. మీరు నమోదు చేసినవే ఇక్కడ కనిపిస్తాయి. మొత్తాలను దాచడానికి కంటి గుర్తు నొక్కండి. భద్రతా సెట్టింగ్స్‌లో లాగిన్ అయిన పరికరాలు చూడండి." :
      "PMMS tracks what you enter. It doesn’t connect to your bank or move money. Tap the eye to hide amounts. Review signed-in devices in Settings under Devices & Security."}</p></div>
    {topics.map(([Icon,title,body]) => <details key={title}>
      <summary><Icon size={18}/>{title}<ChevronDown size={16}/></summary>
      <p>{body}</p>
      {Icon === Mic && <button type="button" onClick={onVoice}>{te ? "వాయిస్ నమోదు తెరవండి" : "Open voice entry"}</button>}
    </details>)}
  </section>;
}

function LessonViewer({demo,lessons,index,select,te,close,music,sound,setSound}) {
  const dialog = useRef(null);
  const [running,setRunning] = useState(false);
  useEffect(()=>{
    function sync() {
      if (running && sound && !document.hidden) music?.play();
      else music?.pause();
    }
    sync();
    document.addEventListener("visibilitychange",sync);
    return ()=>document.removeEventListener("visibilitychange",sync);
  },[music,running,sound]);
  const start = useRef(null);
  const [id,title,steps] = lessons[index];
  const [progress,setProgress] = useState(0);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    const node = dialog.current;
    if (node.showModal) node.showModal();
    else node.open=true;
    const old = document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{node.close?.(); document.body.style.overflow=old;};
  },[]);
  function go(next) {
    if(next<0 || next>=lessons.length || next===index) return;
    setRunning(false);
    setProgress(0);
    setFailed(false);
    select(next);
  }
  return <dialog className="lesson-viewer" ref={dialog} aria-labelledby="lesson-title" onCancel={close}
    onKeyDown={e=>{
      if(e.target.tagName==="VIDEO") return;
      if(e.key==="ArrowLeft") go(index-1);
      if(e.key==="ArrowRight") go(index+1);
    }}>
    <div className="story-progress" aria-hidden="true">
      {lessons.map(([key],i)=><i key={key}><span style={{transform:"scaleX("+(i<index?1:i===index?progress:0)+")"}}/></i>)}
    </div>
    <header><div><small>PMMS · {index+1} / {lessons.length}</small>
      <h2 id="lesson-title" aria-live="polite">{title}</h2></div>
      {music && <button type="button" aria-label={te?"సంగీతం":"Music"} aria-pressed={sound}
        onClick={()=>setSound(!sound)}>{sound?<Music size={18}/>:<VolumeX size={18}/>}</button>}
      <button type="button" aria-label={te?"మూసివేయి":"Close video"} onClick={close}><X/></button>
    </header>
    <div className="story-body" onTouchStart={e=>{
      const point=e.touches[0];
      start.current=e.touches.length===1 ? [point.clientX,point.clientY] : null;
    }} onTouchEnd={e=>{
      if(!start.current) return;
      const [x,y]=start.current;
      start.current=null;
      const point=e.changedTouches[0];
      if(Math.abs(point.clientX-x)>60 && Math.abs(point.clientY-y)<35) go(index+(point.clientX<x?1:-1));
    }}>
      {!failed ? <video key={id} aria-label={title} controls muted playsInline autoPlay
        src={process.env.PUBLIC_URL+"/learn/"+id+".webm"}
        onTouchStart={e=>{if(e.touches[0].clientY>e.currentTarget.getBoundingClientRect().bottom-52)e.stopPropagation();}}
        onPlaying={()=>setRunning(true)} onPause={()=>setRunning(false)} onWaiting={()=>setRunning(false)}
        onError={()=>{setRunning(false);setFailed(true);}}
        onTimeUpdate={e=>{
          const v=e.currentTarget;
          if(Number.isFinite(v.duration)&&v.duration>0)setProgress(Math.min(1,v.currentTime/v.duration));
        }}
        onEnded={()=>{setRunning(false);setProgress(1);go(index+1);}}/> :
        <p role="status">{te?"వీడియో తెరవలేదు. కింది దశలు చదవండి.":"Video unavailable. Follow the steps below."}</p>}
      {demo && <small className="sample-guide">{te?"ఉదాహరణ · రవి ఖాతా · మీ వివరాలు అవసరం లేదు":"Sample walkthrough · No account required"}</small>}
      <p><span className="tap-guide" aria-hidden="true">👉</span> {steps}</p>
    </div>
    <footer>
      {demo ? <button type="button" onClick={close}>{te?"దాటవేయి":"Skip"}</button> : <button type="button" disabled={!index} onClick={()=>go(index-1)}><ChevronLeft size={18}/>{te?"మునుపటి":"Previous"}</button>}
      <button type="button" onClick={()=>index+1===lessons.length?close():go(index+1)}>
        {index+1===lessons.length?(te?"ముగించు":"Done"):(te?"తదుపరి":"Next")}<ChevronRight size={18}/>
      </button>
    </footer>
  </dialog>;
}
