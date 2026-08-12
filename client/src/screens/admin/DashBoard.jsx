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
  Receipt,
  Storefront,
  Motorcycle,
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
      <section className="primary-metrics">
        <div className="revenue-metric">
          <span>Doanh thu thuần</span>
          <strong>1,84 tỷ</strong>
          <p>
            <ArrowUpRight size={16} /> Tăng 12,6% so với 7 ngày trước
          </p>
        </div>
        <div className="orders-metric">
          <Receipt size={26} />
          <div>
            <span>Tổng đơn hàng</span>
            <strong>8.462</strong>
          </div>
          <small>1.209 đơn/ngày</small>
        </div>
        <div className="completion-metric">
          <span>Tỷ lệ hoàn thành</span>
          <strong>94,2%</strong>
          <small>7.972 đơn giao thành công</small>
        </div>
      </section>
      <section className="compact-metrics">
        <div>
          <span>Đang xử lý</span>
          <strong>186</strong>
          <small>32 đơn quá 15 phút</small>
        </div>
        <div>
          <span>Khách hàng mới</span>
          <strong>724</strong>
          <small>Trong {range.toLowerCase()}</small>
        </div>
        <div>
          <Storefront size={19} />
          <span>Nhà hàng hoạt động</span>
          <strong>386</strong>
        </div>
        <div>
          <Motorcycle size={19} />
          <span>Shipper đang giao</span>
          <strong>214</strong>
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
