import { useMemo, useState } from "react";
import { Button, Form, Modal, Spinner } from "react-bootstrap";
import { PackageIcon } from "@phosphor-icons/react";

const initialForm = { name: "", price: "", items: [] };

const createInitialForm = (combo) =>
  combo
    ? {
        name: combo.name || "",
        price: combo.price || "",
        items: (combo.items || []).map((item) => ({
          dishId: item.dishId || item.dish?.id,
          quantity: item.quantity || 1,
        })),
      }
    : initialForm;

function ComboModal({ show, combo, dishes, loading, onHide, onSubmit }) {
  const [form, setForm] = useState(() => createInitialForm(combo));
  const [error, setError] = useState("");

  const selectedIds = useMemo(
    () => new Set(form.items.map((item) => String(item.dishId))),
    [form.items],
  );

  const toggleDish = (dishId) => {
    setError("");
    setForm((current) => ({
      ...current,
      items: current.items.some((item) => String(item.dishId) === String(dishId))
        ? current.items.filter((item) => String(item.dishId) !== String(dishId))
        : [...current.items, { dishId, quantity: 1 }],
    }));
  };

  const updateQuantity = (dishId, quantity) => {
    const normalizedQuantity = Math.max(1, Number(quantity) || 1);
    setForm((current) => ({
      ...current,
      items: current.items.map((item) =>
        String(item.dishId) === String(dishId)
          ? { ...item, quantity: normalizedQuantity }
          : item,
      ),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("Vui lòng nhập tên combo.");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setError("Giá combo phải lớn hơn 0.");
      return;
    }
    if (form.items.length < 2) {
      setError("Vui lòng chọn ít nhất 2 món cho combo.");
      return;
    }
    onSubmit?.({
      name: form.name.trim(),
      price: Number(form.price),
      items: form.items,
    });
  };

  return (
    <Modal show={show} onHide={loading ? undefined : onHide} centered size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!loading}>
          <Modal.Title className="d-flex align-items-center gap-2 fs-5 fw-bold">
            <PackageIcon size={22} weight="duotone" className="text-success" />
            {combo ? "Chỉnh sửa combo" : "Tạo combo mới"}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div className="row g-3 mb-3">
            <div className="col-md-7">
              <Form.Label className="fw-semibold">Tên combo</Form.Label>
              <Form.Control
                value={form.name}
                maxLength={200}
                placeholder="Ví dụ: Combo bữa trưa tiết kiệm"
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
              />
            </div>
            <div className="col-md-5">
              <Form.Label className="fw-semibold">Giá combo (VNĐ)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                step="1"
                value={form.price}
                placeholder="99000"
                onChange={(event) =>
                  setForm((current) => ({ ...current, price: event.target.value }))
                }
              />
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-2">
            <Form.Label className="fw-semibold mb-0">Chọn món trong combo</Form.Label>
            <span className="small text-muted">Đã chọn {form.items.length} món</span>
          </div>

          <div className="combo-modal-dish-list">
            {dishes.length === 0 ? (
              <div className="text-center text-muted small py-4">
                Quán chưa có món ăn để tạo combo.
              </div>
            ) : (
              dishes.map((dish) => {
                const isSelected = selectedIds.has(String(dish.id));
                const selectedItem = form.items.find(
                  (item) => String(item.dishId) === String(dish.id),
                );
                return (
                  <div
                    key={dish.id}
                    className={`combo-modal-dish ${isSelected ? "selected" : ""}`}
                  >
                    <Form.Check
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleDish(dish.id)}
                      aria-label={`Chọn ${dish.name}`}
                    />
                    <img src={dish.imageUrl} alt="" className="combo-modal-dish-image" />
                    <div className="combo-modal-dish-info">
                      <strong>{dish.name}</strong>
                      <span>{Number(dish.price || 0).toLocaleString("vi-VN")} đ</span>
                    </div>
                    {isSelected && (
                      <Form.Control
                        type="number"
                        min="1"
                        max="99"
                        className="combo-modal-quantity"
                        value={selectedItem?.quantity || 1}
                        onChange={(event) => updateQuantity(dish.id, event.target.value)}
                        aria-label={`Số lượng ${dish.name}`}
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>

          {error && <div className="text-danger small fw-semibold mt-3">{error}</div>}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={loading}>
            Hủy
          </Button>
          <Button variant="success" type="submit" disabled={loading || dishes.length < 2}>
            {loading && <Spinner animation="border" size="sm" className="me-2" />}
            {combo ? "Lưu thay đổi" : "Tạo combo"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default ComboModal;
