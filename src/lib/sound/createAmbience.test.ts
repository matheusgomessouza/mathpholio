/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  CHORD_SECONDS,
  FADE_SECONDS,
  VOICE_LEVEL,
  createAmbience,
} from "./createAmbience";

type Event = [string, ...number[]];

class FakeParam {
  events: Event[] = [];
  constructor(public value = 0) {}
  setValueAtTime(v: number, t: number) {
    this.events.push(["set", v, t]);
  }
  linearRampToValueAtTime(v: number, t: number) {
    this.events.push(["linear", v, t]);
  }
  exponentialRampToValueAtTime(v: number, t: number) {
    this.events.push(["exp", v, t]);
  }
  setTargetAtTime(v: number, t: number, c: number) {
    this.events.push(["target", v, t, c]);
  }
  cancelScheduledValues(t: number) {
    this.events.push(["cancel", t]);
  }
}

class FakeNode {
  disconnected = false;
  gain = new FakeParam(1);
  frequency = new FakeParam(440);
  detune = new FakeParam(0);
  Q = new FakeParam(1);
  pan = new FakeParam(0);
  delayTime = new FakeParam(0);
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
  type = "";
  buffer: unknown = null;
  loop = false;
  started: number | null = null;
  stops = 0;
  constructor(public kind: string) {}
  connect<T>(destination: T) {
    return destination;
  }
  disconnect() {
    this.disconnected = true;
  }
  start(at = 0) {
    this.started = at;
  }
  stop() {
    this.stops += 1;
  }
}

class FakeContext {
  currentTime = 0;
  sampleRate = 100;
  destination = new FakeNode("destination");
  nodes: FakeNode[] = [];
  resume = vi.fn(async () => {});
  suspend = vi.fn(async () => {});
  close = vi.fn(async () => {});
  private node(kind: string, type = "") {
    const node = new FakeNode(kind);
    node.type = type;
    this.nodes.push(node);
    return node;
  }
  createGain = () => this.node("gain");
  createOscillator = () => this.node("source", "sine");
  createBufferSource = () => this.node("source");
  createBiquadFilter = () => this.node("filter");
  createStereoPanner = () => this.node("panner");
  createDelay = () => this.node("delay");
  createConvolver = () => this.node("convolver");
  createDynamicsCompressor = () => this.node("compressor");
  createBuffer(channels: number, length: number) {
    const data = Array.from(
      { length: channels },
      () => new Float32Array(length)
    );
    return { getChannelData: (channel: number) => data[channel] };
  }
}

const mtof = (note: number) => 440 * 2 ** ((note - 69) / 12);
const saws = (ctx: FakeContext) =>
  ctx.nodes.filter((node) => node.type === "sawtooth");
const fades = (ctx: FakeContext) =>
  ctx.nodes.filter((node) =>
    node.gain.events.some(
      ([kind, value]) => kind === "linear" && value === VOICE_LEVEL
    )
  );
const sources = (ctx: FakeContext) =>
  ctx.nodes.filter((node) => node.kind === "source");

let hidden = false;

function setup() {
  const ctx = new FakeContext();
  const channel = { play: vi.fn(async () => {}), pause: vi.fn() };
  const ambience = createAmbience(ctx as unknown as AudioContext, {
    channel,
    random: () => 0.5,
  });
  return { ctx, channel, ambience };
}

function setHidden(value: boolean) {
  hidden = value;
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("createAmbience", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    hidden = false;
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: () => hidden,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fades in over 1 s and plays the first chord at once", () => {
    const { ctx, ambience } = setup();
    ambience.setPlaying(true);
    expect(ctx.resume).toHaveBeenCalled();
    expect(fades(ctx)).toHaveLength(2);
    for (const fade of fades(ctx)) {
      expect(fade.gain.events).toEqual([
        ["set", 0, 0.05],
        ["linear", VOICE_LEVEL, 0.05 + FADE_SECONDS],
      ]);
    }
    expect(saws(ctx).map((saw) => saw.frequency.value)).toEqual(
      [45, 52, 55, 59, 60].flatMap((note) => [mtof(note), mtof(note)])
    );
  });

  it("changes the chord every 8 s while it plays", () => {
    const { ctx, ambience } = setup();
    ambience.setPlaying(true);
    ctx.currentTime = CHORD_SECONDS - 0.1;
    vi.advanceTimersByTime(50);
    const second = saws(ctx).slice(10);
    expect(second.map((saw) => saw.frequency.value)).toEqual(
      [41, 48, 52, 55, 57].flatMap((note) => [mtof(note), mtof(note)])
    );
    expect(second.every((saw) => saw.started === 0.05 + CHORD_SECONDS)).toBe(
      true
    );
  });

  it("starts one voice when asked twice", () => {
    const { ctx, ambience } = setup();
    ambience.setPlaying(true);
    ambience.setPlaying(true);
    expect(fades(ctx)).toHaveLength(2);
    expect(saws(ctx)).toHaveLength(10);
  });

  it("fades out over 1 s, then stops every source and suspends the context", () => {
    const { ctx, channel, ambience } = setup();
    ambience.setPlaying(true);
    ctx.currentTime = 2;
    ambience.setPlaying(false);
    for (const fade of fades(ctx)) {
      expect(fade.gain.events.slice(-3)).toEqual([
        ["cancel", 2],
        ["set", fade.gain.value, 2],
        ["linear", 0, 2 + FADE_SECONDS],
      ]);
    }
    ctx.currentTime = 30;
    vi.advanceTimersByTime(1100);
    expect(saws(ctx)).toHaveLength(10);
    expect(ctx.suspend).not.toHaveBeenCalled();
    expect(channel.pause).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(sources(ctx).every((source) => source.stops > 0)).toBe(true);
    expect(fades(ctx).every((fade) => fade.disconnected)).toBe(true);
    expect(ctx.suspend).toHaveBeenCalledTimes(1);
    expect(channel.pause).toHaveBeenCalledTimes(1);
  });

  it("plays the media channel while the sound plays", () => {
    const { channel, ambience } = setup();
    ambience.setPlaying(true);
    expect(channel.play).toHaveBeenCalledTimes(1);
    expect(channel.pause).not.toHaveBeenCalled();
  });

  it("suspends the context and pauses the channel when turned off before any sound", () => {
    const { ctx, channel, ambience } = setup();
    ambience.setPlaying(false);
    expect(ctx.suspend).toHaveBeenCalledTimes(1);
    expect(channel.pause).toHaveBeenCalledTimes(1);
  });

  it("ignores a play() that the browser rejects", async () => {
    let plays = 0;
    // A plain function: vi.fn() handles the promise it returns, which would hide the rejection.
    const channel = {
      play: () => {
        plays += 1;
        return Promise.reject(new Error("NotAllowedError"));
      },
      pause: () => undefined,
    };
    const ambience = createAmbience(
      new FakeContext() as unknown as AudioContext,
      {
        channel,
        random: () => 0.5,
      }
    );
    ambience.setPlaying(true);
    setHidden(true);
    setHidden(false);
    await vi.advanceTimersByTimeAsync(10);
    expect(plays).toBe(2);
  });

  it("keeps the context running when the sound comes back during the fade-out", () => {
    const { ctx, channel, ambience } = setup();
    ambience.setPlaying(true);
    ambience.setPlaying(false);
    ambience.setPlaying(false);
    ambience.setPlaying(true);
    vi.advanceTimersByTime(1200);
    expect(fades(ctx)).toHaveLength(4);
    expect(ctx.suspend).not.toHaveBeenCalled();
    expect(channel.pause).not.toHaveBeenCalled();
  });

  it("pauses while the tab is hidden and resumes when it returns", () => {
    const { ctx, channel, ambience } = setup();
    ambience.setPlaying(true);
    setHidden(true);
    expect(ctx.suspend).toHaveBeenCalledTimes(1);
    expect(channel.pause).toHaveBeenCalledTimes(1);
    setHidden(false);
    expect(ctx.resume).toHaveBeenCalledTimes(2);
    expect(channel.play).toHaveBeenCalledTimes(2);
    ambience.setPlaying(false);
    vi.advanceTimersByTime(1200);
    setHidden(true);
    setHidden(false);
    expect(ctx.resume).toHaveBeenCalledTimes(2);
    expect(channel.play).toHaveBeenCalledTimes(2);
  });

  it("stops at once on dispose, closes the context and stops listening", () => {
    const { ctx, channel, ambience } = setup();
    ambience.setPlaying(true);
    ambience.dispose();
    expect(sources(ctx).every((source) => source.stops > 0)).toBe(true);
    expect(channel.pause).toHaveBeenCalledTimes(1);
    expect(ctx.close).toHaveBeenCalledTimes(1);
    setHidden(true);
    expect(ctx.suspend).not.toHaveBeenCalled();
  });
});
