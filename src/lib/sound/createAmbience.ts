// "Chuva neon": a pad that changes chord every 8 s, filtered rain noise and sparse pentatonic bells.
// Every sound is synthesized here, so the site ships no audio file and no licence.

export interface Ambience {
  setPlaying(on: boolean): void;
  dispose(): void;
}

export const FADE_SECONDS = 1;
export const CHORD_SECONDS = 8;
// VOICE_LEVEL and OUTPUT_LEVEL give the loudness of the approved prototype at its 80 % volume, as
// measured in offline renders of both.
export const VOICE_LEVEL = 1.35;
const OUTPUT_LEVEL = 0.64;
const LOOKAHEAD = 0.25;
const TICK_MS = 50;

const CHORDS = [
  [45, 52, 55, 59, 60],
  [41, 48, 52, 55, 57],
  [48, 52, 55, 59, 64],
  [40, 47, 50, 55, 59],
];
const ROOTS = [33, 29, 36, 28];
const BELLS = [69, 72, 74, 76, 79, 81];

const mtof = (note: number) => 440 * 2 ** ((note - 69) / 12);

interface Voice {
  out: GainNode;
  wet: GainNode;
  pad: BiquadFilterNode;
  bells: GainNode;
  sub: OscillatorNode;
  sources: AudioScheduledSourceNode[];
  timer: ReturnType<typeof setInterval>;
  chord: number;
  nextChord: number;
  nextBell: number;
}

type MediaChannel = Pick<HTMLMediaElement, "play" | "pause">;

interface AmbienceOptions {
  channel?: MediaChannel;
  random?: () => number;
}

export function createAmbience(
  ctx: AudioContext,
  { channel, random = Math.random }: AmbienceOptions = {}
): Ambience {
  const gain = (value: number, destination?: AudioNode) => {
    const node = ctx.createGain();
    node.gain.value = value;
    if (destination) node.connect(destination);
    return node;
  };
  const depth = (value: number, param: AudioParam) => {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(param);
    return node;
  };
  const oscillator = (type: OscillatorType, frequency: number, at: number) => {
    const node = ctx.createOscillator();
    node.type = type;
    node.frequency.value = frequency;
    node.start(at);
    return node;
  };
  const filter = (type: BiquadFilterType, frequency: number, q?: number) => {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    if (q !== undefined) node.Q.value = q;
    return node;
  };
  const panner = (pan: number, destination: AudioNode) => {
    const node = ctx.createStereoPanner();
    node.pan.value = pan;
    node.connect(destination);
    return node;
  };

  const noise = ctx.createBuffer(
    1,
    Math.floor(ctx.sampleRate * 4),
    ctx.sampleRate
  );
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;

  const impulse = ctx.createBuffer(
    2,
    Math.floor(ctx.sampleRate * 3.5),
    ctx.sampleRate
  );
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      data[i] = (random() * 2 - 1) * (1 - i / data.length) ** 2.4;
    }
  }

  const output = gain(OUTPUT_LEVEL, ctx.destination);
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 10;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.01;
  compressor.release.value = 0.3;
  compressor.connect(output);
  const master = gain(0.9, compressor);
  const reverb = ctx.createConvolver();
  reverb.buffer = impulse;
  reverb.connect(gain(0.7, master));

  // resume() and play() reject outside a user gesture in some browsers, as on a tab that comes back.
  // The next click on Sound starts both again.
  const wake = () => {
    void ctx.resume().catch(() => undefined);
    void channel?.play().catch(() => undefined);
  };
  // An idle running context keeps the audio hardware awake, which costs battery on phones.
  const idle = () => {
    void ctx.suspend();
    channel?.pause();
  };

  let voice: Voice | null = null;
  const teardowns = new Set<ReturnType<typeof setTimeout>>();

  function padChord(destination: AudioNode, notes: number[], at: number) {
    for (const note of notes) {
      for (const cents of [-8, 8]) {
        const saw = ctx.createOscillator();
        saw.type = "sawtooth";
        saw.frequency.value = mtof(note);
        saw.detune.value = cents + random() * 4 - 2;
        const envelope = ctx.createGain();
        envelope.gain.setValueAtTime(0, at);
        envelope.gain.linearRampToValueAtTime(0.035, at + 2.5);
        envelope.gain.setValueAtTime(0.035, at + CHORD_SECONDS);
        envelope.gain.linearRampToValueAtTime(0, at + CHORD_SECONDS + 3);
        saw.connect(envelope);
        envelope.connect(panner(cents < 0 ? -0.5 : 0.5, destination));
        saw.start(at);
        saw.stop(at + CHORD_SECONDS + 3.05);
      }
    }
  }

  function bell(destination: AudioNode, note: number, at: number) {
    const pan = panner(random() * 1.2 - 0.6, destination);
    for (const [ratio, level] of [
      [1, 0.07],
      [2, 0.025],
      [3.01, 0.01],
    ]) {
      const sine = ctx.createOscillator();
      sine.frequency.value = mtof(note) * ratio;
      const envelope = ctx.createGain();
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(level, at + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.0001, at + 2.8 / ratio);
      sine.connect(envelope);
      envelope.connect(pan);
      sine.start(at);
      sine.stop(at + 3);
    }
  }

  function schedule(v: Voice, until: number) {
    while (v.nextChord < until) {
      const index = v.chord % CHORDS.length;
      padChord(v.pad, CHORDS[index], v.nextChord);
      v.sub.frequency.setTargetAtTime(mtof(ROOTS[index]), v.nextChord, 0.8);
      v.chord += 1;
      v.nextChord += CHORD_SECONDS;
    }
    while (v.nextBell < until) {
      bell(v.bells, BELLS[Math.floor(random() * BELLS.length)], v.nextBell);
      v.nextBell += 2.5 + random() * 3;
    }
  }

  function start() {
    const at = ctx.currentTime + 0.05;
    const out = gain(0, master);
    const wet = gain(0, reverb);
    for (const fade of [out, wet]) {
      fade.gain.setValueAtTime(0, at);
      fade.gain.linearRampToValueAtTime(VOICE_LEVEL, at + FADE_SECONDS);
    }

    const pad = filter("lowpass", 900, 0.8);
    const sweep = oscillator("sine", 0.06, at);
    sweep.connect(depth(450, pad.frequency));
    pad.connect(out);
    pad.connect(gain(0.5, wet));

    const sub = oscillator("sine", mtof(ROOTS[0]), at);
    sub.connect(gain(0.1, out));

    const rain = gain(0.05, out);
    rain.connect(gain(0.3, wet));
    const breathe = oscillator("sine", 0.11, at);
    breathe.connect(depth(0.02, rain.gain));
    const highpass = filter("highpass", 1200);
    const lowpass = filter("lowpass", 6500);
    highpass.connect(lowpass);
    lowpass.connect(rain);
    const drops = [-0.8, 0.8].map((pan) => {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.connect(panner(pan, highpass));
      source.start(at, random() * 3);
      return source;
    });

    const echo = ctx.createDelay(2);
    echo.delayTime.value = 0.42;
    const echoTone = filter("lowpass", 3000);
    echo.connect(echoTone);
    echoTone.connect(gain(0.38, echo));
    echoTone.connect(out);
    echoTone.connect(wet);
    const bells = gain(1, out);
    bells.connect(echo);
    bells.connect(wet);

    const v: Voice = {
      out,
      wet,
      pad,
      bells,
      sub,
      sources: [sweep, sub, breathe, ...drops],
      timer: setInterval(
        () => schedule(v, ctx.currentTime + LOOKAHEAD),
        TICK_MS
      ),
      chord: 0,
      nextChord: at,
      nextBell: at + 3,
    };
    schedule(v, ctx.currentTime + LOOKAHEAD);
    voice = v;
  }

  function silence(v: Voice) {
    for (const source of v.sources) source.stop();
    v.out.disconnect();
    v.wet.disconnect();
  }

  function stop() {
    const v = voice;
    if (!v) return;
    voice = null;
    clearInterval(v.timer);
    const now = ctx.currentTime;
    for (const fade of [v.out, v.wet]) {
      fade.gain.cancelScheduledValues(now);
      fade.gain.setValueAtTime(fade.gain.value, now);
      fade.gain.linearRampToValueAtTime(0, now + FADE_SECONDS);
    }
    const teardown = setTimeout(() => {
      teardowns.delete(teardown);
      silence(v);
      if (!voice) idle();
    }, (FADE_SECONDS + 0.2) * 1000);
    teardowns.add(teardown);
  }

  const onVisibility = () => {
    if (!voice) return;
    if (document.hidden) idle();
    else wake();
  };
  document.addEventListener("visibilitychange", onVisibility);

  return {
    setPlaying(on) {
      if (on && !voice) {
        wake();
        start();
      } else if (!on && voice) {
        stop();
      } else if (!on && teardowns.size === 0) {
        idle();
      }
    },
    dispose() {
      document.removeEventListener("visibilitychange", onVisibility);
      if (voice) {
        clearInterval(voice.timer);
        silence(voice);
        voice = null;
      }
      teardowns.forEach(clearTimeout);
      channel?.pause();
      void ctx.close();
    },
  };
}
