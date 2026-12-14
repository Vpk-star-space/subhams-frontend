// Upbeat instrumental loop. Wrap each release into the start for a seamless loop.
export function createLessonMusic() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  let context;
  try {
    context = new Audio();
    const rate = 16000;
    const buffer = context.createBuffer(1, 16 * rate, rate);
    const samples = buffer.getChannelData(0);
    // 120 bpm, syncopated plucks over a soft kick and bass.
    const chords = [[48,64,67,72],[43,62,67,71],[45,60,64,69],[41,60,65,69]];
    function note(beat,midi,duration,level,kick=false) {
      const omega = 2 * Math.PI * 440 * 2 ** ((midi-69)/12);
      for(let i=0;i<duration*rate;i++){
        const t=i/rate;
        const phase=omega*t+(kick?9*(1-Math.exp(-40*t)):0);
        const envelope=Math.min(t/.009,1)*(1-t/duration)**2;
        samples[(beat*rate/2+i)%samples.length]+=level*envelope*(Math.sin(phase)+.16*Math.sin(2*phase));
      }
    }
    for(let bar=0;bar<8;bar++){
      const chord=chords[bar%4];
      const at=bar*4;
      for(const offset of [0,1,2,3]) note(at+offset,34,.21,.045,true);
      for(const offset of [0,1.5,2.5]) note(at+offset,chord[0],.46,.034);
      [0,.75,1.5,2,2.5,3.5].forEach((offset,i)=>{
        const step=(bar>=4?[3,2,1,2,3,2]:[1,2,3,2,1,2])[i];
        note(at+offset,chord[step],.58,.038);
      });
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(context.destination);
    source.start();
    const run = method => context[method]().catch(()=>{});
    run("suspend");
    return {
      play: () => run("resume"),
      pause: () => run("suspend"),
      dispose: () => run("close")
    };
  } catch {
    context?.close?.();
    return null;
  }
}
