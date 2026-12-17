export function cartEmailPurpose(cartId: string, invalid: boolean): string {
  return invalid ? `cart_email:${cartId}:invalid` : `cart_email:${cartId}`;
}

export function reviewReplyPurpose(reviewId: string, invalid: boolean): string {
  return invalid ? `review_reply:${reviewId}:invalid` : `review_reply:${reviewId}`;
}

export function formatPurposeLabel(purpose: string): string {
  const failed = purpose.endsWith(":invalid");
  let label = "Model call";
  if (purpose.startsWith("cart_email")) label = "Cart email";
  else if (purpose.startsWith("review_reply")) label = "Review reply";
  return failed ? `${label} (failed)` : label;
}
