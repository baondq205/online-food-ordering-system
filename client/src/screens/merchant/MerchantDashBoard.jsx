import { useState } from "react";
import { Row, Col, Card, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import {
  BowlFood,
  Receipt,
  TrendUp,
  Star,
  PlusCircleIcon,
  Storefront,
} from "@phosphor-icons/react";
import { PageHeader } from "../admin/AdminComponents";
import CustomButton from "../../components/CustomButton";
import { formatVND } from "../admin/mockData";

export default function MerchantDashBoard() {
  return (
    <div className="admin-container">
      <PageHeader
        title="Tổng quan quán ăn"
        description="Theo dõi doanh thu, số lượng đơn hàng và tình trạng thực đơn hôm nay."
        actions={
          <CustomButton as={Link} to="/merchant/foods">
            <BowlFood size={18} weight="bold" />
            Quản lý thực đơn
          </CustomButton>
        }
      />

      {/* Primary Metrics */}
      <div className="primary-metrics mb-4">
        <div className="revenue-metric">
          <span>Doanh thu hôm nay</span>
          <strong>{formatVND(3450000)}</strong>
          <p>
            <TrendUp size={14} weight="bold" /> +14.2% so với hôm qua
          </p>
        </div>
        <div className="orders-metric">
          <Receipt size={32} weight="duotone" />
          <strong>48</strong>
          <span>Đơn hàng hôm nay</span>
          <small>42 đã giao thành công</small>
        </div>
        <div className="completion-metric">
          <span>Đánh giá trung bình</span>
          <strong className="text-warning">
            4.8 <Star size={20} weight="fill" className="text-warning d-inline ms-1" />
          </strong>
          <small>Dựa trên 126 lượt đánh giá</small>
        </div>
      </div>

      {/* Quick Access Card */}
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
