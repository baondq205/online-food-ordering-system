import { useState } from "react";
import { Button, Modal, Form } from "react-bootstrap";
import {
  PlusIcon,
  SquaresFourIcon,
  FloppyDiskIcon,
  PencilSimpleIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import CustomButton from "../CustomButton";

export default function CategoryPanel({
  categories = [],
  selectedCategory,
  onSelectCategory,
  dishesCount = 0,
  onSave,
  onUpdate,
  onDelete,
}) {
  // Modal state for Add / Edit Category (touch & mobile friendly)
  const [modalState, setModalState] = useState({
    show: false,
    mode: "create", // "create" | "edit"
    category: null,
    name: "",
    isSubmitting: false,
  });

  const handleOpenAdd = () => {
    setModalState({
      show: true,
      mode: "create",
      category: null,
      name: "",
      isSubmitting: false,
    });
  };

  const handleOpenEdit = (cate, e) => {
    e?.stopPropagation();
    setModalState({
      show: true,
      mode: "edit",
      category: cate,
      name: cate.name,
      isSubmitting: false,
    });
  };

  const handleCloseModal = () => {
    setModalState({
      show: false,
      mode: "create",
      category: null,
      name: "",
      isSubmitting: false,
    });
  };

  const handleSubmitCategory = async (e) => {
    e?.preventDefault();
    const trimmedName = modalState.name.trim();
    if (!trimmedName) return;

    setModalState((prev) => ({ ...prev, isSubmitting: true }));
    try {
      if (modalState.mode === "create") {
        await onSave(trimmedName);
      } else if (modalState.category) {
        await onUpdate(modalState.category.id, trimmedName);
      }
      handleCloseModal();
    } catch {
      setModalState((prev) => ({ ...prev, isSubmitting: false }));
    }
  };

  const isAllSelected = selectedCategory === "all" || !selectedCategory;

  return (
    <div className="category-panel">
      <div className="category-panel-header">
        <div className="d-flex align-items-center gap-2">
          <TagIcon size={18} weight="bold" className="text-success d-none d-md-inline" />
          <h3>Danh mục món</h3>
        </div>
        <Button
          variant="link"
          size="sm"
          className="p-0 text-decoration-none fw-bold category-add-header-btn"
          style={{
            color: "var(--admin-accent, var(--color-primary, #16A34A))",
          }}
          onClick={handleOpenAdd}
        >
          <PlusIcon size={16} weight="bold" className="me-1" />
          Thêm danh mục
        </Button>
      </div>

      <div className="category-list">
        {/* All Category Pill */}
        <div
          className={`category-item ${isAllSelected ? "active" : ""}`}
          onClick={() => onSelectCategory("all")}
          role="button"
          tabIndex={0}
        >
          <div className="category-item-content">
            <SquaresFourIcon size={18} weight="bold" />
            <span>Tất cả món</span>
          </div>
          {dishesCount > 0 && (
            <span className="category-badge">{dishesCount}</span>
          )}
        </div>

        {/* Category Items */}
        {categories.map((cate) => {
          const isSelected =
            (selectedCategory?.id || selectedCategory) === cate.id;

          return (
            <div
              key={cate.id}
              className={`category-item ${isSelected ? "active" : ""}`}
              onClick={() => onSelectCategory(cate)}
              role="button"
              tabIndex={0}
            >
              <div className="category-item-content">
                <TagIcon size={17} weight={isSelected ? "bold" : "regular"} />
                <span title={cate.name}>{cate.name}</span>
              </div>

              <div className="category-actions-wrap d-flex align-items-center gap-1">
                <div className="category-actions">
                  <button
                    type="button"
                    className="category-action-btn edit"
                    title="Sửa tên danh mục"
                    aria-label={`Sửa danh mục ${cate.name}`}
                    onClick={(e) => handleOpenEdit(cate, e)}
                  >
                    <PencilSimpleIcon size={15} weight="bold" />
                  </button>
                  <button
                    type="button"
                    className="category-action-btn delete"
                    title="Xóa danh mục"
                    aria-label={`Xóa danh mục ${cate.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(cate, e);
                    }}
                  >
                    <TrashIcon size={15} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Mobile Quick Add Chip at End of List */}
        <button
          type="button"
          className="category-item category-quick-add-chip d-flex d-md-none"
          onClick={handleOpenAdd}
        >
          <PlusIcon size={16} weight="bold" />
          <span>Thêm mới</span>
        </button>
      </div>

      {/* Add / Edit Category Modal (Perfect on Mobile Bottom Sheet or Centered) */}
      <Modal
        show={modalState.show}
        onHide={handleCloseModal}
        centered
        dialogClassName="category-manage-modal"
      >
        <Form onSubmit={handleSubmitCategory}>
          <Modal.Header closeButton className="border-bottom px-4 py-3">
            <Modal.Title className="fs-6 fw-bold text-dark d-flex align-items-center gap-2">
              <span className="category-modal-icon">
                {modalState.mode === "create" ? (
                  <PlusIcon size={18} weight="bold" />
                ) : (
                  <PencilSimpleIcon size={18} weight="bold" />
                )}
              </span>
              <span>
                {modalState.mode === "create"
                  ? "Thêm danh mục mới"
                  : "Chỉnh sửa danh mục"}
              </span>
            </Modal.Title>
          </Modal.Header>

          <Modal.Body className="p-4">
            <Form.Group>
              <Form.Label className="fw-semibold text-dark small mb-2">
                Tên danh mục món ăn <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Ví dụ: Món khai vị, Đồ uống, Tráng miệng..."
                value={modalState.name}
                onChange={(e) =>
                  setModalState((prev) => ({ ...prev, name: e.target.value }))
                }
                autoFocus
                required
                className="category-modal-input"
              />
              <Form.Text className="text-muted small">
                Danh mục giúp khách hàng dễ dàng tìm kiếm món ăn trên ứng dụng.
              </Form.Text>
            </Form.Group>
          </Modal.Body>

          <Modal.Footer className="border-top px-4 py-3 gap-2">
            <CustomButton
              variant="secondary"
              size="md"
              onClick={handleCloseModal}
              disabled={modalState.isSubmitting}
            >
              Hủy
            </CustomButton>
            <CustomButton
              variant="primary"
              size="md"
              type="submit"
              loading={modalState.isSubmitting}
              icon={FloppyDiskIcon}
            >
              {modalState.mode === "create" ? "Tạo danh mục" : "Lưu thay đổi"}
            </CustomButton>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

