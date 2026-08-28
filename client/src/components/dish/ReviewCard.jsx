import { StarIcon } from "@phosphor-icons/react";
import { Image } from "react-bootstrap";

function ReviewCard({ review }) {
  const initial = review?.reviewerName
    ? review.reviewerName.trim().charAt(0).toUpperCase()
    : "K";

  return (
    <div className="review-card-inner">
      <div className="review-card-header">
        <div className="review-avatar">{initial}</div>
        <div className="review-user-info">
          <h6 className="review-author">{review.reviewerName || "Khách hàng"}</h6>
          <p className="review-date">{review.createdAt}</p>
        </div>
        <div className="review-stars ms-auto">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon
              key={star}
              size={16}
              weight={star <= review.rating ? "fill" : "regular"}
            />
          ))}
        </div>
      </div>
      <p className="review-comment">{review.comment}</p>
      {review.imageUrl && (
        <div className="review-image-wrap">
          <Image
            src={review.imageUrl}
            alt="ảnh đánh giá"
            className="review-attached-img"
            style={{ objectFit: "cover" }}
          />
        </div>
      )}
    </div>
  );
}

export default ReviewCard;
