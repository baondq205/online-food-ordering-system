import React from "react";
import { Spinner } from "react-bootstrap";

const VARIANT_STYLES = {
  primary: {
    backgroundColor: "#df451d",
    borderColor: "#df451d",
    color: "#ffffff",
  },
  secondary: {
    backgroundColor: "#f4f3f1",
    borderColor: "#e6e2df",
    color: "#2f2d2b",
  },
  danger: {
    backgroundColor: "#dc2626",
    borderColor: "#dc2626",
    color: "#ffffff",
  },
  warning: {
    backgroundColor: "#d97706",
    borderColor: "#d97706",
    color: "#ffffff",
  },
  success: {
    backgroundColor: "#16a34a",
    borderColor: "#16a34a",
    color: "#ffffff",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "#e6e2df",
    color: "#2f2d2b",
  },
};

const SIZE_STYLES = {
  sm: { padding: "6px 12px", fontSize: "13px" },
  md: { padding: "10px 16px", fontSize: "14px" },
  lg: { padding: "12px 22px", fontSize: "16px" },
};

function CustomButton({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon,
  className = "",
  style = {},
  type = "button",
  onClick,
  ...props
}) {
  const variantStyle = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const sizeStyle = SIZE_STYLES[size] || SIZE_STYLES.md;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`custom-btn d-inline-flex align-items-center justify-content-center gap-2 border fw-semibold ${className}`}
      style={{
        borderRadius: "10px",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled ? 0.65 : 1,
        transition: "all 0.2s ease-in-out",
        boxShadow:
          variant === "primary" ? "0 2px 6px rgba(223, 69, 29, 0.2)" : "none",
        ...variantStyle,
        ...sizeStyle,
        ...style,
      }}
      {...props}
    >
      {loading ? (
        <Spinner
          animation="border"
          size="sm"
          role="status"
          aria-hidden="true"
        />
      ) : Icon ? (
        <Icon size={18} weight="bold" />
      ) : null}
      {children}
    </button>
  );
}

export default CustomButton;
