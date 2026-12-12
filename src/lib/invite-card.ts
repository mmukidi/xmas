import { assetPath } from "@/lib/assets";

/**
 * Generates a high-resolution 1200x630 personalized Christmas invitation thumbnail card
 * featuring the guest/family name in large prominent typography, Minu & Manu's studio
 * Christmas portrait, and a warm short invite message for sharing on WhatsApp.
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
  glow.addColorStop(0, "rgba(243, 215, 142, 0.24)");
  glow.addColorStop(1, "rgba(243, 215, 142, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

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

  // Ornate double gold border
  roundRect(20, 20, W - 40, H - 40, 24);
  ctx.strokeStyle = "rgba(243, 215, 142, 0.88)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  roundRect(32, 32, W - 64, H - 64, 18);
  ctx.strokeStyle = "rgba(243, 215, 142, 0.38)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Left side: Minu & Manu's studio Christmas portrait in gold border
  const px = 58;
  const py = 68;
  const pw = 386;
  const ph = 494;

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
      sx = (img.width - sw) * 0.48;
    } else {
      sh = img.width / boxRatio;
      sy = (img.height - sh) * 0.08;
    }
    ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);
    ctx.restore();
  } catch {
    roundRect(px, py, pw, ph, 22);
    ctx.fillStyle = "#5c090f";
    ctx.fill();
  }

  // Right side: Prominent large Guest Name + Christmas at Minu & Manu's
  const tx = 486;
  const maxTextW = W - tx - 56;
  const cleanGuest = guestName.trim();

  if (cleanGuest) {
    // Eyebrow badge
    const eyebrow = "✦  SPECIAL INVITATION FOR  ✦";
    ctx.font = "bold 18px sans-serif";
    const pillW = ctx.measureText(eyebrow).width + 38;
    roundRect(tx, 66, pillW, 38, 19);
    ctx.fillStyle = "rgba(18, 74, 48, 0.94)";
    ctx.fill();
    ctx.strokeStyle = "#f3d78e";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#fff2cc";
    ctx.fillText(eyebrow, tx + 19, 91);

    // LARGE BOLD SHIMMERING GOLD GUEST NAME (auto-scales smoothly for long family names)
    let nameSize = 62;
    ctx.font = `italic bold ${nameSize}px Georgia, serif`;
    while (ctx.measureText(cleanGuest).width > maxTextW && nameSize > 34) {
      nameSize -= 2;
      ctx.font = `italic bold ${nameSize}px Georgia, serif`;
    }
    ctx.fillStyle = "#fff2cc";
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 12;
    ctx.fillText(cleanGuest, tx, 174);
    ctx.shadowBlur = 0;

    // Gold accent divider under Guest Name
    ctx.fillStyle = "#f3d78e";
    ctx.fillRect(tx, 196, 220, 3);

    // Event Title
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px Georgia, serif";
    ctx.fillText("Christmas at Minu & Manu's", tx, 254);

    // Warm short message
    ctx.fillStyle = "#ffe9e9";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("Come celebrate Christmas Day with us!", tx, 298);
  } else {
    const eyebrow = "✦  YOU'RE SPECIALLY INVITED  •  DEC 25  ✦";
    ctx.font = "bold 19px sans-serif";
    const pillW = ctx.measureText(eyebrow).width + 38;
    roundRect(tx, 76, pillW, 40, 20);
    ctx.fillStyle = "rgba(18, 74, 48, 0.94)";
    ctx.fill();
    ctx.strokeStyle = "#f3d78e";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#fff2cc";
    ctx.fillText(eyebrow, tx + 19, 102);

    ctx.fillStyle = "#fffaf2";
    ctx.font = "bold 56px Georgia, serif";
    ctx.fillText("Christmas at", tx, 186);

    ctx.fillStyle = "#f3d78e";
    ctx.font = "bold 62px Georgia, serif";
    ctx.fillText("Minu & Manu's", tx, 254);

    ctx.fillStyle = "#ffffff";
    ctx.font = "600 24px sans-serif";
    ctx.fillText("Come celebrate Christmas Day with us!", tx, 304);
  }

  // Date, Location & Highlights (4:00 – 11:00 PM)
  ctx.fillStyle = "#fffaf2";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("Friday, Dec 25  •  4:00 – 11:00 PM", tx, 368);

  ctx.fillStyle = "#ffe6e6";
  ctx.font = "23px sans-serif";
  ctx.fillText("104 Corapeake Way, Apex, NC 27539", tx, 408);

  ctx.fillStyle = "#fff2cc";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Games  •  Food, Wine & Drinks  •  Music & Dance", tx, 448);

  // Gold CTA pill
  roundRect(tx, 486, 376, 58, 29);
  ctx.fillStyle = "#eed084";
  ctx.fill();
  ctx.fillStyle = "#360508";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("TAP LINK TO OPEN & RSVP", tx + 44, 522);

  const dataUrl = canvas.toDataURL("image/png");
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/png")
  );
  return { dataUrl, blob };
}
