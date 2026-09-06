import { useState, useEffect } from "react";
import { Modal, Spinner, Alert } from "react-bootstrap";
import {
  StarIcon,
  XIcon,
  CheckCircleIcon,
  SparkleIcon,
  MotorcycleIcon,
} from "@phosphor-icons/react";
import { authApis, SHIPPER_RATING_ENDPOINTS } from "../../configs/Apis";
import "./ShipperRatingModal.css";

const RATING_LABELS = {
  1: "1 sao - Rất thất vọng 😞",
  2: "2 sao - Chưa hài lòng 🙁",
  3: "3 sao - Bình thường 😐",
  4: "4 sao - Hài lòng 🙂",
  5: "5 sao - Tuyệt vời ⭐",
};

const COMPLIMENT_TAGS = [
  "Giao hàng siêu nhanh ⚡",
  "Thân thiện nhiệt tình 😊",
  "Bảo quản món ăn cẩn thận 🍲",
  "Đúng giờ chuẩn xác ⏱️",
  "Lịch sự lễ phép 👍",
];

export default function ShipperRatingModal({
  show,
  onHide,
  order,
  onRatingSuccess,
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const orderId = order?.id;
  const shipperName = order?.shipperName || "Tài xế giao hàng";
  const shipperAvatar = order?.shipperAvatar;

  // Fetch existing rating if already rated
  useEffect(() => {
    if (!orderId || !show) return;
    setSuccessMsg("");
    setErrorMsg("");

    const fetchOrderRating = async () => {
      try {
        setLoading(true);
        const res = await authApis.get(
          SHIPPER_RATING_ENDPOINTS.GET_ORDER_RATING(orderId),
        );
        const data = res?.data || res;
        if (data && data.rating) {
          setRating(data.rating);
          setComment(data.comment || "");
        } else {
          setRating(5);
          setComment("");
          setSelectedTags([]);
        }
      } catch {
        // Not rated yet, defaults to 5
        setRating(5);
        setComment("");
        setSelectedTags([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderRating();
  }, [orderId, show]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((t) => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };

  const handleSubmit = async () => {
    if (!orderId || submitting) return;
    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");

      // Combine tags with comment
      let finalComment = comment.trim();
      if (selectedTags.length > 0) {
        const tagText = selectedTags.join(", ");
        finalComment = finalComment
          ? `${tagText}. ${finalComment}`
          : tagText;
      }

      const payload = {
        rating: Number(rating),
        comment: finalComment || undefined,
      };

      const res = await authApis.post(
        SHIPPER_RATING_ENDPOINTS.RATE(orderId),
        payload,
      );
      const data = res?.data || res;

      setSuccessMsg("Cảm ơn bạn đã gửi đánh giá cho tài xế!");
      if (onRatingSuccess) {
        onRatingSuccess(data);
      }

      setTimeout(() => {
        onHide();
      }, 1200);
    } catch (err) {
      console.error("Lỗi gửi đánh giá shipper:", err);
      setErrorMsg(
        err?.customMessage ||
          err?.response?.data?.message ||
          "Không thể gửi đánh giá. Vui lòng thử lại sau!",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "S";
    return name
      .trim()
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const activeStarCount = hoverRating || rating;

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      className="shipper-rating-modal"
      backdrop="static"
    >
      {/* Header */}
      <div className="rating-modal-header">
        <button
          type="button"
          className="rating-modal-close-btn"
          onClick={onHide}
          title="Đóng"
        >
          <XIcon size={18} weight="bold" />
        </button>

        <div className="rating-shipper-avatar-box">
          {shipperAvatar ? (
            <img
              src={shipperAvatar}
              alt={shipperName}
              className="rating-shipper-avatar-img"
            />
          ) : (
            getInitials(shipperName)
          )}
        </div>

        <div className="rating-modal-title">Đánh giá tài xế</div>
        <div className="rating-modal-sub">
          {shipperName} · Đơn hàng #{orderId}
        </div>
      </div>

      {/* Body */}
      <div className="rating-modal-body">
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="warning" />
            <div className="text-muted small mt-2">Đang tải thông tin...</div>
          </div>
        ) : (
          <>
            {errorMsg && (
              <Alert variant="danger" className="py-2 small rounded-3 mb-3">
                {errorMsg}
              </Alert>
            )}
            {successMsg && (
              <Alert variant="success" className="py-2 small rounded-3 mb-3">
                <CheckCircleIcon size={18} weight="fill" className="me-1" />
                {successMsg}
              </Alert>
            )}

            {/* Stars Selector */}
            <div className="star-rating-row">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-rating-btn ${
                    star <= activeStarCount ? "active" : ""
                  }`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <StarIcon
                    size={36}
                    weight={star <= activeStarCount ? "fill" : "regular"}
                  />
                </button>
              ))}
            </div>

            <div className="rating-label-text">
              {RATING_LABELS[activeStarCount] || ""}
            </div>

            {/* Quick Compliment Tags */}
            <div className="rating-tags-container">
              {COMPLIMENT_TAGS.map((tag, i) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={i}
                    type="button"
                    className={`rating-tag-btn ${isSelected ? "selected" : ""}`}
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            {/* Comment Textarea */}
            <div>
              <textarea
                className="rating-textarea"
                placeholder="Chia sẻ thêm cảm nhận của bạn về chuyến giao hàng này (tùy chọn)..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
              />
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <div className="rating-modal-footer">
        <button
          type="button"
          className="rating-submit-btn"
          onClick={handleSubmit}
          disabled={loading || submitting}
        >
          {submitting ? (
            <>
              <Spinner animation="border" size="sm" />
              <span>Đang gửi đánh giá...</span>
            </>
          ) : (
            <>
              <SparkleIcon size={18} weight="fill" />
              <span>Gửi đánh giá</span>
            </>
          )}
        </button>
      </div>
    </Modal>
  );
}
