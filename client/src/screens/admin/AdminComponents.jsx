import { useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Form,
  Modal,
  Offcanvas,
  Pagination,
  Table,
} from "react-bootstrap";
import {
  MagnifyingGlass,
  SlidersHorizontal,
  ArrowClockwise,
  Eye,
  Plus,
  PlusCircleIcon,
} from "@phosphor-icons/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import CustomButton from "../../components/CustomButton";

export function PageHeader({ title, description, subtitle, actions }) {
  const desc = description || subtitle;
  return (
    <div className="admin-page-heading">
      <div>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Tìm kiếm" }) {
  return (
    <div className="admin-search">
      <MagnifyingGlassIcon size={18} />
      <Form.Control
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export function StatusBadge({ children }) {
  const neutral = [
    "Hoàn thành",
    "Hoạt động",
    "Đang hoạt động",
    "Đã xác minh",
    "Sẵn sàng",
  ].includes(children);
  const attention = [
    "Chờ xác nhận",
    "Chờ duyệt",
    "Đang chuẩn bị",
    "Chờ giao hàng",
  ].includes(children);
  const danger = ["Đã hủy", "Tạm khóa", "Đã từ chối"].includes(children);
  return (
    <Badge
      className={`status-badge ${neutral ? "is-positive" : attention ? "is-attention" : danger ? "is-danger" : "is-active"}`}
    >
      {children}
    </Badge>
  );
}

export function EmptyState({ title = "Chưa có dữ liệu", description }) {
  return (
    <div className="state-panel">
      <div className="state-icon">
        <MagnifyingGlass size={24} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="skeleton-list" aria-label="Đang tải dữ liệu">
      {[1, 2, 3, 4].map((i) => (
        <span key={i} />
      ))}
    </div>
  );
}

export function ErrorState({ onRetry }) {
  return (
    <Alert variant="danger" className="error-state">
      <strong>Không thể tải dữ liệu.</strong> Kiểm tra kết nối và thử lại.{" "}
      <Button size="sm" variant="outline-danger" onClick={onRetry}>
        Thử lại
      </Button>
    </Alert>
  );
}

export function ReasonDialog({
  show,
  onHide,
  title = "Xác nhận thao tác",
  onConfirm,
}) {
  const [reason, setReason] = useState("");
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form.Group>
          <Form.Label>Lý do</Form.Label>
          <Form.Control
            as="textarea"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Nhập lý do để tiếp tục"
          />
          <Form.Text>Lý do sẽ được lưu trong lịch sử xử lý.</Form.Text>
        </Form.Group>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onHide}>
          Hủy
        </Button>
        <Button
          variant="danger"
          disabled={!reason.trim()}
          onClick={() => {
            onConfirm?.(reason);
            setReason("");
            onHide();
          }}
        >
          Xác nhận
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export function AddButton({ onClick }) {
  return (
    <CustomButton onClick={onClick}>
      <PlusCircleIcon size={18} weight="bold" aria-hidden="true" />
      Tạo mới
    </CustomButton>
  );
}
