// Quiet overlapping arpeggios. Wrap each release into the start for a seamless loop.
export function createLessonMusic() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return null;
  let context;
  try {
    context = new Audio();
    const rate = 16000;
    const buffer = context.createBuffer(1, 16 * rate, rate);
    const samples = buffer.getChannelData(0);
    const melody = [48,55,64,67,45,52,60,64,41,48,57,60,43,50,62,57];
    melody.forEach((note, beat) => {
      const omega = 2 * Math.PI * 440 * 2 ** ((note-69)/12);
      for (let i=0; i<4*rate; i++) {
        const t = i/rate;
        const gain = .052 * Math.min(t/.18,1) * (1-t/4) ** 3;
        samples[(beat*rate+i)%samples.length] += gain * (Math.sin(omega*t)+.12*Math.sin(2*omega*t));
      }
    });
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
