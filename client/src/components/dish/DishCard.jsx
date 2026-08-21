import { Badge, Button, Card, Image } from "react-bootstrap";
import "./DishCard.css"
import foodDefault from '../../assets/food_default.png';
import { useNavigate } from "react-router-dom";

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

function DishCard({  dish, isClickable, isOrderable = false }) {
  
  const navigate = useNavigate();

  const handleClick = () => {
    if (!isClickable) return;
    const restaurantId = dish?.category?.restaurantId;
    const dishId = dish?.id;

    if (restaurantId) {
      navigate(`/restaurants/${restaurantId}`, {
        state: { dishId : dishId} 
      });
    }
  }
  
  return (
    <Card className="w-100 h-100 d-flex flex-column dish-card"
      onClick={handleClick}
       style={{ 
        cursor: isClickable ? 'pointer' : 'default', 
        userSelect: 'none' 
      }} 
    >
      <Card.Header className="p-0 position-relative border-0 overflow-hidden dish-card-header">
        <Image
          className="w-100 h-100 card-img-zoom"
          style={{ objectFit: "cover" }}
          src={dish?.imageUrl || foodDefault}
          alt={dish?.name || "Món ăn"}
        />
        {(dish?.isDishcount || dish?.isDiscount) && (
          <Badge
            bg="danger"
            className="position-absolute top-0 end-0 m-2 px-2 py-1 dish-badge-discount"
          >
            giảm giá
          </Badge>
        )}
        <Badge
          bg="danger"
          className={`position-absolute top-0 end-0 m-2 px-2 py-1 dish-badge-discount ${!(dish?.isDiscount || dish?.isDishcount) ? "d-none" : ""}`}
        >
          giảm giá
        </Badge>
        {dish?.discount && <span className="dish-card-discount-tag">{dish.discount}</span>}
        
      </Card.Header>
      <Card.Body className="d-flex flex-column p-3">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="dish-card-restaurant text-truncate" title={dish?.category?.restaurantName || ""}>
            {dish?.category?.restaurantName || "Quán ăn"}
          </span>
          <span className={`dish-card-rating ${!dish?.rating ? "dish-card-rating-new" : ""}`}>
            {dish?.rating ? `★ ${dish.rating}` : "Mới"}
          </span>
        </div>
        <span className="dish-card-sold">Đã bán {dish?.quantitySold ?? 0}</span>
        <h4 className="dish-card-name" title={dish?.name}>{dish?.name}</h4>
      </Card.Body>
      <Card.Footer className="bg-transparent border-0 pt-0 px-3 pb-3">
        <div className="d-flex justify-content-between align-items-center pt-2 border-top border-light-subtle">
          <div>
            <span className="dish-card-price">{formatVND(dish?.price)}</span>
          </div>
          {isOrderable && (
            <Button className="dish-card-btn-add">Thêm vào giỏ</Button>
          )}
        </div>
      </Card.Footer>
    </Card>
  );
}
export default DishCard;
