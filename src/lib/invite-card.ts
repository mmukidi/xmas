import { assetPath } from "@/lib/assets";

/**
 * Generates a high-resolution 1200x630 personalized Christmas invitation thumbnail card
 * featuring the guest/family name, Minu & Manu's portrait, and a warm short invite message
 * for sharing directly on WhatsApp or downloading as PNG.
 */
export async function generatePersonalizedInviteCard(
  guestName: string
): Promise<{ dataUrl: string; blob: Blob | null }> {
  const W = 1200;
  const H = 630;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { dataUrl: "", blob: null };
  }

  // Classic Christmas Red -> Rich Pine Green festive gradient
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, "#b8111b");
  grad.addColorStop(0.52, "#7f0c14");
  grad.addColorStop(1, "#114a30");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Warm champagne glow
  const glow = ctx.createRadialGradient(840, 260, 20, 840, 260, 420);
  glow.addColorStop(0, "rgba(243, 215, 142, 0.22)");
  glow.addColorStop(1, "rgba(243, 215, 142, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Ornate double gold border
  const roundRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  roundRect(20, 20, W - 40, H - 40, 24);
  ctx.strokeStyle = "rgba(243, 215, 142, 0.85)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  roundRect(32, 32, W - 64, H - 64, 18);
  ctx.strokeStyle = "rgba(243, 215, 142, 0.38)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Left side: Minu & Manu portrait in gold border
  const px = 64;
  const py = 76;
  const pw = 374;
  const ph = 478;

  roundRect(px - 5, py - 5, pw + 10, ph + 10, 26);
  ctx.fillStyle = "#f3d78e";
  ctx.fill();

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = assetPath("/images/manu-minu.jpg");
    });

    ctx.save();
    roundRect(px, py, pw, ph, 22);
    ctx.clip();

    const imgRatio = img.width / img.height;
    const boxRatio = pw / ph;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (imgRatio > boxRatio) {
      sw = img.height * boxRatio;
      sx = (img.width - sw) * 0.42;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * 0.14;
    }
    ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
    ctx.restore();
  } catch {
    roundRect(px, py, pw, ph, 22);
    ctx.fillStyle = "#5c090f";
    ctx.fill();
  }

  // Right side personalized text
  const tx = 486;
  const cleanGuest = guestName.trim();

  // Personalized golden crest pill
  const pillLabel = cleanGuest
    ? `SPECIALLY FOR ${cleanGuest.toUpperCase()}`
    : "YOU'RE SPECIALLY INVITED  •  DEC 25";
  ctx.font = "bold 19px sans-serif";
  const measuredPill = Math.min(640, ctx.measureText(pillLabel).width + 44);
  roundRect(tx, 78, measuredPill, 42, 21);
  ctx.fillStyle = "rgba(18, 74, 48, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "#f3d78e";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#fff2cc";
  ctx.fillText(pillLabel.slice(0, 44), tx + 22, 106);

  // Main Title
  ctx.fillStyle = "#fffaf2";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText("Christmas at", tx, 186);

  ctx.fillStyle = "#f3d78e";
  ctx.font = "bold 62px Georgia, serif";
  ctx.fillText("Minu & Manu's", tx, 254);

  // Short personalized greeting line
  ctx.fillStyle = "#ffffff";
  ctx.font = "600 24px sans-serif";
  const shortLine = cleanGuest
    ? `${cleanGuest}, come celebrate with us!`
    : "Come celebrate Christmas Day with us!";
  ctx.fillText(shortLine.slice(0, 48), tx, 308);

  // Gold divider
  ctx.fillStyle = "#f3d78e";
  ctx.fillRect(tx, 332, 190, 3);

  // Date, Location & Highlights
  ctx.fillStyle = "#fffaf2";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("Friday, Dec 25  •  3:00 – 11:00 PM", tx, 382);

  ctx.fillStyle = "#ffe6e6";
  ctx.font = "22px sans-serif";
  ctx.fillText("104 Corapeake Way, Apex, NC 27539", tx, 420);

  ctx.fillStyle = "#fff2cc";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Games  •  Food, Wine & Drinks  •  Music & Dance", tx, 458);

  // Gold CTA pill
  roundRect(tx, 492, 368, 56, 28);
  ctx.fillStyle = "#eed084";
  ctx.fill();
  ctx.fillStyle = "#360508";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("TAP LINK TO OPEN & RSVP", tx + 42, 527);

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png")
  );
  return { dataUrl, blob };
}
