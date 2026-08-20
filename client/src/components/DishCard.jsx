import { Button, Card, Image } from "react-bootstrap";

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

function DishCard({ dish }) {
    return (
        <Card>
            <Card.Header>
                <Image src={dish.image} alt={dish.name} />
                <span>{dish.discount}</span>
            </Card.Header>
            <Card.Body>
                <div>
                    <span>{dish.restaurant}</span>
                    <span>{dish.rating}</span>
                </div>
                <h4>{dish.name}</h4>
            </Card.Body>
            <Card.Footer>
                <div>
                    <span>{formatVND(dish.price)}</span>
                    <span>{formatVND(dish.originalPrice)}</span>
                </div>
                <Button>
                    Thêm vào giỏ
                </Button>
            </Card.Footer>
        </Card>
    );
};
export default DishCard;