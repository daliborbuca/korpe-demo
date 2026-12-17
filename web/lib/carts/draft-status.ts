import { z } from "zod";
import { isUuid } from "@/lib/uuid";

export const DRAFT_STATUSES = ["draft", "approved", "rejected"] as const;
export type DraftStatus = (typeof DRAFT_STATUSES)[number];

export type DraftDecision = "approve" | "reject";

export const saveDraftInputSchema = z.object({
  draftId: z.string().refine(isUuid),
  subject: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(8000),
});

export const decideDraftInputSchema = saveDraftInputSchema.extend({
  decision: z.enum(["approve", "reject"]),
});

export type SaveDraftInput = z.infer<typeof saveDraftInputSchema>;
export type DecideDraftInput = z.infer<typeof decideDraftInputSchema>;

export type ParsedDraftInput<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function parseSaveDraftInput(
  formData: FormData,
): ParsedDraftInput<SaveDraftInput> {
  const parsed = saveDraftInputSchema.safeParse({
    draftId: String(formData.get("draftId") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    body: String(formData.get("body") ?? ""),
  });
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path[0];
    if (path === "draftId") {
      return { ok: false, error: "This draft was not found." };
    }
    return { ok: false, error: "Subject and body cannot be empty." };
  }
  return { ok: true, data: parsed.data };
}

export function parseDecideDraftInput(
  formData: FormData,
): ParsedDraftInput<DecideDraftInput> {
  const parsed = decideDraftInputSchema.safeParse({
    draftId: String(formData.get("draftId") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    body: String(formData.get("body") ?? ""),
    decision: String(formData.get("decision") ?? ""),
  });
  if (!parsed.success) {
    const path = parsed.error.issues[0]?.path[0];
    if (path === "decision") {
      return { ok: false, error: "Unknown decision." };
    }
    if (path === "draftId") {
      return { ok: false, error: "This draft was not found." };
    }
    return { ok: false, error: "Subject and body cannot be empty." };
  }
  return { ok: true, data: parsed.data };
}

export type DraftTransitionInput = {
  draftStatus: string;
  cartStatus: string;
};

export type DraftTransition =
  | {
      ok: true;
      draftStatus: "approved" | "rejected";
      cartStatus: "abandoned" | "contacted";
      setApprovedMeta: boolean;
    }
  | { ok: false; error: string };

export function applyDraftDecision(
  input: DraftTransitionInput,
  decision: DraftDecision,
): DraftTransition {
  if (input.draftStatus !== "draft") {
    return { ok: false, error: "Only a draft can be approved or rejected." };
  }

  if (decision === "approve") {
    return {
      ok: true,
      draftStatus: "approved",
      cartStatus: "contacted",
      setApprovedMeta: true,
    };
  }

  return {
    ok: true,
    draftStatus: "rejected",
    cartStatus: input.cartStatus === "contacted" ? "contacted" : "abandoned",
    setApprovedMeta: false,
  };
}

export function draftStatusLabel(status: string | null): string {
  if (status === "draft") return "Draft";
  if (status === "approved") return "Approved";
  if (status === "rejected") return "Rejected";
  return "—";
}
