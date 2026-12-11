import { z } from "zod";
import { EVENT_CONFIG } from "@/config/event";

export const rsvpStatusSchema = z.enum(["attending", "declined"]);
export type RsvpStatus = z.infer<typeof rsvpStatusSchema>;

export const rsvpInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter your name")
      .max(100, "Name is too long"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address")
      .max(160),
    status: rsvpStatusSchema,
    guestsCount: z.coerce
      .number()
      .int()
      .min(0)
      .max(EVENT_CONFIG.maxGuestsPerRsvp),
    guestNames: z.string().trim().max(240).optional().default(""),
    dietary: z.array(z.string().trim().max(60)).max(10).optional().default([]),
    dietaryNotes: z.string().trim().max(240).optional().default(""),
    songRequest: z.string().trim().max(160).optional().default(""),
    message: z.string().trim().max(500).optional().default(""),
    showOnWall: z.boolean().optional().default(true),
    invitedAs: z.string().trim().max(100).optional().default(""),
  })
  .transform((data) => ({
    ...data,
    guestsCount: data.status === "declined" ? 0 : Math.max(1, data.guestsCount),
    guestNames: data.status === "declined" ? "" : data.guestNames,
    dietary: data.status === "declined" ? [] : data.dietary,
    dietaryNotes: data.status === "declined" ? "" : data.dietaryNotes,
  }));

export type RsvpInput = z.infer<typeof rsvpInputSchema>;

export interface RsvpRecord extends RsvpInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicWish {
  id: string;
  name: string;
  message: string;
  status: RsvpStatus;
  createdAt: string;
}

export interface RsvpStats {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalHeadcount: number;
  dietaryCounts: Record<string, number>;
  backend: string;
}
