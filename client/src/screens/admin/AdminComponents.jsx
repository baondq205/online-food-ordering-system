import { useState } from "react";
import {Alert,Badge,Button,Form,Modal,Offcanvas,Pagination,Table,} from "react-bootstrap";
import {
  MagnifyingGlass,
  SlidersHorizontal,
  ArrowClockwise,
  Eye,
  Plus,
} from "@phosphor-icons/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";

export function PageHeader({ title, description, actions }) {
  return (
    <div className="admin-page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Tìm kiếm" }) {
  return (
    <div className="admin-search">
      <MagnifyingGlassIcon size={18}/>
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



export function DataTable({
  columns,
  rows,
  onView,
  emptyText = "Không tìm thấy dữ liệu phù hợp.",
}) {
  if (!rows.length)
    return <EmptyState title="Không có dữ liệu" description={emptyText} />;
  return (
    <div className="data-table-wrap">
      <Table responsive hover className="admin-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {onView && (
              <th>
                <span className="visually-hidden">Thao tác</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td key={c.key}>
                  {c.render ? c.render(row[c.key], row) : row[c.key]}
                </td>
              ))}
              {onView && (
                <td className="table-action">
                  <Button
                    variant="light"
                    size="sm"
                    onClick={() => onView(row)}
                    aria-label={`Xem chi tiết ${row.id}`}
                  >
                    <Eye size={17} />
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export function TablePagination({ page = 1, numbers, text }) {
  return (
    <div className="table-pagination">
      <span>Tổng số {numbers} {text}</span>
      <Pagination size="sm">
        <Pagination.Prev disabled />
        <Pagination.Item active>{page}</Pagination.Item>
        <Pagination.Item>2</Pagination.Item>
        <Pagination.Item>3</Pagination.Item>
        <Pagination.Next />
      </Pagination>
    </div>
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

export function DetailDrawer({ show, onHide, title, children }) {
  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="end"
      className="detail-drawer"
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{title}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body>{children}</Offcanvas.Body>
    </Offcanvas>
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

export function AddButton({ children = "Tạo mới", onClick }) {
  return (
    <Button
      className="resource-create-button"
      variant="dark"
      type="button"
      onClick={onClick}
    >
      <Plus size={18} weight="bold" aria-hidden="true" />
      {children}
    </Button>
  );
}
