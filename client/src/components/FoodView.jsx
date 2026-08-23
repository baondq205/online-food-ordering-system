import { Col, Container } from "react-bootstrap";
import DishCard from "./DishCard";

function FoodView({ title, subtitle, icon, dishes }) {
  return (
    <section>
      <Container>
        <div className="section-heading-clean mb-4">
          <div className="d-flex align-items-center gap-2">
            <span className="section-icon-badge store">
              <icon size={20} weight="bold" />
            </span>
            <div>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>
          </div>
        </div>

        <Row className="g-3 g-md-4">
          {dishes.map((dish) => (
            <Col sm={6} lg={3}>
              <DishCard dish={dish} />
            </Col>
          ))}
          ;
        </Row>
      </Container>
    </section>
  );
}

export default FoodView;
