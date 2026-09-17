import { Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  ReceiptIcon,
  TrendUpIcon,
  BowlFoodIcon,
  StarIcon,
} from "@phosphor-icons/react";
import { PageHeader } from "../admin/AdminComponents";
import CustomButton from "../../components/CustomButton";
import { formatVND } from "../../utils/formatUtils";
import { authApis, RESTAURANT_ENDPOINTS, STAT_ENDPOINTS } from "../../configs/Apis";
import { useEffect, useState } from "react";

export default function MerchantDashBoard() {
  const [restaurant, setRestaurant] = useState(null);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgRating, setAvgRating] = useState(0);

  useEffect(() => {
    const loadRestaurantData = async () => {
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.INFO);
        setRestaurant(response.data);
      } catch (error) {
        console.error("Error fetching restaurant data:", error);
      }
    };

    loadRestaurantData();
  }, []);

  useEffect(() => {
    if (!restaurant?.id) {
      return;
    }

    const loadTotalOrders = async () => {
      try {
        const response = await authApis.get(STAT_ENDPOINTS.TOTAL_ORDERS, {
          params: {
            restaurantId: restaurant.id
          }
        });
        setTotalOrders(response.data);
        console.log("Total orders fetched:", response.data);
      } catch (error) {
        console.error("Error fetching total orders:", error);
      }
    };

    const loadRevenueData = async () => {
      try {
        const response = await authApis.get(STAT_ENDPOINTS.TOTAL_REVENUE, {
          params: {
            restaurantId: restaurant.id
          }
        });
        console.log("Total revenue fetched:", response.data);
        setTotalRevenue(response.data)
      } catch (error) {
        console.error("Error fetching total revenue:", error);
      }
    };

    const loadAvgRating = async () => {
      try {
        const response = await authApis.get(STAT_ENDPOINTS.AVG_RATING(restaurant.id));
        setAvgRating(response.data);
      } catch (error) {
        console.error("Lỗi tải đánh giá quán ăn");
      }
    };

    loadRevenueData();

    loadTotalOrders();

    loadAvgRating();
  }, [restaurant?.id]);

  return (
    <div className="admin-container">
      <PageHeader
        title="Tổng quan quán ăn"
        description="Theo dõi doanh thu, số lượng đơn hàng và tình trạng thực đơn hôm nay."
      />

      <section className="dashboard-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} aria-label="Chỉ số tổng quan">
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <ReceiptIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tổng số đơn</span>
            <strong>{totalOrders}</strong>
            <small>Tất cả đơn hàng</small>
          </div>
        </article>
        <article className="dashboard-kpi-card dashboard-kpi-card--accent">
          <div className="dashboard-kpi-icon">
            <TrendUpIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Doanh thu</span>
            <strong>{formatVND(totalRevenue)}</strong>
            <small>Tổng doanh thu</small>
          </div>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <StarIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Đánh giá</span>
            <strong>{avgRating}<StarIcon size={18} weight="fill" className="text-warning d-inline ms-1" /></strong>
            <small>Dựa trên 126 lượt đánh giá</small>
          </div>
        </article>
      </section>

      <Row className="g-3">
        <Col md={6}>
          <Card className="p-3 border shadow-sm h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Thực đơn nhà hàng</h5>
              <Button as={Link} to="/merchant/foods" variant="outline-dark" size="sm">
                Xem tất cả món
              </Button>
            </div>
            <p className="text-muted small">
              Thêm món mới, cập nhật giá và thay đổi trạng thái Còn món / Tạm hết cho khách hàng.
            </p>
            <div className="d-flex gap-2 mt-auto">
              <Button as={Link} to="/merchant/foods" variant="primary" size="sm">
                + Thêm món ăn mới
              </Button>
            </div>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="p-3 border shadow-sm h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Trạng thái quán ăn</h5>
              <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                ● Đang mở cửa đón khách
              </span>
            </div>
            <p className="text-muted small">
              Quán của bạn đang hiển thị trên ứng dụng và sẵn sàng nhận đơn đặt hàng trực tuyến.
            </p>
            <div className="d-flex gap-2 mt-auto">
              <Button as={Link} to="/merchant/restaurant" variant="outline-secondary" size="sm">
                Cài đặt giờ hoạt động
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
