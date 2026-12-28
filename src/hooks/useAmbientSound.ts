import { useCallback, useEffect, useRef, useState } from "react";
import type { Ambience } from "@/lib/sound/createAmbience";

type AudioWindow = typeof window & { webkitAudioContext?: typeof AudioContext };
type AudioNavigator = Navigator & { audioSession?: { type: string } };

export function useAmbientSound() {
  const [on, setOn] = useState(false);
  const wanted = useRef(false);
  const context = useRef<AudioContext | null>(null);
  const ambience = useRef<Promise<Ambience> | null>(null);

  useEffect(
    () => () => {
      wanted.current = false;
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
    }
    const ctx = context.current;
    if (!ctx) return;
    wanted.current = next;
    setOn(next);
    if (next) void ctx.resume();
    ambience.current ??= import("@/lib/sound/createAmbience").then(
      ({ createAmbience }) => createAmbience(ctx)
    );
    ambience.current.then(
      (a) => a.setPlaying(wanted.current),
      () => {
        if (context.current !== ctx) return;
        ambience.current = null;
        context.current = null;
        wanted.current = false;
        setOn(false);
        void ctx.close();
      }
    );
  }, []);

  return { on, toggle };
}
