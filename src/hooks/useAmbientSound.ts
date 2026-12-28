import { useCallback, useEffect, useRef, useState } from "react";
import type { Ambience } from "@/lib/sound/createAmbience";

type AudioWindow = typeof window & { webkitAudioContext?: typeof AudioContext };
type AudioNavigator = Navigator & { audioSession?: { type: string } };

// iPadOS reports a Mac user agent, so its touch screen tells it apart.
const isIOS = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

// iOS mutes Web Audio with the silent switch, but not a media element. While this silent loop plays,
// iOS treats the page as media playback and the ambience stays audible. On a real iPhone the
// audioSession type alone did not unmute it.
function silentChannel() {
  const audio = new Audio("/sound/silence.wav");
  audio.loop = true;
  audio.disableRemotePlayback = true;
  audio.setAttribute("x-webkit-airplay", "deny");
  return audio;
}

export function useAmbientSound() {
  const [on, setOn] = useState(false);
  const wanted = useRef(false);
  const context = useRef<AudioContext | null>(null);
  const ambience = useRef<Promise<Ambience> | null>(null);
  const channel = useRef<HTMLAudioElement | null>(null);

  useEffect(
    () => () => {
      wanted.current = false;
      channel.current?.pause();
      const ctx = context.current;
      if (ambience.current) {
        void ambience.current.then(
          (a) => a.dispose(),
          () => ctx?.close()
        );
      } else {
        void ctx?.close();
      }
      ambience.current = null;
      context.current = null;
    },
    []
  );

  const toggle = useCallback(() => {
    const next = !wanted.current;
    if (next && !context.current) {
      const win = window as AudioWindow;
      const AudioContextClass = win.AudioContext ?? win.webkitAudioContext;
      if (!AudioContextClass) return;
      const session = (navigator as AudioNavigator).audioSession;
      // Safari 17+: without the playback type, the iPhone silent switch mutes Web Audio.
      if (session) session.type = "playback";
      // Safari starts audio only inside a user gesture, so the context is created and resumed in the
      // click, before the engine chunk loads.
      context.current = new AudioContextClass();
      if (!channel.current && isIOS()) channel.current = silentChannel();
    }
    const ctx = context.current;
    if (!ctx) return;
    wanted.current = next;
    setOn(next);
    if (next) {
      void ctx.resume();
      void channel.current?.play().catch(() => undefined);
    }
    const media = channel.current ?? undefined;
    ambience.current ??= import("@/lib/sound/createAmbience").then(
      ({ createAmbience }) => createAmbience(ctx, { channel: media })
    );
    ambience.current.then(
      (a) => a.setPlaying(wanted.current),
      () => {
        if (context.current !== ctx) return;
        ambience.current = null;
        context.current = null;
        wanted.current = false;
        setOn(false);
        channel.current?.pause();
        void ctx.close();
      }
    );
  }, []);

  return { on, toggle };
}
