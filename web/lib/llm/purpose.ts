export function cartEmailPurpose(cartId: string, invalid: boolean): string {
  return invalid ? `cart_email:${cartId}:invalid` : `cart_email:${cartId}`;
}

export function reviewReplyPurpose(reviewId: string, invalid: boolean): string {
  return invalid ? `review_reply:${reviewId}:invalid` : `review_reply:${reviewId}`;
}
