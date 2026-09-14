import { useState } from "react";
import {
  Button,
  ButtonGroup,
  Col,
  Container,
  Row,
} from "react-bootstrap";
import {
  CheckCircleIcon,
  ClockIcon,
  UsersThreeIcon,
  WarningCircleIcon,
  CalendarBlankIcon,
  ReceiptIcon,
  StorefrontIcon,
  MotorcycleIcon,
  ChartLineUpIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { EmptyState, PageHeader, StatusBadge } from "./AdminComponents";
import DataTable from "../../components/admin/DataTable";
import { formatVND } from "../../utils/formatUtils";

export default function DashBoard() {
  const [range, setRange] = useState("7 ngày");
  const columns = [
    {
      key: "id",
      label: "Mã đơn",
      render: (v) => <strong className="mono">{v}</strong>,
    },
    { key: "customer", label: "Khách hàng" },
    { key: "restaurant", label: "Nhà hàng" },
    { key: "total", label: "Tổng tiền", render: formatVND },
    { key: "payment", label: "Thanh toán" },
    {
      key: "status",
      label: "Trạng thái",
      render: (v) => <StatusBadge>{v}</StatusBadge>,
    },
    { key: "created", label: "Tạo lúc" },
  ];
  return (
    <Container fluid className="admin-container">
      <PageHeader
        title="Tổng quan vận hành"
        description="Chưa có dữ liệu thống kê cho khoảng thời gian đã chọn."
        actions={
          <ButtonGroup className="range-control">
            {["Hôm nay", "7 ngày", "30 ngày"].map((x) => (
              <Button
                key={x}
                variant={range === x ? "dark" : "light"}
                onClick={() => setRange(x)}
              >
                {x}
              </Button>
            ))}
            <Button variant="light">
              <CalendarBlankIcon size={17} /> Tùy chỉnh
            </Button>
          </ButtonGroup>
        }
      />
      <section className="dashboard-kpi-grid" aria-label="Chỉ số tổng quan">
        <article className="dashboard-kpi-card dashboard-kpi-card--accent">
          <div className="dashboard-kpi-icon">
            <ReceiptIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tổng đơn hàng</span>
            <strong>—</strong>
            <small>Chưa có dữ liệu</small>
          </div>
          <span className="dashboard-kpi-period">{range}</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <StorefrontIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Cửa hàng hoạt động</span>
            <strong>—</strong>
            <small>Chưa có dữ liệu</small>
          </div>
          <span className="dashboard-kpi-trend">—</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <MotorcycleIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tài xế đang hoạt động</span>
            <strong>—</strong>
            <small>Chưa có dữ liệu</small>
          </div>
          <span className="dashboard-kpi-trend">—</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <UsersThreeIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Khách hàng mới</span>
            <strong>—</strong>
            <small>Chưa có dữ liệu</small>
          </div>
          <span className="dashboard-kpi-trend">—</span>
        </article>
      </section>
      <section className="dashboard-ops-strip" aria-label="Tình hình vận hành">
        <div>
          <ClockIcon size={18} />
          <span>Đang xử lý</span>
          <strong>—</strong>
          <small>Chưa có dữ liệu</small>
        </div>
        <div>
          <CheckCircleIcon size={18} />
          <span>Hoàn thành</span>
          <strong>—</strong>
          <small>Chưa có dữ liệu</small>
        </div>
        <div>
          <WarningCircleIcon size={18} />
          <span>Chờ xét duyệt</span>
          <strong>—</strong>
          <small>Chưa có dữ liệu</small>
        </div>
        <div>
          <ChartLineUpIcon size={18} />
          <span>Doanh thu thuần</span>
          <strong>—</strong>
          <small>Chưa có dữ liệu</small>
        </div>
      </section>
      <Row className="g-3 dashboard-grid">
        <Col xl={8}>
          <section className="panel revenue-panel">
            <div className="panel-heading">
              <div>
                <h2>Doanh thu và đơn hàng</h2>
                <p>Đơn vị doanh thu: triệu đồng</p>
              </div>
              <div className="legend">
                <span className="revenue-key">Doanh thu</span>
                <span className="order-key">Số đơn</span>
              </div>
            </div>
            <EmptyState
              title="Chưa có dữ liệu doanh thu"
              description="Dữ liệu sẽ hiển thị khi hệ thống ghi nhận đơn hàng."
            />
          </section>
        </Col>
        <Col xl={4}>
          <section className="panel status-panel">
            <div className="panel-heading">
              <h2>Trạng thái đơn hàng</h2>
              <Button variant="link">
                Chi tiết <CaretRightIcon size={15} />
              </Button>
            </div>
            <EmptyState
              title="Chưa có dữ liệu đơn hàng"
              description="Dữ liệu trạng thái đơn hàng sẽ hiển thị tại đây."
            />
          </section>
        </Col>
        
        <Col lg={6}>
          <section className="panel rank-panel">
            <div className="panel-heading">
              <h2>Món ăn bán chạy</h2>
              <ChartLineUpIcon size={20} />
            </div>
            <EmptyState
              title="Chưa có dữ liệu món ăn"
              description="Món ăn bán chạy sẽ hiển thị khi có đơn hàng."
            />
          </section>
        </Col>
      </Row>
      <section className="panel recent-orders">
        <div className="panel-heading">
          <div>
            <h2>Đơn hàng gần đây</h2>
            <p>Chưa có đơn hàng mới nhất trên toàn hệ thống</p>
          </div>
          <Button variant="link" href="/admin/orders">
            Xem tất cả <CaretRightIcon size={15} />
          </Button>
        </div>
        <DataTable
          columns={columns}
          emptyText="Chưa có đơn hàng để hiển thị."
        />
      </section>
    </Container>
  );
}

export function OrderSummary({ order }) {
  if (!order) return null;
  return (
    <div className="order-detail">
      <StatusBadge>{order.status}</StatusBadge>
      <dl>
        <div>
          <dt>Khách hàng</dt>
          <dd>
            {order.customer}
            {order.phone && <small>{order.phone}</small>}
          </dd>
        </div>
        <div>
          <dt>Nhà hàng</dt>
          <dd>{order.restaurant}</dd>
        </div>
        {order.payment && (
          <div>
            <dt>Thanh toán</dt>
            <dd>{order.payment}</dd>
          </div>
        )}
        {order.created && (
          <div>
            <dt>Thời gian tạo</dt>
            <dd>{order.created}</dd>
          </div>
        )}
      </dl>
      <div className="order-detail-total">
        <span>Tổng thanh toán</span>
        <strong>{formatVND(order.total)}</strong>
      </div>
    </div>
  );
}
