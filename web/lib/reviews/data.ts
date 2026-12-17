import { createClient } from "@/lib/supabase/server";
import type { ReviewCategory } from "@/lib/llm/review-reply-schema";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isReviewId(value: string): boolean {
  return UUID_RE.test(value);
}

export type ReviewListItem = {
  id: string;
  language: string;
  rating: number;
  category: string | null;
  body: string;
  productName: string | null;
  createdAt: string;
};

export type ReviewDetail = ReviewListItem;

type ReviewRow = {
  id: string;
  language: string;
  rating: number;
  category: string | null;
  body: string;
  created_at: string;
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
  };
}

const SELECT = `
  id,
  language,
  rating,
  category,
  body,
  created_at,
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

export function isReviewCategory(value: string): value is ReviewCategory {
  return value === "praise" || value === "complaint" || value === "question";
}
