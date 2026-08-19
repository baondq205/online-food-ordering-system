import React from "react";
import { Spinner } from "react-bootstrap";

const VARIANT_STYLES = {
  primary: {
    backgroundColor: "var(--color-primary, #16A34A)",
    borderColor: "var(--color-primary, #16A34A)",
    color: "var(--color-text-inverse, #ffffff)",
  },
  secondary: {
    backgroundColor: "var(--color-bg-secondary, #f4f3f1)",
    borderColor: "var(--color-border, #e6e2df)",
    color: "var(--color-text, #111827)",
  },
  danger: {
    backgroundColor: "var(--color-error, #dc2626)",
    borderColor: "var(--color-error, #dc2626)",
    color: "#ffffff",
  },
  warning: {
    backgroundColor: "var(--color-warning, #d97706)",
    borderColor: "var(--color-warning, #d97706)",
    color: "#ffffff",
  },
  success: {
    backgroundColor: "var(--color-success, #16a34a)",
    borderColor: "var(--color-success, #16a34a)",
    color: "#ffffff",
  },
  outline: {
    backgroundColor: "transparent",
    borderColor: "var(--color-border, #e6e2df)",
    color: "var(--color-text, #111827)",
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
        borderRadius: "12px",
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled ? 0.65 : 1,
        transition: "all 0.2s ease-in-out",
        boxShadow:
          variant === "primary" ? "0 2px 6px rgba(22, 163, 74, 0.2)" : "none",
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
