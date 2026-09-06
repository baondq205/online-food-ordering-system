import { Modal, Form } from "react-bootstrap";
import {
  PencilSimpleIcon,
  PlusCircleIcon,
  FloppyDiskIcon,
} from "@phosphor-icons/react";
import CustomButton from "../CustomButton";
import "./style/EditModal.css";

/**
 * EditModal - Component modal form dùng chung cho thêm mới / chỉnh sửa dữ liệu
 * Tuân thủ tiêu chuẩn Design Taste: độ tương phản cao, form control tinh tế, trải nghiệm nhập liệu tối ưu.
 *
 * @param {boolean} show - Trạng thái hiển thị modal
 * @param {function} onHide - Hàm đóng modal
 * @param {function} onSubmit - Hàm xử lý khi submit form (e) => void
 * @param {string} mode - Chế độ form ('create' | 'edit')
 * @param {string} title - Tiêu đề modal (tùy chọn ghi đè)
 * @param {string} createTitle - Tiêu đề khi ở chế độ tạo mới
 * @param {string} editTitle - Tiêu đề khi ở chế độ chỉnh sửa
 * @param {string} submitLabel - Nhãn nút lưu (tùy chọn)
 * @param {string} cancelLabel - Nhãn nút hủy
 * @param {boolean} loading - Trạng thái đang lưu dữ liệu
 * @param {ReactNode} children - Nội dung các trường form bên trong modal
 * @param {ReactNode} extraActions - Các nút bổ sung trong footer
 * @param {string} size - Kích thước modal (sm, md, lg, xl)
 **/
function EditModal({
  show,
  onHide,
  onSubmit,
  mode = "create",
  title = null,
  createTitle = "Thêm mới",
  editTitle = "Chỉnh sửa thông tin",
  submitLabel = null,
  cancelLabel = "Hủy",
  loading = false,
  children = null,
  extraActions = null,
  size = "lg",
  centered = true,
}) {
  if (!show) return null;

  const isCreate = mode === "create";
  const modalTitle = title || (isCreate ? createTitle : editTitle);
  const defaultSubmitLabel = isCreate ? "Thêm mới" : "Lưu thay đổi";

  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(e);
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size={size}
      centered={centered}
      dialogClassName="edit-modal-dialog"
    >
      <Form onSubmit={handleFormSubmit}>
        {/* Modal Header */}
        <Modal.Header closeButton className="edit-modal-header">
          <Modal.Title className="edit-modal-title">
            <span className="edit-modal-title-icon">
              {isCreate ? (
                <PlusCircleIcon size={18} weight="bold" />
              ) : (
                <PencilSimpleIcon size={18} weight="bold" />
              )}
            </span>
            <span>{modalTitle}</span>
          </Modal.Title>
        </Modal.Header>

        {/* Modal Body */}
        <Modal.Body className="edit-modal-body">{children}</Modal.Body>

        {/* Modal Footer */}
        <Modal.Footer className="edit-modal-footer">
          <CustomButton
            variant="secondary"
            size="md"
            onClick={onHide}
            disabled={loading}
          >
            {cancelLabel}
          </CustomButton>

          {extraActions}

          <CustomButton
            variant="primary"
            size="md"
            type="submit"
            loading={loading}
            icon={FloppyDiskIcon}
          >
            {submitLabel || defaultSubmitLabel}
          </CustomButton>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default EditModal;