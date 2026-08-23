import React from "react";
import { Modal } from "react-bootstrap";
import {
  QuestionIcon,
  InfoIcon,
  CheckCircleIcon,
  WarningCircleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import CustomButton from "./CustomButton";

const VARIANT_CONFIGS = {
  danger: {
    icon: TrashIcon,
    iconBg: "#fee2e2",
    iconColor: "#dc2626",
  },
  warning: {
    icon: WarningCircleIcon,
    iconBg: "#fef3c7",
    iconColor: "#d97706",
  },
  success: {
    icon: CheckCircleIcon,
    iconBg: "#dcfce7",
    iconColor: "#16a34a",
  },
  info: {
    icon: InfoIcon,
    iconBg: "#e0f2fe",
    iconColor: "#0284c7",
  },
  primary: {
    icon: QuestionIcon,
    iconBg: "var(--color-primary-light, #dcfce7)",
    iconColor: "var(--color-primary, #16a34a)",
  },
};

function ConfirmModal({
  show = false,
  onHide,
  onConfirm,
  title = "Xác nhận hành động",
  message = "Bạn có chắc chắn muốn thực hiện hành động này không? Thao tác này không thể hoàn tác.",
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  variant = "danger",
  loading = false,
  icon: CustomIcon,
  children,
}) {
  const config = VARIANT_CONFIGS[variant] || VARIANT_CONFIGS.primary;
  const IconComponent = CustomIcon || config.icon;

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
  };

  return (
    <Modal
      show={show}
      onHide={loading ? undefined : onHide}
      centered
      backdrop={loading ? "static" : true}
      className="confirm-modal"
    >
      <Modal.Body className="p-4 text-center">
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
          style={{
            width: "64px",
            height: "64px",
            backgroundColor: config.iconBg,
            color: config.iconColor,
            transition: "transform 0.2s ease-in-out",
          }}
        >
          <IconComponent size={32} weight="bold" />
        </div>

        <h5 className="fw-bold mb-2 text-dark fs-5">{title}</h5>

        {children ? (
          <div className="text-secondary mb-4 small">{children}</div>
        ) : (
          <p className="text-secondary mb-4 small lh-base px-2">{message}</p>
        )}

        <div className="d-flex gap-2 justify-content-center">
          <CustomButton
            variant="secondary"
            onClick={onHide}
            disabled={loading}
          >
            {cancelText}
          </CustomButton>

          <CustomButton
            variant={variant}
            onClick={handleConfirm}
            loading={loading}
          >
            {confirmText}
          </CustomButton>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ConfirmModal;
