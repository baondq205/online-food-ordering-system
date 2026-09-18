import { Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  ReceiptIcon,
  TrendUpIcon,
  BowlFoodIcon,
  StarIcon,
  FireIcon,
} from "@phosphor-icons/react";
import { PageHeader } from "../admin/AdminComponents";
import CustomButton from "../../components/CustomButton";
import { formatVND } from "../../utils/formatUtils";
import { authApis, RESTAURANT_ENDPOINTS, STAT_ENDPOINTS } from "../../configs/Apis";
import { useEffect, useState } from "react";
import DailyOrderChart from "./DailyOrderChart";
import MonthlyRevenueChart from "./MonthlyRevenueChart";
import "./style/MerchantDashBoard.css";

export default function MerchantDashBoard() {
  const [restaurant, setRestaurant] = useState(null);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [bestSellers, setBestSellers] = useState([]);
  const [loadingBestSellers, setLoadingBestSellers] = useState(false);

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
        setTotalOrders(response?.data ?? 0);
      } catch (error) {
        console.warn("Chưa có dữ liệu tổng đơn hàng:", error);
        setTotalOrders(0);
      }
    };

    const loadRevenueData = async () => {
      try {
        const response = await authApis.get(STAT_ENDPOINTS.TOTAL_REVENUE, {
          params: {
            restaurantId: restaurant.id
          }
        });
        setTotalRevenue(response?.data ?? 0);
      } catch (error) {
        console.warn("Chưa có dữ liệu doanh thu:", error);
        setTotalRevenue(0);
      }
    };

    const loadAvgRating = async () => {
      try {
        const response = await authApis.get(STAT_ENDPOINTS.AVG_RATING(restaurant.id));
        setAvgRating(response?.data ?? 0);
      } catch (error) {
        console.warn("Chưa có đánh giá quán ăn:", error);
        setAvgRating(0);
      }
    };

    const loadBestSellers = async () => {
      setLoadingBestSellers(true);
      try {
        const response = await authApis.get(STAT_ENDPOINTS.BEST_SELLER, {
          params: {
            restaurantId: restaurant.id
          }
        });
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];
        setBestSellers(list);
      } catch (error) {
        console.warn("Chưa có dữ liệu món bán chạy:", error);
        setBestSellers([]);
      } finally {
        setLoadingBestSellers(false);
      }
    };

    loadRevenueData();

    loadTotalOrders();

    loadAvgRating();

    loadBestSellers();
  }, [restaurant?.id]);

  return (
    <div className="admin-container">
      <PageHeader
        title="Tổng quan quán ăn"
        description="Theo dõi doanh thu, số lượng đơn hàng và tình trạng thực đơn hôm nay."
      />

      <section className="dashboard-kpi-grid merchant-kpi-grid" aria-label="Chỉ số tổng quan">
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <ReceiptIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Tổng số đơn</span>
            <strong>{totalOrders}</strong>
          </div>
        </article>
        <article className="dashboard-kpi-card dashboard-kpi-card--accent">
          <div className="dashboard-kpi-icon">
            <TrendUpIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Doanh thu</span>
            <strong>{formatVND(totalRevenue)}</strong>
          </div>
        </article>
        <article className="dashboard-kpi-card">
          <div className="dashboard-kpi-icon">
            <StarIcon size={21} weight="bold" />
          </div>
          <div className="dashboard-kpi-copy">
            <span>Đánh giá</span>
            {avgRating && Number(avgRating) > 0 ? (
              <strong>
                {avgRating}
                <StarIcon size={18} weight="fill" className="text-warning d-inline ms-1" />
              </strong>
            ) : (
              <strong className="text-secondary opacity-75" style={{ fontSize: "16px", fontWeight: "600" }}>
                Chưa có
              </strong>
            )}
          </div>
        </article>
      </section>

      <Row className="g-3 mb-3">
        <Col lg={7} xl={8}>
          <DailyOrderChart restaurantId={restaurant?.id} />
        </Col>
        <Col lg={5} xl={4}>
          <Card className="p-3 border shadow-sm h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
                <FireIcon size={20} weight="fill" className="text-danger" />
                Món ăn bán chạy nhất
              </h5>
              <Button as={Link} to="/merchant/foods" variant="outline-dark" size="sm">
                Quản lý món
              </Button>
            </div>

            {loadingBestSellers ? (
              <div className="text-center py-4 my-auto">
                <div className="spinner-border spinner-border-sm text-success me-2" role="status" />
                <span className="text-muted small">Đang tải món bán chạy...</span>
              </div>
            ) : bestSellers.length === 0 ? (
              <div className="text-center py-4 my-auto text-muted small">
                <BowlFoodIcon size={36} className="mb-2 text-secondary opacity-50" />
                <p className="mb-0">Chưa ghi nhận số lượng bán cho món ăn nào.</p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2 my-auto">
                {bestSellers.map((dish, index) => {
                  const rankBadges = [
                    "bg-warning text-dark",
                    "bg-secondary-subtle text-secondary",
                    "bg-danger-subtle text-danger",
                  ];
                  const rankClass = rankBadges[index] || "bg-light text-muted border";

                  return (
                    <div
                      key={dish.name || index}
                      className="d-flex align-items-center justify-content-between p-2 rounded-2 border border-light-subtle bg-light-subtle"
                    >
                      <div className="d-flex align-items-center gap-2 overflow-hidden">
                        <span
                          className={`badge rounded-circle d-flex align-items-center justify-content-center ${rankClass}`}
                          style={{ width: "24px", height: "24px", fontSize: "11px", fontWeight: "700" }}
                        >
                          {index + 1}
                        </span>

                        <img
                          src={dish.imageUrl || "/assets/food_default-sSqp62JO.png"}
                          alt={dish.name}
                          className="rounded object-fit-cover flex-shrink-0"
                          style={{ width: "40px", height: "40px" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "/assets/food_default-sSqp62JO.png";
                          }}
                        />

                        <span className="fw-semibold text-truncate small" title={dish.name}>
                          {dish.name}
                        </span>
                      </div>

                      <div className="flex-shrink-0 ms-2 text-end">
                        <span className="badge bg-success-subtle text-success fw-bold px-2 py-1">
                          {dish.soldCount || 0} đã bán
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Row className="g-3">
        <Col md={12}>
          <MonthlyRevenueChart restaurantId={restaurant?.id} />
        </Col>
      </Row>
    </div>
  );
}
