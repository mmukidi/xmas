"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import QRCode from "qrcode";
import {
  BellRing,
  Calendar,
  Download,
  ExternalLink,
  MapPin,
  PartyPopper,
  RotateCcw,
  Share2,
} from "lucide-react";
import { EVENT_CONFIG } from "@/config/event";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";
import type { RsvpRecord } from "@/lib/types";
import { ChristmasStarGraphic } from "./ChristmasStarGraphic";

interface PartyTicketCardProps {
  record: RsvpRecord;
  updated: boolean;
  onEdit: () => void;
}

export function PartyTicketCard({
  record,
  updated,
  onEdit,
}: PartyTicketCardProps) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [sharedFeedback, setSharedFeedback] = useState(false);
  const gcalUrl = buildGoogleCalendarUrl();

  const totalVeg = record.adultsVeg + record.kidsVeg;
  const totalNonVeg = record.adultsNonVeg + record.kidsNonVeg;

  useEffect(() => {
    const ticketPayload = `Christmas at Manu & Minu's | Guest: ${record.name} | Admit: ${record.totalGuests} (${totalVeg} Veg, ${totalNonVeg} Non-Veg) | Dec 25, 3-11 PM | 104 Corapeake Way, Apex, NC`;
    QRCode.toDataURL(ticketPayload, {
      width: 220,
      margin: 1,
      color: { dark: "#5f0a19", light: "#fffdf9" },
    })
      .then(setQrUrl)
      .catch(() => setQrUrl(""));
  }, [record, totalVeg, totalNonVeg]);

  const handleSaveTicketPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 520;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 60% Red + 30% Green gradient ticket background
    const grad = ctx.createLinearGradient(0, 0, 960, 520);
    grad.addColorStop(0, "#6d0c1d");
    grad.addColorStop(0.65, "#470713");
    grad.addColorStop(1, "#0e3b26");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 520);

    // Gold border
    ctx.strokeStyle = "#f3d78e";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 920, 480);

    // Perforated ticket divider
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(640, 36);
    ctx.lineTo(640, 484);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#f3d78e";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("OFFICIAL CHRISTMAS PARTY TICKET", 56, 78);

    ctx.fillStyle = "#fffaf2";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("Christmas at Manu & Minu's", 56, 138);

    ctx.fillStyle = "#f8e7bc";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText(`Guest: ${record.name}`, 56, 205);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(
      `ADMIT ${record.totalGuests}  •  ${totalVeg} Veg  /  ${totalNonVeg} Non-Veg`,
      56,
      258
    );

    ctx.fillStyle = "#e6f5ec";
    ctx.font = "19px sans-serif";
    ctx.fillText(
      `Adults: ${record.adultsVeg} Veg, ${record.adultsNonVeg} Non-Veg   |   Kids: ${record.kidsVeg} Veg, ${record.kidsNonVeg} Non-Veg`,
      56,
      298
    );

    ctx.fillStyle = "#f3d78e";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("Friday, December 25, 2026  •  3:00 – 11:00 PM", 56, 366);

    ctx.fillStyle = "#ffe8ec";
    ctx.font = "20px sans-serif";
    ctx.fillText("104 Corapeake Way, Apex, NC 27539", 56, 404);
    ctx.fillText("Kids & Family Games • Food, Wine & Drinks • Dance Music", 56, 444);

    const finalize = () => {
      const link = document.createElement("a");
      link.download = `christmas-party-ticket-${record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };

    if (qrUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = "#fffdf9";
        ctx.fillRect(692, 128, 212, 212);
        ctx.drawImage(img, 702, 138, 192, 192);
        ctx.fillStyle = "#f3d78e";
        ctx.font = "bold 16px sans-serif";
        ctx.fillText("SHOW AT THE DOOR", 718, 376);
        finalize();
      };
      img.src = qrUrl;
    } else {
      finalize();
    }
  };

  const handleShareFriends = async () => {
    const shareUrl = window.location.origin + window.location.pathname;
    const shareText = `🎄 We're going to Christmas at Manu & Minu's on Fri, Dec 25 (3–11 PM) in Apex! Come celebrate with kids & family games, Veg & Non-Veg food, wine & drinks, and dance music: ${shareUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: EVENT_CONFIG.title,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to WhatsApp
      }
    }
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setSharedFeedback(true);
    window.setTimeout(() => setSharedFeedback(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 220, damping: 20 }}
      className="space-y-4 py-1 text-center"
    >
      <div className="flex items-center justify-center gap-2">
        <ChristmasStarGraphic size="sm" className="mx-0" />
        <div className="text-left">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#134a31] px-3 py-0.5 text-[11px] font-bold tracking-wider text-[#fff2cc] uppercase">
            <PartyPopper className="h-3.5 w-3.5" />
            {updated ? "RSVP Updated!" : "You're Confirmed!"}
          </span>
          <h3 className="font-serif-display text-2xl font-bold text-[#6e0d1e] sm:text-3xl">
            Your Christmas Party Ticket
          </h3>
        </div>
      </div>

      {/* Golden Perforated Luxury Party Ticket */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#d6ad52] bg-gradient-to-br from-[#6d0c1d] via-[#4a0714] to-[#0e3b26] p-4 text-left text-white shadow-xl">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="space-y-1.5 text-center sm:text-left">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#f3d78e] uppercase">
              Admit {record.totalGuests}{" "}
              {record.totalGuests === 1 ? "Guest" : "Guests"} • Dec 25 • 3–11 PM
            </p>
            <p className="font-serif-display text-2xl font-bold text-white">
              {record.name}
            </p>
            <p className="text-sm font-medium text-[#f8e7c2]">
              🌿 {totalVeg} Veg ({record.adultsVeg}A / {record.kidsVeg}K) · 🍗{" "}
              {totalNonVeg} Non-Veg ({record.adultsNonVeg}A /{" "}
              {record.kidsNonVeg}K)
            </p>
            {record.allergies && (
              <p className="text-xs font-semibold text-amber-200">
                Allergies noted: {record.allergies}
              </p>
            )}
            <p className="text-xs text-[#e3f2ea]">
              104 Corapeake Way, Apex, NC 27539 • Red / Green / Sweaters!
            </p>
          </div>

          {qrUrl && (
            <div className="shrink-0 rounded-xl border-2 border-[#f3d78e] bg-white p-1.5 shadow-md">
              <img
                src={qrUrl}
                alt={`Party ticket QR code for ${record.name}`}
                className="h-24 w-24"
              />
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: Save Ticket, Add to Calendar, Share with Friends, Maps */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleSaveTicketPng}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#c69638] via-[#fff0be] to-[#d6ad52] px-4 py-2 text-xs font-bold text-[#2b050b] shadow-md transition hover:brightness-105"
        >
          <Download className="h-4 w-4" />
          Save Ticket (.png)
        </button>

        <button
          type="button"
          onClick={downloadIcsFile}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#134a31] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#196140]"
        >
          <BellRing className="h-4 w-4 text-[#f3d78e]" />
          Add to Calendar
        </button>

        <a
          href={gcalUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-[#871124]/40 bg-[#fdf2f4] px-3.5 py-2 text-xs font-bold text-[#6e0d1e]"
        >
          <Calendar className="h-3.5 w-3.5" />
          Google Cal
          <ExternalLink className="h-3 w-3" />
        </a>

        <button
          type="button"
          onClick={handleShareFriends}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#871124] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-[#a6172d]"
        >
          <Share2 className="h-3.5 w-3.5" />
          {sharedFeedback ? "Opened Share!" : "Share with Friends"}
        </button>

        <a
          href={EVENT_CONFIG.venue.googleMapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800"
        >
          <MapPin className="h-3.5 w-3.5 text-[#871124]" />
          Maps
        </a>
      </div>

      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6b3440] underline decoration-[#d6ad52] underline-offset-4 hover:text-[#6e0d1e]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Update my RSVP
      </button>
    </motion.div>
  );
}
