import { useState, useEffect } from "react";
import { Modal, Spinner, Alert, Badge } from "react-bootstrap";
import {
  StarIcon,
  XIcon,
  CheckCircleIcon,
  SparkleIcon,
  ArrowLeftIcon,
  CameraIcon,
  TrashIcon,
  BowlFoodIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { authApis, REVIEW_ENDPOINTS } from "../../configs/Apis";
import "./style/OrderDishRatingModal.css";

const RATING_LABELS = {
  1: "1 sao - Rất thất vọng 😞",
  2: "2 sao - Chưa hài lòng 🙁",
  3: "3 sao - Bình thường 😐",
  4: "4 sao - Ngon miệng 🙂",
  5: "5 sao - Tuyệt vời ⭐",
};

const DISH_TAGS = [
  "Món ăn ngon miệng",
  "Nóng hổi, tươi mới",
  "Đóng gói cẩn thận",
  "Đúng hương vị mong đợi",
  "Khẩu phần đầy đặn",
  "Giá cả hợp lý",
];

export default function OrderDishRatingModal({
  show,
  onHide,
  order,
  onRatingSuccess,
}) {
  const [view, setView] = useState("list"); 
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [reviewsMap, setReviewsMap] = useState({});

  const orderId = order?.id;
  const orderDetails = (order?.orderDetails || []).filter(
    (detail) => detail.dish,
  );

  
  useEffect(() => {
    if (show && order) {
      setView("list");
      setSelectedDetail(null);
      setErrorMsg("");
      setSuccessMsg("");
      setImageFile(null);
      setImagePreview(null);

      
      const initialReviews = {};
      orderDetails.forEach((d) => {
        if (d.foodReview) {
          initialReviews[d.id] = d.foodReview;
        }
      });
      setReviewsMap(initialReviews);
    }
  }, [show, order]);

  
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  
  const handleSelectDishForReview = (detail) => {
    setSelectedDetail(detail);
    setErrorMsg("");
    setSuccessMsg("");
    setImageFile(null);

    const existingReview = reviewsMap[detail.id] || detail.foodReview;
    if (existingReview) {
      setRating(existingReview.rating || 5);
      setComment(existingReview.comment || "");
      setSelectedTags([]);
      setImagePreview(existingReview.imageUrl || null);
    } else {
      setRating(5);
      setComment("");
      setSelectedTags([]);
      setImagePreview(null);
    }

    setView("form");
  };

  const handleBackToList = () => {
    setView("list");
    setSelectedDetail(null);
    setErrorMsg("");
    setSuccessMsg("");
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMsg("Vui lòng chọn file hình ảnh hợp lệ (jpg, png, webp, ...)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrorMsg("");
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmitReview = async () => {
    if (!selectedDetail || submitting) return;

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");

      let finalComment = comment.trim();
      if (selectedTags.length > 0) {
        const tagText = selectedTags.join(", ");
        finalComment = finalComment
          ? `${tagText}. ${finalComment}`
          : tagText;
      }

      const existingReview = reviewsMap[selectedDetail.id] || selectedDetail.foodReview;
      const isUpdating = !!existingReview?.id;

      const formData = new FormData();
      formData.append("orderDetailId", selectedDetail.id);
      formData.append("rating", rating);
      if (finalComment) {
        formData.append("comment", finalComment);
      }
      if (isUpdating && existingReview.id) {
        formData.append("id", existingReview.id);
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

      let res;
      if (isUpdating && existingReview.id) {
        res = await authApis.put(
          REVIEW_ENDPOINTS.UPDATE(existingReview.id),
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      } else {
        res = await authApis.post(
          REVIEW_ENDPOINTS.CREATE,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
      }

      const savedReview = res?.data || res;

      
      setReviewsMap((prev) => ({
        ...prev,
        [selectedDetail.id]: {
          id: savedReview?.id || existingReview?.id || Date.now(),
          rating,
          comment: finalComment,
          imageUrl: savedReview?.imageUrl || imagePreview,
          createdAt: new Date().toISOString(),
        },
      }));

      setSuccessMsg(
        isUpdating
          ? "Đã cập nhật đánh giá món ăn thành công!"
          : "Cảm ơn bạn đã gửi đánh giá món ăn!"
      );

      if (onRatingSuccess) {
        onRatingSuccess();
      }

      
      setTimeout(() => {
        handleBackToList();
      }, 1200);
    } catch (err) {
      console.error("Lỗi gửi đánh giá món ăn:", err);
      setErrorMsg(
        err?.customMessage ||
          err?.response?.data?.message ||
          "Không thể gửi đánh giá. Vui lòng thử lại sau!"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeStarCount = hoverRating || rating;

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      className="order-dish-rating-modal"
      backdrop="static"
      size={view === "form" ? "lg" : "md"}
    >
      
      <div className="dish-rating-modal-header">
        <button
          type="button"
          className="dish-rating-modal-close-btn"
          onClick={onHide}
          title="Đóng"
        >
          <XIcon size={18} weight="bold" />
        </button>

        {view === "form" && (
          <button
            type="button"
            className="dish-rating-modal-back-btn"
            onClick={handleBackToList}
            title="Quay lại danh sách"
          >
            <ArrowLeftIcon size={16} weight="bold" />
            <span>Danh sách món</span>
          </button>
        )}

        <div className="dish-rating-modal-icon-badge">
          <BowlFoodIcon size={26} weight="fill" style={{ color: "#16a34a" }} />
        </div>

        <div className="dish-rating-modal-title">
          {view === "list" ? "Đánh giá món ăn" : "Viết nhận xét món ăn"}
        </div>
        <div className="dish-rating-modal-sub">
          Đơn hàng #{orderId} {order?.restaurantName ? `· ${order.restaurantName}` : ""}
        </div>
      </div>

     
      <div className="dish-rating-modal-body">
        
        {view === "list" && (
          <div className="dish-list-container">
            <div className="dish-list-header mb-3">
              <span className="fw-semibold text-dark">
                Danh sách món ăn trong đơn ({orderDetails.length})
              </span>
              <p className="text-muted small mb-0">
                Nhấp vào món ăn bên dưới để chia sẻ cảm nhận và đánh giá của bạn.
              </p>
            </div>

            {orderDetails.length === 0 ? (
              <div className="text-center py-4 text-muted">
                Không tìm thấy món ăn nào trong đơn hàng này.
              </div>
            ) : (
              <div className="dish-items-stack">
                {orderDetails.map((detail) => {
                  const dish = detail.dish || {};
                  const existingReview = reviewsMap[detail.id] || detail.foodReview;
                  const isReviewed = !!existingReview;
                  const itemPrice = Number(dish.price || 0);

                  return (
                    <div
                      key={detail.id}
                      className={`dish-select-card ${isReviewed ? "reviewed" : ""}`}
                      onClick={() => handleSelectDishForReview(detail)}
                    >
                      <img
                        src={dish.imageUrl || "https://placehold.co/80x80?text=Food"}
                        alt={dish.name || "Món ăn"}
                        className="dish-select-img"
                      />

                      <div className="dish-select-info">
                        <div className="dish-select-name" title={dish.name}>
                          {dish.name || "Món ăn"}
                        </div>

                        <div className="dish-select-meta">
                          <span className="text-muted small">
                            SL: <strong>x{detail.quantity || 1}</strong>
                          </span>
                          <span className="dish-select-dot">•</span>
                          <span className="text-danger fw-semibold small">
                            {itemPrice.toLocaleString("vi-VN")} ₫
                          </span>
                        </div>

                        
                        <div className="dish-select-status-row">
                          {isReviewed ? (
                            <div className="d-flex align-items-center gap-2">
                              <Badge bg="success-subtle" className="text-success border border-success-subtle d-inline-flex align-items-center gap-1">
                                <StarIcon size={13} weight="fill" className="text-warning" />
                                <span>{existingReview.rating}/5 sao</span>
                              </Badge>
                              {existingReview.comment && (
                                <span className="text-muted small text-truncate d-none d-sm-inline" style={{ maxWidth: "160px" }}>
                                  "{existingReview.comment}"
                                </span>
                              )}
                            </div>
                          ) : (
                            <Badge bg="light" className="text-secondary border">
                              Chưa đánh giá
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="dish-select-action">
                        {isReviewed ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary dish-action-btn"
                          >
                            <PencilSimpleIcon size={14} weight="bold" />
                            <span>Sửa</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="dish-action-btn dish-action-btn-rate"
                          >
                            <StarIcon size={14} weight="fill" />
                            <span>Đánh giá</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        
        {view === "form" && selectedDetail && (
          <div className="dish-review-form-container">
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

            
            <div className="dish-current-item-banner mb-3">
              <img
                src={
                  selectedDetail.dish?.imageUrl ||
                  "https://placehold.co/60x60?text=Food"
                }
                alt={selectedDetail.dish?.name}
                className="dish-current-item-img"
              />
              <div className="dish-current-item-info">
                <div className="fw-bold text-dark fs-6 mb-0.5">
                  {selectedDetail.dish?.name}
                </div>
                <div className="text-muted small">
                  Số lượng: x{selectedDetail.quantity || 1} · Đơn giá:{" "}
                  {Number(selectedDetail.dish?.price || 0).toLocaleString("vi-VN")} ₫
                </div>
              </div>
            </div>

            
            <div className="text-center mb-3">
              <div className="star-rating-row justify-content-center">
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

              <div className="rating-label-text mt-1">
                {RATING_LABELS[activeStarCount] || ""}
              </div>
            </div>

            
            <div className="mb-3">
              <div className="text-muted small mb-1.5 fw-semibold">
                Đặc điểm nổi bật (chọn nhanh):
              </div>
              <div className="rating-tags-container">
                {DISH_TAGS.map((tag, i) => {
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
            </div>

           
            <div className="mb-3">
              <label className="form-label text-muted small fw-semibold mb-1">
                Nhận xét chi tiết:
              </label>
              <textarea
                className="rating-textarea"
                placeholder="Chia sẻ cảm nhận của bạn về hương vị, cách nêm nếm, độ tươi ngon..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
              />
            </div>

            
            <div className="mb-2">
              <label className="form-label text-muted small fw-semibold mb-1 d-flex align-items-center justify-content-between">
                <span>Ảnh chụp món ăn (tùy chọn):</span>
                {imagePreview && (
                  <button
                    type="button"
                    className="btn btn-link text-danger p-0 small text-decoration-none d-inline-flex align-items-center gap-1"
                    onClick={handleRemoveImage}
                  >
                    <TrashIcon size={14} />
                    <span>Xóa ảnh</span>
                  </button>
                )}
              </label>

              {imagePreview ? (
                <div className="dish-upload-preview-box">
                  <img
                    src={imagePreview}
                    alt="Ảnh đánh giá món ăn"
                    className="dish-upload-preview-img"
                  />
                </div>
              ) : (
                <label className="dish-upload-dropzone">
                  <input
                    type="file"
                    accept="image/*"
                    className="d-none"
                    onChange={handleImageChange}
                  />
                  <CameraIcon size={24} className="text-muted mb-1" />
                  <span className="small text-secondary fw-semibold">
                    Thêm ảnh thực tế món ăn
                  </span>
                  <span className="text-muted" style={{ fontSize: "0.72rem" }}>
                    JPG, PNG, WebP (Tối đa 5MB)
                  </span>
                </label>
              )}
            </div>
          </div>
        )}
      </div>

      
      <div className="dish-rating-modal-footer">
        {view === "list" ? (
          <button
            type="button"
            className="btn btn-light rounded-pill px-4 fw-semibold border"
            onClick={onHide}
          >
            Đóng
          </button>
        ) : (
          <div className="d-flex justify-content-between align-items-center w-100 gap-2">
            <button
              type="button"
              className="btn btn-light rounded-pill px-3.5 fw-semibold border"
              onClick={handleBackToList}
              disabled={submitting}
            >
              Quay lại
            </button>

            <button
              type="button"
              className="rating-submit-btn flex-grow-1"
              onClick={handleSubmitReview}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Spinner animation="border" size="sm" />
                  <span>Đang gửi đánh giá...</span>
                </>
              ) : (
                <>
                  <SparkleIcon size={18} weight="fill" />
                  <span>
                    {(reviewsMap[selectedDetail?.id] || selectedDetail?.foodReview)
                      ? "Cập nhật đánh giá"
                      : "Gửi đánh giá món này"}
                  </span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
