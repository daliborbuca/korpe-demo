export const DRAFT_STATUSES = ["draft", "approved", "rejected"] as const;
export type DraftStatus = (typeof DRAFT_STATUSES)[number];

export type DraftDecision = "approve" | "reject";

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
