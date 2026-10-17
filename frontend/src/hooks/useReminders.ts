import { useCallback, useEffect, useRef, useState } from "react";

type Moment = { id: string; time: string; event: string };
const read = (key: string) => {
  try {
    return localStorage.getItem(key) === "on";
  } catch {
    return false;
  }
};
const store = (key: string, value: boolean) => {
  try {
    localStorage.setItem(key, value ? "on" : "off");
  } catch {}
};

/** Mounted above all routes: navigation never tears down reminders or the audio context. */
export function useReminders(
  events: Moment[],
  notify: (message: string) => void,
) {
  const supported = typeof window !== "undefined" && "Notification" in window;
  const [enabled, setEnabled] = useState(
    () =>
      supported &&
      Notification.permission === "granted" &&
      read("alheri-reminders"),
  );
  const [sound, setSound] = useState(() => read("alheri-sound"));
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported"
  >(() => (supported ? Notification.permission : "unsupported"));
  const [audioReady, setAudioReady] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const fired = useRef<Set<string>>(
    (() => {
      try {
        const value = JSON.parse(
          sessionStorage.getItem("alheri-notified") || "[]",
        );
        return new Set(Array.isArray(value) ? value : []);
      } catch {
        return new Set<string>();
      }
    })(),
  );
  const unlock = useCallback(async () => {
    try {
      if (!audio.current) audio.current = new AudioContext();
      await audio.current.resume();
      const ready = audio.current.state === "running";
      setAudioReady(ready);
      return ready;
    } catch {
      setAudioReady(false);
      return false;
    }
  }, []);
  const ping = useCallback(() => {
    const ctx = audio.current;
    if (!ctx || ctx.state !== "running") return false;
    [659.25, 880].forEach((frequency, i) => {
      const oscillator = ctx.createOscillator(),
        gain = ctx.createGain(),
        at = ctx.currentTime + i * 0.16;
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.1, at + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.55);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.6);
    });
    return true;
  }, []);
  useEffect(() => {
    store("alheri-reminders", enabled);
  }, [enabled]);
  useEffect(() => {
    store("alheri-sound", sound);
  }, [sound]);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    const sync = () => {
      if (supported) {
        setPermission(Notification.permission);
        if (Notification.permission !== "granted") setEnabled(false);
      }
    };
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [supported]);
  useEffect(() => {
    if (!enabled || !supported) return;
    const check = () => {
      if (Notification.permission !== "granted") {
        setEnabled(false);
        setPermission(Notification.permission);
        return;
      }
      events.forEach((ev) => {
        const time = new Date(ev.time).getTime(),
          diff = time - Date.now(),
          key = `${ev.id}:${ev.time}`;
        if (diff > 0 && diff <= 5 * 60000 && !fired.current.has(key)) {
          try {
            const clock = new Date(ev.time).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Africa/Lagos",
            });
            new Notification("Coming up at Alheri", {
              body: `${ev.event} begins at ${clock} WAT.`,
              tag: key,
              silent: sound && audio.current?.state === "running",
            });
            fired.current.add(key);
            try {
              sessionStorage.setItem(
                "alheri-notified",
                JSON.stringify([...fired.current].slice(-250)),
              );
            } catch {}
            if (sound) ping();
            notify(`Coming up: ${ev.event} at ${clock} WAT.`);
          } catch {
            setEnabled(false);
            notify(
              "This browser cannot display notifications here. Add the service to your calendar instead.",
            );
          }
        }
      });
    };
    check();
    const id = window.setInterval(check, 10000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
    };
  }, [enabled, supported, events, sound, ping, notify]);
  async function toggle() {
    if (enabled) {
      setEnabled(false);
      notify("Service reminders turned off.");
      return;
    }
    if (!supported) {
      notify(
        "Notifications are not supported in this browser. Use Add to calendar instead.",
      );
      return;
    }
    try {
      if (sound) await unlock();
      const p = await Notification.requestPermission();
      setPermission(p);
      if (p === "granted") {
        setEnabled(true);
        notify(
          "Reminders are on across every page. Keep the app open for a nudge before each moment.",
        );
      } else
        notify(
          p === "denied"
            ? "Notifications are blocked. Allow them in your browser settings, then try again."
            : "Notification permission was not granted. You can try again or use your calendar.",
        );
    } catch {
      notify(
        "Your browser could not enable notifications here. Use Add to calendar instead.",
      );
    }
  }
  async function toggleSound() {
    if (sound) {
      setSound(false);
      return;
    }
    const ready = await unlock();
    if (ready) {
      setSound(true);
      ping();
    } else
      notify(
        "Sound is unavailable in this browser. System notifications can still work.",
      );
  }
  async function test() {
    const ready = await unlock();
    const played = ready && ping();
    let sent = false;
    if (enabled && supported && Notification.permission === "granted") {
      try {
        new Notification("Your Alheri reminders are ready", {
          body: "This is a test. Your next service reminder will arrive five minutes before the moment.",
          tag: "alheri-test",
          silent: played,
        });
        sent = true;
      } catch {}
    }
    notify(
      played
        ? sent
          ? "Test ping played and a test notification was sent."
          : "Test ping played. Enable service reminders to receive scheduled notifications."
        : sent
          ? "Test notification sent. Audio is unavailable here."
          : "Could not play a ping. Check your browser’s sound settings.",
    );
  }
  return {
    enabled,
    toggle,
    sound,
    toggleSound,
    test,
    permission,
    audioReady,
    unlock,
  };
}
