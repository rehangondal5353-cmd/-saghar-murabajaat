"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import Stars from "@/components/shop/Stars";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

type Review = {
  id: string;
  name: string;
  rating: number;
  comment: string | null;
  createdAt: string;
};

export default function ProductReviews({ productId }: { productId: string }) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);

  // form state
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const load = () => {
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setReviews(d.reviews ?? []);
        setAverage(d.average ?? 0);
        setCount(d.count ?? 0);
      })
      .catch(() => setReviews([]));
  };

  useEffect(load, [productId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    setSubmitting(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, name, rating, comment }),
    });
    setSubmitting(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Could not submit your review.");
      return;
    }
    setName("");
    setRating(0);
    setComment("");
    setDone(true);
    setTimeout(() => setDone(false), 5000);
    load();
  };

  return (
    <section id="reviews" className="scroll-mt-24 border-t border-line bg-white">
      <div className="container-px mx-auto max-w-7xl py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Reviews list */}
          <div>
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
                Customer Reviews
              </h2>
              {count > 0 && (
                <div className="flex items-center gap-2">
                  <Stars value={average} size={18} />
                  <span className="text-sm font-medium text-ink">
                    {average.toFixed(1)}
                  </span>
                  <span className="text-sm text-muted">
                    ({count} review{count === 1 ? "" : "s"})
                  </span>
                </div>
              )}
            </div>

            {reviews === null ? (
              <div className="mt-8 flex items-center gap-2 text-sm text-muted">
                <Spinner /> Loading reviews...
              </div>
            ) : reviews.length === 0 ? (
              <p className="mt-6 text-sm text-muted">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              <div className="mt-8 space-y-5">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-line bg-cream/40 p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-ink">{r.name}</p>
                      <span className="text-xs text-muted">
                        {new Date(r.createdAt).toLocaleDateString("en-PK")}
                      </span>
                    </div>
                    <Stars value={r.rating} size={14} className="mt-1.5" />
                    {r.comment && (
                      <p className="mt-2 text-sm leading-relaxed text-ink/80">
                        {r.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Write a review */}
          <div className="h-fit rounded-2xl border border-line bg-white p-6 shadow-card lg:sticky lg:top-24">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Write a Review
            </h3>
            <p className="mt-1 text-sm text-muted">
              Share your experience with this product.
            </p>

            <form onSubmit={submit} className="mt-4 space-y-4">
              {/* Star picker */}
              <div>
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Your Rating
                </span>
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const v = i + 1;
                    const filled = (hover || rating) >= v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onMouseEnter={() => setHover(v)}
                        onMouseLeave={() => setHover(0)}
                        onClick={() => setRating(v)}
                        aria-label={`${v} star${v === 1 ? "" : "s"}`}
                        className="p-0.5 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            "h-7 w-7",
                            filled
                              ? "fill-honey text-honey"
                              : "fill-none text-line"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Your Name
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest"
                  placeholder="e.g. Ahmad Ali"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink">
                  Your Review (optional)
                </span>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  maxLength={600}
                  className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-forest"
                  placeholder="What did you like about it?"
                />
              </label>

              {error && <p className="text-xs text-danger">{error}</p>}
              {done && (
                <p className="rounded-lg bg-success/10 px-4 py-2.5 text-sm text-success">
                  ✓ Thank you! Your review has been posted.
                </p>
              )}

              <Button type="submit" fullWidth loading={submitting}>
                Submit Review
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
