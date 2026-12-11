import { z } from "zod";

export const rsvpStatusSchema = z.enum(["yes", "no"]);
export type RsvpStatus = z.infer<typeof rsvpStatusSchema>;

export const rsvpInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your name or family name")
      .max(100, "Name is too long"),
    contact: z
      .string()
      .trim()
      .min(7, "Please enter a phone number or email so we can send reminders")
      .max(140),
    status: rsvpStatusSchema,
    adultsVeg: z.coerce.number().int().min(0).max(15).default(0),
    adultsNonVeg: z.coerce.number().int().min(0).max(15).default(0),
    kidsVeg: z.coerce.number().int().min(0).max(15).default(0),
    kidsNonVeg: z.coerce.number().int().min(0).max(15).default(0),
    allergies: z.string().trim().max(240).optional().default(""),
    message: z.string().trim().max(400).optional().default(""),
    invitedAs: z.string().trim().max(100).optional().default(""),
  })
  .superRefine((val, ctx) => {
    if (val.status === "yes") {
      const total =
        val.adultsVeg + val.adultsNonVeg + val.kidsVeg + val.kidsNonVeg;
      if (total < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please add at least 1 Adult or Kid (Veg or Non-Veg).",
          path: ["adultsVeg"],
        });
      }
    }
  })
  .transform((data) => {
    const isYes = data.status === "yes";
    const adultsVeg = isYes ? data.adultsVeg : 0;
    const adultsNonVeg = isYes ? data.adultsNonVeg : 0;
    const kidsVeg = isYes ? data.kidsVeg : 0;
    const kidsNonVeg = isYes ? data.kidsNonVeg : 0;
    return {
      ...data,
      adultsVeg,
      adultsNonVeg,
      kidsVeg,
      kidsNonVeg,
      allergies: isYes ? data.allergies : "",
      totalGuests: adultsVeg + adultsNonVeg + kidsVeg + kidsNonVeg,
    };
  });

export type RsvpInput = z.infer<typeof rsvpInputSchema>;

export interface RsvpRecord extends RsvpInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface VisitRecord {
  id: string;
  guestLabel: string;
  openedAt: string;
  location: string;
  timezone: string;
  device: string;
  source: string;
  urlQuery: string;
}

export interface RsvpStats {
  totalResponses: number;
  yesResponses: number;
  noResponses: number;
  totalHeadcount: number;
  totalAdults: number;
  totalKids: number;
  adultsVeg: number;
  adultsNonVeg: number;
  kidsVeg: number;
  kidsNonVeg: number;
  totalVeg: number;
  totalNonVeg: number;
  totalOpens: number;
  openedNotRsvpedCount: number;
  backend: string;
}
