"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BellRing,
  Calendar,
  Car,
  Gamepad2,
  MapPin,
  Music,
  Shirt,
  Users,
  Volume2,
  VolumeX,
  Wine,
  UtensilsCrossed,
} from "lucide-react";
import { EVENT_CONFIG, formatGuestSlugToName } from "@/config/event";
import { assetPath } from "@/lib/assets";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import { logInviteVisit } from "@/lib/client-rsvp";
import { useScrollEngine } from "@/lib/useScrollEngine";
import { AmbientMusic, type AmbientMusicHandle } from "./AmbientMusic";
import { Countdown } from "./Countdown";
import { FestiveFireworksCanvas } from "./FestiveFireworksCanvas";
import { MobileConciergeDock } from "./MobileConciergeDock";
import { Bauble, Star } from "./Ornaments";
import { RsvpForm } from "./RsvpForm";
import { Zoom } from "./Zoom";

const TIMELINE_ICONS = [Gamepad2, Users, UtensilsCrossed, Music];
const DETAIL_ICONS: Record<string, typeof Car> = {
  "Dress Code": Shirt,
  Parking: Car,
  "Food & Drinks": Wine,
};

export function InvitationExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const musicRef = useRef<AmbientMusicHandle | null>(null);
  const fireworksTimer = useRef<number | null>(null);

  const [guestName, setGuestName] = useState<string | undefined>(undefined);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [fireworksOn, setFireworksOn] = useState(false);
  const [fireworksBurst, setFireworksBurst] = useState(0);

  const handleDoorsOpening = useCallback(() => {
    musicRef.current?.startIfNotMuted();
  }, []);
  const handlePastHero = useCallback((past: boolean) => setPastHero(past), []);
  useScrollEngine(rootRef, {
    onDoorsOpening: handleDoorsOpening,
    onPastHero: handlePastHero,
  });

  const celebrate = useCallback(() => {
    setFireworksOn(true);
    setFireworksBurst((n) => n + 1);
    if (fireworksTimer.current) window.clearTimeout(fireworksTimer.current);
    fireworksTimer.current = window.setTimeout(() => setFireworksOn(false), 7000);
  }, []);

  const toggleMusic = useCallback(() => {
    setAutoplayBlocked(false);
    musicRef.current?.toggle();
  }, []);

  const scrollToId = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const openDoors = useCallback(() => {
    musicRef.current?.startIfNotMuted();
    const hero = rootRef.current?.querySelector<HTMLElement>("[data-hero]");
    if (!hero) return;
    const top = hero.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + hero.offsetHeight - window.innerHeight + 2,
      behavior: "smooth",
    });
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
      if (fireworksTimer.current) window.clearTimeout(fireworksTimer.current);
    };
  }, []);

  const photo = (name: string) => assetPath(`/images/${name}`);

  return (
    <div ref={rootRef} className="relative min-h-screen">
      {/* Fixed depth backdrop: snow at three speeds + a tunnel that grows as you scroll */}
      <div className="bg-world" aria-hidden="true">
        <div className="bg-tunnel" />
        <div className="snow snow-3" />
        <div className="snow snow-2" />
        <div className="snow snow-1" />
      </div>

      <AmbientMusic
        ref={musicRef}
        onPlayingChange={setMusicEnabled}
        onAutoplayBlockedChange={setAutoplayBlocked}
      />
      <FestiveFireworksCanvas enabled={fireworksOn} burstTrigger={fireworksBurst} />

      {/* Header */}
      <header className="fixed top-0 right-0 left-0 z-40 border-b border-[#ffd978]/40 bg-[#1a0409]/92 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-2">
          <span className="t-display truncate text-xl text-[#ffd978] sm:text-2xl">
            ✦ Christmas · Dec 25
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              data-music-toggle="true"
              onClick={toggleMusic}
              aria-label={musicEnabled ? "Mute music" : "Play music"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#ffd978]/70 bg-[#0f4a30] text-[#fff9ec]"
            >
              {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => scrollToId("rsvp")}
              className="btn-gold !min-h-11 !px-4 text-sm"
            >
              RSVP
            </button>
          </div>
        </div>
        {autoplayBlocked && !musicEnabled && (
          <button
            type="button"
            data-music-toggle="true"
            onClick={toggleMusic}
            className="absolute top-full right-3 mt-2 rounded-full border-2 border-[#ffd978] bg-[#0f4a30] px-3.5 py-1.5 text-sm font-bold text-[#fff9ec]"
          >
            🔊 Tap for music
          </button>
        )}
      </header>

      <main className="flow">
        {/* ============ HERO: doors open, camera flies through ============ */}
        <section data-hero className="hero" aria-label="Christmas invitation">
          <div className="hero-sticky">
            <div className="hero-room">
              <img src={photo("bethlehem-home.webp")} alt="" fetchPriority="low" />
              <div className="hero-glow" />
            </div>

            <div className="hero-title">
              <p className="t-label">You&apos;re invited to</p>
              <h1 className="t-display mt-3 text-[2.9rem] leading-[0.98] sm:text-7xl md:text-8xl">
                Christmas at
                <br />
                <span className="t-gold">Manu &amp; Minu&apos;s</span>
              </h1>
              <p className="t-body mt-5 text-lg font-bold sm:text-2xl">
                Friday, Dec 25 · 3–11 PM · Apex, NC
              </p>
            </div>

            <div className="hero-doors" aria-hidden="true">
              <div className="door door-l">
                <img src={photo("barn-door.webp")} alt="" />
              </div>
              <div className="door door-r">
                <img src={photo("barn-door.webp")} alt="" />
              </div>
            </div>

            <div className="hero-cover">
              <Star size={44} float={false} className="mb-2" />
              <p className="t-script text-5xl sm:text-7xl">Merry Christmas</p>
              <h2 className="t-display mt-2 text-4xl sm:text-6xl">
                {guestName ? `Dear ${guestName}` : "Dear Friends & Family"}
              </h2>
              <p className="t-body mt-3 max-w-md text-lg font-semibold">
                Manu &amp; Minu are opening their doors for Christmas.
              </p>
              <button type="button" onClick={openDoors} className="btn-gold mt-6 !min-h-14 px-8 text-lg">
                Open the doors
              </button>
            </div>

            <div className="scroll-cue" aria-hidden="true">
              <span className="t-label">Scroll to enter</span>
              <span>⌄</span>
            </div>
          </div>
        </section>

        {/* ============ GREETING ============ */}
        <section className="sec" id="welcome">
          <div className="stack">
            <Zoom>
              <div className="relative mx-auto w-full max-w-sm" style={{ perspective: 900 }}>
                <Bauble className="par z-10" color="#d4142f" size={62} style={{ top: -30, left: -22, ["--k" as string]: -60 }} />
                <Bauble className="par z-10" color="#12804f" size={54} style={{ right: -18, bottom: 40, ["--k" as string]: 70 }} />
                <figure className="polaroid">
                  <img
                    src={photo("manu-minu.webp")}
                    alt="Manu and Minu smiling beside a decorated Christmas tree, Manu in a red HOHOHO sweater"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption>Manu &amp; Minu</figcaption>
                </figure>
              </div>
            </Zoom>

            <Zoom>
              <div className="mx-auto max-w-2xl text-center">
                <p className="t-label">A Christmas invitation</p>
                <h2 className="t-display mt-3 text-5xl sm:text-7xl">{EVENT_CONFIG.greetingHeading}</h2>
                <div className="mt-7 space-y-5">
                  {EVENT_CONFIG.greetingParagraphs.map((paragraph) => (
                    <p key={paragraph} className="t-body">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <blockquote className="mt-9 border-y-2 border-[#ffd978]/60 py-5">
                  <p className="t-script text-3xl sm:text-5xl">{EVENT_CONFIG.bibleVerse.text}</p>
                  <cite className="t-label mt-3 block not-italic">{EVENT_CONFIG.bibleVerse.reference}</cite>
                </blockquote>
                <p className="t-script mt-8 text-4xl">{EVENT_CONFIG.closingLine}</p>
                <p className="t-display mt-1 text-4xl text-[#ffd978]">{EVENT_CONFIG.hosts}</p>
              </div>
            </Zoom>
          </div>
        </section>

        {/* ============ WHEN & WHERE ============ */}
        <section className="sec" id="details">
          <div className="stack">
            <Zoom>
              <div className="text-center">
                <p className="t-label">Save the date</p>
                <p className="t-extrude mt-3 text-[5.6rem] sm:text-[11rem]">DEC 25</p>
                <p className="t-display mt-6 text-3xl sm:text-5xl">Friday · 3:00 – 11:00 PM</p>
              </div>
            </Zoom>

            <Zoom>
              <div className="mx-auto w-full max-w-xl">
                <Countdown />
              </div>
            </Zoom>

            <Zoom>
              <div className="card-dark mx-auto w-full max-w-xl p-6 text-center sm:p-9">
                <MapPin className="mx-auto h-9 w-9 text-[#ffd978]" aria-hidden="true" />
                <h2 className="t-display mt-2 text-4xl sm:text-5xl">{EVENT_CONFIG.venue.name}</h2>
                <p className="t-body mt-3 text-xl font-bold">
                  {EVENT_CONFIG.venue.addressLine1}
                  <br />
                  {EVENT_CONFIG.venue.addressLine2}
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <a className="btn-gold" href={EVENT_CONFIG.venue.googleMapsUrl} target="_blank" rel="noreferrer">
                    <MapPin className="h-5 w-5" /> Google Maps
                  </a>
                  <a className="btn-ghost" href={EVENT_CONFIG.venue.appleMapsUrl} target="_blank" rel="noreferrer">
                    <MapPin className="h-5 w-5" /> Apple Maps
                  </a>
                  <button type="button" className="btn-ghost" onClick={downloadIcsFile}>
                    <BellRing className="h-5 w-5" /> Save + reminder
                  </button>
                  <a className="btn-ghost" href={buildGoogleCalendarUrl()} target="_blank" rel="noreferrer">
                    <Calendar className="h-5 w-5" /> Google Calendar
                  </a>
                </div>
              </div>
            </Zoom>
          </div>
        </section>

        {/* ============ TIMETABLE ============ */}
        <section className="sec" id="timetable">
          <div className="stack">
            <Zoom>
              <div className="text-center">
                <p className="t-label">Order of the evening</p>
                <h2 className="t-display mt-3 text-5xl sm:text-7xl">The Party Plan</h2>
              </div>
            </Zoom>

            <div className="timeline stack !gap-8">
              {EVENT_CONFIG.schedule.map((item, i) => {
                const Icon = TIMELINE_ICONS[i % TIMELINE_ICONS.length];
                return (
                  <Zoom key={item.time}>
                    <div className="tl-item">
                      <span className={`tl-dot ${i % 2 ? "green" : ""}`} aria-hidden="true" />
                      <div className={i % 2 ? "card-green p-5 sm:p-6" : "card-dark p-5 sm:p-6"}>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                          <Icon className="h-7 w-7 shrink-0 text-[#ffd978]" aria-hidden="true" />
                          <p className="t-display text-3xl whitespace-nowrap text-[#ffd978] sm:text-4xl">{item.time}</p>
                          <span className="ml-auto rounded-full bg-[#ffd978] px-3 py-1 text-xs font-extrabold tracking-wide text-[#2b050b] uppercase">
                            {item.badge}
                          </span>
                        </div>
                        <h3 className="t-display mt-3 text-3xl sm:text-4xl">{item.title}</h3>
                        <p className="t-body mt-2">{item.description}</p>
                      </div>
                    </div>
                  </Zoom>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============ FEAST & DETAILS ============ */}
        <section className="sec" id="feast">
          <div className="stack">
            <Zoom>
              <div className="text-center">
                <p className="t-label">Feast · wine · cheer</p>
                <h2 className="t-display mt-3 text-5xl sm:text-7xl">Come Hungry, Come Festive</h2>
              </div>
            </Zoom>

            <div className="grid w-full gap-6 sm:grid-cols-2">
              <Zoom className="sm:col-span-2">
                <figure className="tile aspect-[16/10]">
                  <img src={photo("feast-dinner.webp")} alt="A long holiday dinner table with candles and a lit Christmas tree" loading="lazy" decoding="async" />
                  <figcaption>
                    <p className="t-display text-3xl">Veg &amp; Non-Veg Feast</p>
                    <p className="t-body !text-base">A generous holiday dinner, desserts included.</p>
                  </figcaption>
                </figure>
              </Zoom>
              <Zoom>
                <figure className="tile aspect-[4/3]">
                  <img src={photo("emerald-table.webp")} alt="An emerald green Christmas table set with candles" loading="lazy" decoding="async" />
                  <figcaption>
                    <p className="t-display text-2xl">All on us</p>
                  </figcaption>
                </figure>
              </Zoom>
              <Zoom>
                <figure className="tile aspect-[4/3]">
                  <img src={photo("wine-drinks.webp")} alt="A warm fireside room with wine glasses on the table" loading="lazy" decoding="async" />
                  <figcaption>
                    <p className="t-display text-2xl">Wine &amp; holiday drinks</p>
                  </figcaption>
                </figure>
              </Zoom>
            </div>

            <Zoom>
              <div className="card-dark mx-auto w-full max-w-xl p-6 text-center sm:p-8">
                <p className="t-label">Dress code</p>
                <h3 className="t-display mt-2 text-4xl sm:text-5xl">Red or Green</h3>
                <div className="mt-5 flex items-center justify-center gap-4" aria-hidden="true">
                  <span className="swatch" style={{ background: "#b3122a" }} />
                  <span className="swatch" style={{ background: "#13683f" }} />
                  <span className="swatch" style={{ background: "#ffd978" }} />
                </div>
                <p className="t-body mt-4">Festive sweaters, dresses and holiday colors — wear what makes you merry.</p>
              </div>
            </Zoom>

            <Zoom>
              <dl className="grid w-full gap-4 sm:grid-cols-2">
                {EVENT_CONFIG.practicalDetails
                  .filter((d) => d.label !== "Dress Code")
                  .map((d) => {
                    const Icon = DETAIL_ICONS[d.label];
                    return (
                      <div key={d.label} className="card-green p-5">
                        <dt className="t-label flex items-center gap-2">
                          {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
                          {d.label}
                        </dt>
                        <dd className="t-body mt-1.5 font-semibold">{d.value}</dd>
                      </div>
                    );
                  })}
              </dl>
            </Zoom>
          </div>
        </section>

        {/* ============ RSVP ============ */}
        <section className="sec" id="rsvp">
          <div className="stack">
            <Zoom>
              <div className="text-center">
                <p className="t-label">Kindly reply by {EVENT_CONFIG.rsvpDeadline}</p>
                <h2 className="t-display mt-3 text-5xl sm:text-7xl">Will You Join Us?</h2>
              </div>
            </Zoom>
            <Zoom soft>
              <RsvpForm defaultGuestName={guestName} onYesCelebrate={celebrate} />
            </Zoom>
          </div>
        </section>

        <footer className="px-5 pt-10 pb-36 text-center md:pb-20">
          <Star size={36} float={false} className="mx-auto" />
          <p className="t-script mt-2 text-5xl sm:text-6xl">Merry Christmas</p>
          <p className="t-display mt-1 text-3xl text-[#ffd978]">Manu &amp; Minu</p>
          <p className="t-body mt-3 text-base">{EVENT_CONFIG.venue.fullAddress}</p>
        </footer>
      </main>

      <div className={`dock-wrap ${pastHero ? "on" : ""}`}>
        <MobileConciergeDock
          musicEnabled={musicEnabled}
          onToggleMusic={toggleMusic}
          onJumpToRsvp={() => scrollToId("rsvp")}
        />
      </div>
    </div>
  );
}
