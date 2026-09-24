import { Button, Col, Container, Row, Spinner } from "react-bootstrap";
import { ForkKnifeIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { useNavigate } from "react-router-dom";
import DishCard from "./DishCard";
import "./style/DishSection.css";

function DishSection({
  title,
  subTitle,
  sectionId,
  icon: Icon,
  dishes,
  viewAllPath,
  isLoading = false,
  hasError = false,
  loadingMessage = "Đang tải danh sách món ăn...",
  emptyTitle = "Chưa có món ăn",
  emptyMessage = "Danh sách món ăn sẽ được cập nhật sớm.",
  onRetry,
}) {
  const navigate = useNavigate();
  const hasDishes = Array.isArray(dishes) && dishes.length > 0;

  const handleViewAll = () => {
    if (viewAllPath) {
      navigate(viewAllPath);
    } else if (sectionId === "deals") {
      navigate("/dishes?filter=deals");
    } else if (sectionId === "best-seller") {
      navigate("/dishes?filter=best-seller");
    } else {
      navigate("/dishes");
    }
  };

  return (
    <section id={sectionId} className="dish-section py-4 py-md-5">
      <Container>
        <div className="d-flex justify-content-between align-items-end mb-4 dish-section-header">
          <div className="d-flex align-items-center gap-3">
            {Icon && (
              <div className="dish-section-icon-badge">
                <Icon size={22} weight="bold" />
              </div>
            )}
            <div>
              <h2 className="dish-section-title">{title}</h2>
              <p className="dish-section-subtitle mb-0">{subTitle}</p>
            </div>
          </div>

          {hasDishes && !isLoading && !hasError && (
            <div>
              <Button
                className="dish-section-btn-all"
                onClick={handleViewAll}
              >
                Xem tất cả
              </Button>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="dish-section-state dish-section-loading" role="status" aria-live="polite">
            <Spinner animation="border" variant="success" />
            <div className="dish-section-state-title">{loadingMessage}</div>
          </div>
        ) : hasError ? (
          <div className="dish-section-state dish-section-error" role="alert">
            <WarningCircleIcon size={42} weight="duotone" />
            <div className="dish-section-state-title">Không thể tải danh sách món ăn</div>
            <div className="dish-section-state-message">
              Vui lòng kiểm tra kết nối và thử lại.
            </div>
            {onRetry && (
              <Button variant="outline-success" size="sm" onClick={onRetry}>
                Thử lại
              </Button>
            )}
          </div>
        ) : !hasDishes ? (
          <div className="dish-section-state dish-section-empty">
            <ForkKnifeIcon size={42} weight="duotone" />
            <div className="dish-section-state-title">{emptyTitle}</div>
            <div className="dish-section-state-message">{emptyMessage}</div>
          </div>
        ) : (
          <Row lg={4} md={3} sm={1} xs={1} className="g-2 g-md-4">
            {dishes.map((dish, index) => (
              <Col key={dish?.id || index} className="d-flex">
                <DishCard
                  dish={dish}
                  isClickable={true}
                  mobileHorizontal={true}
                />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </section>
  );
}

export default DishSection;

