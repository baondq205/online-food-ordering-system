import { Button, Col, Container, Row } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import DishCard from "./DishCard";
import "./style/DishSection.css";

function DishSection({ title, subTitle, sectionId, icon: Icon, dishes, viewAllPath }) {
  const navigate = useNavigate();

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

          <div>
            <Button
              className="dish-section-btn-all"
              onClick={handleViewAll}
            >
              Xem tất cả
            </Button>
          </div>
        </div>

        <Row lg={4} md={3} sm={1} xs={1} className="g-2 g-md-4">
          {dishes?.map((dish, index) => (
            <Col key={dish?.id || index} className="d-flex">
              <DishCard
                dish={dish}
                isClickable={true}
                mobileHorizontal={true}
              />
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  );
}

export default DishSection;

