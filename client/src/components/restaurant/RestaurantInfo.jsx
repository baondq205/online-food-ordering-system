import { Badge, Card, Image } from "react-bootstrap";

function RestaurantInfo({ restaurant }) {
    return (
        <div>
            <Card>
                <div>
                    <Image src={restaurant.imageUrl} alt={restaurant.name}/>
                </div>
                <div>{restaurant.name}</div>
                <div>{restaurant.address}</div>
                <Badge bg="warning">
                    {restaurant.isOpen ? "Đang mở cửa" : "Đã đóng cửa"}
                </Badge>
            </Card>
        </div>
    );
};

export default RestaurantInfo;