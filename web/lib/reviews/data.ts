import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/uuid";

export function isReviewId(value: string): boolean {
  return isUuid(value);
}

export type ReviewListItem = {
  id: string;
  language: string;
  rating: number;
  category: string | null;
  body: string;
  productName: string | null;
  createdAt: string;
  replyBody: string | null;
  replyStatus: string | null;
  replyApprovedAt: string | null;
};

export type ReviewDetail = ReviewListItem;

type ReviewRow = {
  id: string;
  language: string;
  rating: number;
  category: string | null;
  body: string;
  created_at: string;
  reply_body: string | null;
  reply_status: string | null;
  reply_approved_at: string | null;
  product: { name: string } | { name: string }[] | null;
};

function one<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapReview(row: ReviewRow): ReviewListItem {
  return {
    id: row.id,
    language: row.language,
    rating: row.rating,
    category: row.category,
    body: row.body,
    productName: one(row.product)?.name ?? null,
    createdAt: row.created_at,
    replyBody: row.reply_body,
    replyStatus: row.reply_status,
    replyApprovedAt: row.reply_approved_at,
  };
}

const SELECT = `
  id,
  language,
  rating,
  category,
  body,
  created_at,
  reply_body,
  reply_status,
  reply_approved_at,
  product:products ( name )
`;

export async function getReviewList(): Promise<{
  reviews: ReviewListItem[];
  error: boolean;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    return { reviews: [], error: true };
  }

  const reviews = ((data ?? []) as ReviewRow[]).map(mapReview);
  return { reviews, error: false };
}

export async function getReviewDetail(id: string): Promise<ReviewDetail | null> {
  if (!isReviewId(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return mapReview(data as ReviewRow);
}
