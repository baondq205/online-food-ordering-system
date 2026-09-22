import { Form, Modal } from "react-bootstrap";
import {
  CurrencyCircleDollarIcon,
  PercentIcon,
  TagIcon,
} from "@phosphor-icons/react";
import CustomButton from "../CustomButton";
import "./style/DiscountModal.css";

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(price) || 0);

function DiscountModal({
  show,
  dish,
  form,
  error,
  loading,
  onChange,
  onHide,
  onSubmit,
}) {
  if (!show || !dish) return null;

  const price = Number(dish.price) || 0;
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="md"
      dialogClassName="discount-modal-dialog"
    >
      <Form onSubmit={onSubmit} noValidate>
        <Modal.Header closeButton className="discount-modal-header">
          <Modal.Title className="discount-modal-title">
            <span className="discount-modal-title-icon">
              <PercentIcon size={19} weight="bold" />
            </span>
            <span>Cập nhật giảm giá</span>
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="discount-modal-body">
          <div className="discount-dish-summary">
            <div className="discount-dish-icon" aria-hidden="true">
              <TagIcon size={20} weight="duotone" />
            </div>
            <div className="discount-dish-info">
              <span className="discount-dish-name">{dish.name}</span>
              <span className="discount-dish-price">
                Giá gốc: {formatPrice(price)}
              </span>
            </div>
          </div>

          <div className="discount-toggle-row">
            <div>
              <Form.Label htmlFor="dish-discount-switch" className="mb-1">
                Áp dụng giảm giá
              </Form.Label>
              <p className="discount-helper mb-0">
                Tắt tùy chọn này để đưa món về giá bán ban đầu.
              </p>
            </div>
            <Form.Check
              type="switch"
              id="dish-discount-switch"
              checked={form.isDiscount}
              onChange={(event) =>
                onChange({ ...form, isDiscount: event.target.checked })
              }
              aria-label="Áp dụng giảm giá cho món ăn"
              className="discount-switch"
            />
          </div>

          <Form.Group className="discount-field-group">
            <Form.Label htmlFor="dish-discount-amount">
              Số tiền giảm (VND)
            </Form.Label>
            <div
              className={`discount-input-wrap ${error ? "is-invalid" : ""} ${!form.isDiscount ? "is-disabled" : ""}`}
            >
              <span className="discount-input-icon" aria-hidden="true">
                <CurrencyCircleDollarIcon size={20} weight="bold" />
              </span>
              <Form.Control
                id="dish-discount-amount"
                type="number"
                min="1"
                max={price}
                step="1000"
                inputMode="numeric"
                value={form.discountAmount}
                disabled={!form.isDiscount}
                isInvalid={Boolean(error)}
                onChange={(event) =>
                  onChange({ ...form, discountAmount: event.target.value })
                }
                placeholder="Ví dụ: 10000"
                aria-describedby="dish-discount-help"
              />
              <span className="discount-input-suffix">đ</span>
            </div>
            <div id="dish-discount-help" className="discount-field-help">
              Nhập số tiền lớn hơn 0 và không vượt quá {formatPrice(price)}.
            </div>
            {error && <div className="discount-error-text">{error}</div>}
          </Form.Group>

        </Modal.Body>

        <Modal.Footer className="discount-modal-footer">
          <CustomButton
            variant="secondary"
            size="md"
            onClick={onHide}
            disabled={loading}
          >
            Hủy
          </CustomButton>
          <CustomButton
            variant="primary"
            size="md"
            type="submit"
            loading={loading}
            icon={PercentIcon}
          >
            Lưu giảm giá
          </CustomButton>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default DiscountModal;
