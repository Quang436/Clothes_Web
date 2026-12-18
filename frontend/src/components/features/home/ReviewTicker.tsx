import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { useStoreQuery } from "@/core/hooks/useStoreQuery";
import { reviewService, type RecentReview } from "@/core/services/review.service";
import "./ReviewTicker.css";

function ReviewRow({ reviews }: { reviews: RecentReview[] }) {
  // Fill a whole screen even when only a few reviews are available.
  const copies = Math.max(1, Math.ceil(6 / reviews.length));
  const seconds = copies * reviews.reduce((sum, review) =>
    sum + (review.comment.length + review.author.length) * 0.18 + 4, 0);

  return (
    <div className="review-window">
      <div className="review-track" style={{ animationDuration: seconds + "s" }}>
        {Array.from({ length: copies * 2 }, (_, i) => (
          <div className="review-set" key={i} aria-hidden={i > 0}>
            {reviews.map(({ _id, author, comment, rating }) => (
              <span className="review-entry" key={_id}>
                <span className="review-stars" role="img" aria-label={rating + " trên 5 sao"}>
                  {"★".repeat(Math.round(rating))}{"☆".repeat(5 - Math.round(rating))}
                </span>
                <span>“{comment.trim()}”</span>
                <span className="review-author">{author}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReviewTicker() {
  const { data } = useStoreQuery(reviewService.getRecent);
  const [paused, setPaused] = useState(false);
  const reviews = data?.reviews;
  if (!reviews?.length) return null;

  return (
    <section className="review-board" aria-label="Đánh giá khách hàng" data-paused={paused}>
      <div className="review-lines">
        <ReviewRow reviews={reviews.filter((_, i) => i % 2 === 0)} />
        {reviews.length > 1 && <ReviewRow reviews={reviews.filter((_, i) => i % 2 === 1)} />}
      </div>
      <button
        type="button"
        className="review-control"
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Tiếp tục chạy đánh giá" : "Tạm dừng đánh giá"}
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </section>
  );
}