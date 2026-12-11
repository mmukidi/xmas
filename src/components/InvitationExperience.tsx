"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, MapPin, Volume2, VolumeX } from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { downloadIcsFile } from "@/lib/calendar";
import { logInviteVisit } from "@/lib/client-rsvp";
import { useStoryScroll } from "@/lib/useStoryScroll";
import { AmbientMusic, type AmbientMusicHandle } from "./AmbientMusic";
import { Countdown } from "./Countdown";
import { Fireworks } from "./Fireworks";
import { RsvpForm } from "./RsvpForm";

const SCENES = [
  { id: "cover", name: "Welcome", bg: "bethlehem-home.webp" },
  { id: "hello", name: "Invitation", bg: "wine-drinks.webp" },
  { id: "where", name: "When and where", bg: "emerald-table.webp" },
  { id: "plan", name: "The plan", bg: "feast-dinner.webp" },
  { id: "extras", name: "Dress code", bg: "bethlehem-home.webp" },
] as const;

export function InvitationExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const musicRef = useRef<AmbientMusicHandle | null>(null);
  const celebrateTimer = useRef<number | null>(null);

  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const onStart = useCallback(() => musicRef.current?.startIfNotMuted(), []);
  useStoryScroll(rootRef, onStart);

  const celebrate = useCallback(() => {
    setCelebrating(true);
    if (celebrateTimer.current) window.clearTimeout(celebrateTimer.current);
    celebrateTimer.current = window.setTimeout(() => setCelebrating(false), 7000);
  }, []);

  const toggleMusic = useCallback(() => {
    setAutoplayBlocked(false);
    musicRef.current?.toggle();
  }, []);

  const goToRsvp = useCallback(() => {
    document.getElementById("rsvp")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const goToScene = useCallback((i: number) => {
    const story = rootRef.current?.querySelector<HTMLElement>("[data-story]");
    if (!story) return;
    const top = story.getBoundingClientRect().top + window.scrollY;
    const span = story.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (i / (SCENES.length - 1)) * span + 1, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const toParam = params.get("to") || params.get("guest");
    let formatted: string | undefined;
    if (toParam) {
      const cleaned = formatGuestSlugToName(toParam);
      if (cleaned) {
        formatted = cleaned;
        setGuestName(cleaned);
        document.title = `For ${cleaned} — ${EVENT_CONFIG.title}`;
      }
    }
    logInviteVisit(formatted);
    return () => {
      if (celebrateTimer.current) window.clearTimeout(celebrateTimer.current);
    };
  }, []);

  const img = (name: string) => assetPath(`/images/${name}`);

  return (
    <div ref={rootRef} className="relative">
      <AmbientMusic
        ref={musicRef}
        onPlayingChange={setMusicEnabled}
        onAutoplayBlockedChange={setAutoplayBlocked}
      />
      {celebrating && <Fireworks className="fw-fixed" intensity={2.6} />}

      <header className="hdr">
        <span className="hdr-brand">✦ Manu &amp; Minu</span>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-music-toggle="true"
            onClick={toggleMusic}
            aria-label={musicEnabled ? "Mute music" : "Play music"}
            className="icon-btn"
          >
            {musicEnabled ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
          </button>
          <button type="button" onClick={goToRsvp} className="btn btn-gold btn-sm">
            RSVP
          </button>
        </div>
        {autoplayBlocked && !musicEnabled && (
          <button
            type="button"
            data-music-toggle="true"
            onClick={toggleMusic}
            className="btn btn-gold btn-sm absolute top-full right-3 mt-1"
          >
            🔊 Tap for music
          </button>
        )}
      </header>

      <main>
        <section
          data-story
          className="story"
          style={{ height: `${(SCENES.length - 1) * 85 + 100}svh` }}
          aria-label="Christmas invitation"
        >
          <div className="stage">
            {SCENES.map((s, i) => (
              <div key={s.id} data-bg className="bg" aria-hidden="true">
                <img src={img(s.bg)} alt="" decoding="async" fetchPriority={i === 0 ? "high" : "low"} />
              </div>
            ))}
            <div className="shade" aria-hidden="true" />
            <Fireworks intensity={1} />

            {/* 1 — Cover */}
            <div data-scene className="scene">
              <div className="cover">
                <p className="t-label">You&apos;re invited to</p>
                <h1 className="t-h1">Christmas at</h1>
                <p className="t-script t-script-xl">Manu &amp; Minu&apos;s</p>
                <p className="t-body t-strong">Friday, Dec 25 · 3–11 PM · Apex, NC</p>
              </div>
            </div>

            {/* 2 — Invitation */}
            <div data-scene className="scene">
              <div className="glass center">
                <img
                  className="avatar"
                  src={img("manu-minu.webp")}
                  alt="Manu and Minu smiling beside a decorated Christmas tree"
                  decoding="async"
                />
                <p className="t-script t-script-md">
                  {guestName ? `Dear ${guestName}` : "Dear Friends & Family"}
                </p>
                <h2 className="t-h2">Come celebrate Christmas with us</h2>
                <p className="t-body">
                  Games for the kids, a feast for everyone, and music and dancing until late.
                </p>
              </div>
            </div>

            {/* 3 — When & where */}
            <div data-scene className="scene">
              <div className="glass center">
                <p className="t-label">When &amp; where</p>
                <h2 className="t-h2">Friday, Dec 25</h2>
                <p className="t-body t-strong t-gold">3:00 – 11:00 PM</p>
                <p className="t-body">
                  {EVENT_CONFIG.venue.addressLine1}
                  <br />
                  {EVENT_CONFIG.venue.addressLine2}
                </p>
                <Countdown />
                <div className="btn-row two">
                  <a className="btn btn-gold" href={EVENT_CONFIG.venue.googleMapsUrl} target="_blank" rel="noreferrer">
                    <MapPin className="h-5 w-5" /> Directions
                  </a>
                  <button type="button" className="btn btn-glass" onClick={downloadIcsFile}>
                    <BellRing className="h-5 w-5" /> Add reminder
                  </button>
                </div>
              </div>
            </div>

            {/* 4 — The plan */}
            <div data-scene className="scene">
              <div className="glass">
                <p className="t-label center">The plan</p>
                <h2 className="t-h2 center">Four hours of festive fun</h2>
                <ol className="plan">
                  {EVENT_CONFIG.schedule.map((item) => {
                    const [t, ap] = item.time.split(" ");
                    return (
                      <li key={item.time}>
                        <span className="time">
                          {t}
                          <small>{ap}</small>
                        </span>
                        <span className="what">{item.short}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>

            {/* 5 — Dress code & details */}
            <div data-scene className="scene">
              <div className="glass center">
                <p className="t-label">Dress code</p>
                <h2 className="t-h2">Red or green</h2>
                <div className="swatches" aria-hidden="true">
                  <span className="swatch" style={{ background: "#c4122f" }} />
                  <span className="swatch" style={{ background: "#14804d" }} />
                  <span className="swatch" style={{ background: "#ffd978" }} />
                </div>
                <p className="t-body">
                  Veg &amp; non-veg dinner, wine and desserts — all on us. Kids of every age welcome.
                </p>
                <button type="button" onClick={goToRsvp} className="btn btn-gold">
                  RSVP by Dec 20
                </button>
              </div>
            </div>

            <div className="cue" aria-hidden="true">
              <span>Scroll</span>
              <i>⌄</i>
            </div>

            <nav className="dots" aria-label="Invitation sections">
              {SCENES.map((s, i) => (
                <button
                  key={s.id}
                  data-dot
                  data-active={i === 0 ? "1" : "0"}
                  type="button"
                  className="dot"
                  aria-label={`Go to ${s.name}`}
                  onClick={() => goToScene(i)}
                />
              ))}
            </nav>
          </div>
        </section>

        <section
          id="rsvp"
          className="rsvp-sec"
          style={{
            backgroundImage: `linear-gradient(rgba(8,2,4,.78), rgba(8,2,4,.9)), url(${img("feast-dinner.webp")})`,
          }}
        >
          <div className="rsvp-inner">
            <div className="center">
              <p className="t-label">Kindly reply by {EVENT_CONFIG.rsvpDeadline}</p>
              <h2 className="t-h2 mt-2">Will you join us?</h2>
            </div>
            <div className="rsvp-scale">
              <RsvpForm defaultGuestName={guestName} onYesCelebrate={celebrate} />
            </div>
            <footer className="foot">
              <p className="t-script t-script-md">Merry Christmas</p>
              <p className="t-body t-strong">Manu &amp; Minu</p>
              <p className="t-body mt-1">{EVENT_CONFIG.venue.fullAddress}</p>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
