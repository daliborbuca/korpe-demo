export function cartEmailPurpose(cartId: string, invalid: boolean): string {
  return invalid ? `cart_email:${cartId}:invalid` : `cart_email:${cartId}`;
}

export function reviewReplyPurpose(reviewId: string, invalid: boolean): string {
  return invalid ? `review_reply:${reviewId}:invalid` : `review_reply:${reviewId}`;
}

export function formatPurposeLabel(purpose: string): string {
  if (purpose.startsWith("cart_email")) return "Cart email";
  if (purpose.startsWith("review_reply")) return "Review reply";
  return "Model call";
}
