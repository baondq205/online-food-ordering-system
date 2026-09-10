import { useState } from "react";
import {
  Button,
  ButtonGroup,
  Col,
  Container,
  Row,
  Table,
} from "react-bootstrap";
import {
  ArrowUpRight,
  CalendarBlank,
  CaretRight,
  ChartLineUp,
  CheckCircleIcon,
  ClockIcon,
  Receipt,
  Storefront,
  Motorcycle,
  UsersThreeIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { PageHeader, StatusBadge } from "./AdminComponents";
import { formatVND, orders } from "./mockData";
import DataTable from "../../components/admin/DataTable";
import DetailDrawer from "../../components/admin/DetailDrawer";

const revenuePoints = [44, 58, 51, 74, 68, 91, 83];
const orderStates = [
  ["Hoàn thành", 68],
  ["Đang xử lý", 19],
  ["Đang giao", 9],
  ["Đã hủy", 4],
];
const restaurantRanks = [
  ["Bếp Nhà Mộc", "186,4 tr", "1.284 đơn"],
  ["Cơm Tấm Sài Gòn 68", "127,8 tr", "947 đơn"],
  ["Gà Rán Seoul", "98,4 tr", "612 đơn"],
];

export default function DashBoard() {
  const [range, setRange] = useState("7 ngày");
  const [selected, setSelected] = useState(null);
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
        description="Dữ liệu cập nhật lúc 14:35, ngày 05/08/2026."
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
              <CalendarBlank size={17} /> Tùy chỉnh
            </Button>
          </ButtonGroup>
        }
      />
      <section className="dashboard-kpi-grid" aria-label="Chỉ số tổng quan">
        <article className="dashboard-kpi-card dashboard-kpi-card--accent">
          <div className="dashboard-kpi-icon">
            <Receipt size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tổng đơn hàng</span>
            <strong>8.462</strong>
            <small><ArrowUpRight size={14} /> 12,6% so với kỳ trước</small>
          </div>
          <span className="dashboard-kpi-period">{range}</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <Storefront size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Cửa hàng hoạt động</span>
            <strong>386</strong>
            <small>42 cửa hàng đang mở</small>
          </div>
          <span className="dashboard-kpi-trend">91%</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <Motorcycle size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tài xế đang hoạt động</span>
            <strong>214</strong>
            <small>68 tài xế đang giao hàng</small>
          </div>
          <span className="dashboard-kpi-trend">+18</span>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <UsersThreeIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Khách hàng mới</span>
            <strong>724</strong>
            <small>Trong {range.toLowerCase()}</small>
          </div>
          <span className="dashboard-kpi-trend">+8,4%</span>
        </article>
      </section>
      <section className="dashboard-ops-strip" aria-label="Tình hình vận hành">
        <div>
          <ClockIcon size={18} />
          <span>Đang xử lý</span>
          <strong>186</strong>
          <small>32 đơn quá 15 phút</small>
        </div>
        <div>
          <CheckCircleIcon size={18} />
          <span>Hoàn thành</span>
          <strong>7.972</strong>
          <small>Tỷ lệ 94,2%</small>
        </div>
        <div>
          <WarningCircleIcon size={18} />
          <span>Chờ xét duyệt</span>
          <strong>24</strong>
          <small>12 shipper, 12 cửa hàng</small>
        </div>
        <div>
          <ChartLineUp size={18} />
          <span>Doanh thu thuần</span>
          <strong>1,84 tỷ</strong>
          <small>Tăng 12,6% so với kỳ trước</small>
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
            <div
              className="revenue-chart"
              aria-label="Biểu đồ doanh thu 7 ngày"
            >
              {revenuePoints.map((v, i) => (
                <div className="chart-column" key={i}>
                  <span
                    className="order-line"
                    style={{ bottom: `${v * 0.72}%` }}
                  />
                  <i style={{ height: `${v}%` }} />
                  <small>{["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]}</small>
                </div>
              ))}
            </div>
          </section>
        </Col>
        <Col xl={4}>
          <section className="panel status-panel">
            <div className="panel-heading">
              <h2>Trạng thái đơn hàng</h2>
              <Button variant="link">
                Chi tiết <CaretRight size={15} />
              </Button>
            </div>
            <div className="status-total">
              <strong>8.462</strong>
              <span>đơn hàng</span>
            </div>
            <div className="distribution-bar">
              {orderStates.map(([n, v]) => (
                <i key={n} style={{ width: `${v}%` }} />
              ))}
            </div>
            <div className="status-legend">
              {orderStates.map(([n, v]) => (
                <div key={n}>
                  <span>{n}</span>
                  <strong>{v}%</strong>
                </div>
              ))}
            </div>
          </section>
        </Col>
        <Col lg={6}>
          <section className="panel rank-panel">
            <div className="panel-heading">
              <h2>Nhà hàng dẫn đầu doanh thu</h2>
              <Storefront size={20} />
            </div>
            {restaurantRanks.map((r, i) => (
              <div className="rank-row" key={r[0]}>
                <span>{i + 1}</span>
                <div>
                  <strong>{r[0]}</strong>
                  <small>{r[2]}</small>
                </div>
                <b>{r[1]}</b>
              </div>
            ))}
          </section>
        </Col>
        <Col lg={6}>
          <section className="panel rank-panel">
            <div className="panel-heading">
              <h2>Món ăn bán chạy</h2>
              <ChartLineUp size={20} />
            </div>
            {[
              ["Cơm gà nướng thảo mộc", "Bếp Nhà Mộc", "684 suất"],
              ["Phở bò tái truyền thống", "Phở Bốn Mùa", "591 suất"],
              ["Gà sốt cay Hàn Quốc", "Gà Rán Seoul", "472 suất"],
            ].map((r, i) => (
              <div className="rank-row" key={r[0]}>
                <span>{i + 1}</span>
                <div>
                  <strong>{r[0]}</strong>
                  <small>{r[1]}</small>
                </div>
                <b>{r[2]}</b>
              </div>
            ))}
          </section>
        </Col>
      </Row>
      <section className="panel recent-orders">
        <div className="panel-heading">
          <div>
            <h2>Đơn hàng gần đây</h2>
            <p>Các đơn mới nhất trên toàn hệ thống</p>
          </div>
          <Button variant="link" href="/admin/orders">
            Xem tất cả <CaretRight size={15} />
          </Button>
        </div>
        <DataTable
          columns={columns}
          rows={orders.slice(0, 5)}
          onView={setSelected}
        />
      </section>
      <DetailDrawer
        show={!!selected}
        onHide={() => setSelected(null)}
        title={`Đơn ${selected?.id || ""}`}
      >
        <OrderSummary order={selected} />
      </DetailDrawer>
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
            <small>{order.phone}</small>
          </dd>
        </div>
        <div>
          <dt>Địa chỉ giao hàng</dt>
          <dd>24 Nguyễn Khang, Cầu Giấy, Hà Nội</dd>
        </div>
        <div>
          <dt>Nhà hàng</dt>
          <dd>{order.restaurant}</dd>
        </div>
        <div>
          <dt>Shipper phụ trách</dt>
          <dd>Trần Đức Mạnh - 0977 218 406</dd>
        </div>
      </dl>
      <h3>Chi tiết món</h3>
      <Table size="sm">
        <tbody>
          <tr>
            <td>2 x Cơm gà nướng</td>
            <td>{formatVND(118000)}</td>
          </tr>
          <tr>
            <td>1 x Salad rau mùa</td>
            <td>{formatVND(69000)}</td>
          </tr>
          <tr>
            <td>Phí giao hàng</td>
            <td>{formatVND(22000)}</td>
          </tr>
          <tr>
            <td>Khuyến mãi</td>
            <td>-{formatVND(18000)}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th>Tổng thanh toán</th>
            <th>{formatVND(order.total)}</th>
          </tr>
        </tfoot>
      </Table>
      <h3>Tiến trình</h3>
      <ol className="order-timeline">
        <li className="done">
          <strong>Đã xác nhận</strong>
          <span>14:34</span>
        </li>
        <li className="done">
          <strong>Đang chuẩn bị</strong>
          <span>14:39</span>
        </li>
        <li>
          <strong>Đang giao</strong>
          <span>14:58</span>
        </li>
      </ol>
    </div>
  );
}
