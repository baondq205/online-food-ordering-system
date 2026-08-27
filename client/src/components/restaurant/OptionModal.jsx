import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button, Form, Image, Modal } from "react-bootstrap";

function OptionModal({ dish, show, onHide, onConfirm }) {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (show) {
      setQuantity(1);
      setNote("");
    }
  }, [show, dish]);

  if (!dish) return null;

  const handleIncrease = () => setQuantity((prev) => prev + 1);
  const handleDecrease = () => setQuantity((prev) => (prev > 1 ? prev - 1 : 1));

  const handleConfirm = () => {
    onConfirm(dish, quantity, note);
  };

  const formatVND = (price) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price || 0);

  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title className="fs-5 fw-bold">Tùy chọn món ăn</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="d-flex gap-3 align-items-center mb-3">
          <Image
            src={dish.imageUrl}
            alt={dish.name}
            rounded
            style={{ width: "80px", height: "80px", objectFit: "cover" }}
          />

          <div>
            <h6 className="fw-bold mb-1">{dish?.name}</h6>
            <p className="text-danger fw-semibold mb-0">
              {formatVND(dish?.price)}
            </p>
          </div>
        </div>
        <Form.Group className="mb-3">
          <Form.Label className="fw-semibold small">
            Ghi chú cho quán
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            placeholder="Ví dụ: Ít cay, không hành, để đá riêng..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Form.Group>
        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
          <span className="fw-semibold">Số lượng:</span>
          <div className="d-flex align-items-center gap-2">
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={handleDecrease}
              disabled={quantity <= 1}
            >
              <MinusIcon size={14} weight="bold" />
            </Button>
            <span className="fw-bold px-2">{quantity}</span>
            <Button
              variant="outline-secondary"
              size="sm"
              onClick={handleIncrease}
            >
              <PlusIcon size={14} weight="bold" />
            </Button>
          </div>
        </div>
      </Modal.Body>
      <Modal.Footer className="d-flex justify-content-between">
        <div>
          <span className="text-muted small">Tổng cộng: </span>
          <span className="fw-bold text-danger">{formatVND(dish.price * quantity)}</span>
        </div>
        <div className="d-flex gap-2">
          <Button variant="secondary" onClick={onHide}>
            Hủy
          </Button>
          <Button variant="success" onClick={handleConfirm}>
            Thêm vào giỏ
          </Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
export default OptionModal;
