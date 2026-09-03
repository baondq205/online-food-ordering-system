import { useState } from "react";
import { Modal, Image } from "react-bootstrap";
import {
  PencilSimpleIcon,
  TagIcon,
  BowlFoodIcon,
  CheckCircleIcon,
  XCircleIcon,
  InfoIcon,
} from "@phosphor-icons/react";
import CustomButton from "../CustomButton";
import "./style/ViewModal.css";

const formatPrice = (price) => {
  if (typeof price === "number") {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  }
  if (!price) return null;
  const num = Number(price);
  if (!isNaN(num)) {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(num);
  }
  return price;
};

/**
 * ViewModal - Component modal hiển thị chi tiết dữ liệu dùng chung (món ăn, danh mục, v.v.)
 * Tuân thủ tiêu chuẩn Design Taste: độ tương phản cao, typography phân cấp rõ ràng, thẩm mỹ hiện đại.
 *
 * @param {boolean} show - Trạng thái hiển thị modal
 * @param {function} onHide - Hàm đóng modal
 * @param {string} title - Tiêu đề modal (Mặc định: "Chi tiết thông tin")
 * @param {object} data - Dữ liệu cần hiển thị (object)
 * @param {array} fields - Danh sách các trường tùy biến hiển thị: [{ label, key, render }]
 * @param {function} onEdit - Callback khi nhấn nút chỉnh sửa (nếu có)
 * @param {string} editLabel - Nhãn nút chỉnh sửa (Mặc định: "Chỉnh sửa")
 * @param {ReactNode} children - Nội dung tùy biến thay thế body mặc định
 * @param {ReactNode} extraActions - Các nút hành động bổ sung trong footer
 * @param {string} size - Kích thước modal (sm, md, lg, xl)
 **/
function ViewModal({
  show,
  onHide,
  title = "Chi tiết thông tin",
  data = null,
  fields = null,
  onEdit = null,
  editLabel = "Chỉnh sửa",
  children = null,
  extraActions = null,
  size = "md",
  centered = true,
}) {
  const [imageError, setImageError] = useState(false);

  if (!show) return null;

  const imageUrl = data?.imageUrl || data?.image || data?.avatar;
  const name = data?.name || data?.title || data?.label;
  const price = data?.price;
  const description = data?.description || data?.desc || data?.note;
  const categoryName = data?.categoryName || data?.category?.name;
  const hasStatus = data && typeof data.isAvailable !== "undefined";
  const isAvailable = data?.isAvailable !== false;
  const createdAt = data?.createdAt || data?.created_at;

  return (
    <Modal
      show={show}
      onHide={onHide}
      size={size}
      centered={centered}
      dialogClassName="view-modal-dialog"
    >
      {/* Modal Header */}
      <Modal.Header closeButton className="view-modal-header">
        <Modal.Title className="view-modal-title">
          <InfoIcon size={20} weight="bold" className="text-muted" />
          <span>{title}</span>
        </Modal.Title>
      </Modal.Header>

      {/* Modal Body */}
      <Modal.Body className="p-0">
        {children ? (
          <div className="view-modal-body">{children}</div>
        ) : data ? (
          <div>
            {/* Hero Media Showcase */}
            {imageUrl && !imageError ? (
              <div className="view-modal-media">
                <Image
                  src={imageUrl}
                  alt={name || "Preview"}
                  className="view-modal-img"
                  onError={() => setImageError(true)}
                />

                {/* Floating Badges over Media */}
                <div className="view-modal-badges">
                  {categoryName ? (
                    <span className="view-modal-badge-category" title={categoryName}>
                      <TagIcon size={13} weight="bold" />
                      <span>{categoryName}</span>
                    </span>
                  ) : <span />}

                  {hasStatus && (
                    <div
                      className={`view-modal-badge-status ${isAvailable ? "available" : "unavailable"}`}
                    >
                      <span className="view-modal-status-dot" />
                      <span>{isAvailable ? "Đang phục vụ" : "Tạm hết món"}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : imageUrl && imageError ? (
              <div className="view-modal-media">
                <div className="view-modal-media-placeholder">
                  <BowlFoodIcon size={42} weight="duotone" />
                  <span>Hình ảnh món ăn</span>
                </div>
              </div>
            ) : null}

            <div className="view-modal-body">
              {/* Main Title & Price Row */}
              <div className="view-modal-main-info">
                <div>
                  {!imageUrl && categoryName && (
                    <div className="view-modal-item-category-inline mb-1">
                      <TagIcon size={13} weight="bold" />
                      <span>{categoryName}</span>
                    </div>
                  )}
                  {name && <h3 className="view-modal-item-title">{name}</h3>}
                </div>

                {price !== undefined && price !== null && (
                  <div className="view-modal-price-box">
                    <span className="view-modal-price-label">Giá bán</span>
                    <span className="view-modal-price-value">
                      {formatPrice(price)}
                    </span>
                  </div>
                )}
              </div>

              {/* Description Box */}
              <div className="view-modal-desc-box">
                <div className="view-modal-desc-label">Mô tả</div>
                <p className={`view-modal-desc-text ${!description ? "empty" : ""}`}>
                  {description || "Chưa có mô tả cho món ăn này."}
                </p>
              </div>

              {/* Key-Value Details Grid */}
              <div className="view-modal-details-grid">
                {categoryName && (
                  <div className="view-modal-detail-card">
                    <span className="view-modal-detail-label">Danh mục</span>
                    <span className="view-modal-detail-value">
                      <TagIcon size={15} weight="bold" className="text-muted" />
                      {categoryName}
                    </span>
                  </div>
                )}

                {hasStatus && (
                  <div className="view-modal-detail-card">
                    <span className="view-modal-detail-label">Trạng thái</span>
                    <span
                      className={`view-modal-detail-value ${
                        isAvailable ? "text-success" : "text-danger"
                      }`}
                    >
                      {isAvailable ? (
                        <>
                          <CheckCircleIcon size={16} weight="bold" />
                          Đang phục vụ
                        </>
                      ) : (
                        <>
                          <XCircleIcon size={16} weight="bold" />
                          Tạm hết món
                        </>
                      )}
                    </span>
                  </div>
                )}

                {createdAt && (
                  <div className="view-modal-detail-card">
                    <span className="view-modal-detail-label">Ngày tạo</span>
                    <span className="view-modal-detail-value">{createdAt}</span>
                  </div>
                )}

                {/* Custom Additional Fields */}
                {fields &&
                  fields.map((field, idx) => {
                    const val = data[field.key];
                    if (val === undefined || val === null) return null;
                    return (
                      <div key={idx} className="view-modal-detail-card">
                        <span className="view-modal-detail-label">{field.label}</span>
                        <span className="view-modal-detail-value">
                          {field.render ? field.render(val, data) : String(val)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 text-center text-muted">
            <BowlFoodIcon size={44} weight="duotone" className="mb-2 text-secondary" />
            <p className="mb-0 fw-medium">Không có dữ liệu để hiển thị.</p>
          </div>
        )}
      </Modal.Body>

      {/* Modal Footer */}
      <Modal.Footer className="view-modal-footer">
        <CustomButton variant="secondary" size="md" onClick={onHide}>
          Đóng
        </CustomButton>
        {extraActions}
        {onEdit && (
          <CustomButton
            variant="primary"
            size="md"
            icon={PencilSimpleIcon}
            onClick={() => {
              onHide();
              onEdit(data);
            }}
          >
            {editLabel}
          </CustomButton>
        )}
      </Modal.Footer>
    </Modal>
  );
}

export default ViewModal;