import { useParams } from "react-router-dom";
import Footer from "../../components/Footer";
import Header from "../../components/Header";
import RestaurantInfo from "../../components/restaurant/RestaurantInfo";
import {
  authApis,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import DishSection from "../../components/dish/DishSection";
import DishCard from "../../components/dish/DishCard";
import { useEffect, useState } from "react";
import { Col, Row } from "react-bootstrap";

function RestaurantDishes() {
  const [restaurant, setRestaurant] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { id } = useParams();
  const [dishes, setDishes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    sortBy: "id",
    sortDir: "desc",
  });

  useEffect(() => {
    const loadRestaurant = async () => {
      setIsLoading(true);
      try {
        const response = await authApis.get(RESTAURANT_ENDPOINTS.GET_RES(id));
        setRestaurant(response?.data);
      } catch (error) {
        console.error(error?.response?.data?.error);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) loadRestaurant();
  }, [id]);

  useEffect(() => {
    const loadDishes = async () => {
      setIsLoading(true);
      try {
        const response = await authApis.get(DISH_ENDPOINTS.GET_DISHES, {
          params: {
            restaurantId: restaurant.id,
            page: currentPage - 1,
            size: 20,
          },
        });
        setDishes(response?.data?.content);
      } catch (error) {
        console.error(error?.response?.data?.error);
      } finally {
        setIsLoading(false);
      }
    };

    if (restaurant.id) loadDishes();
  }, [restaurant.id, currentPage]);

  return (
    <div>
      <Header />

      <RestaurantInfo restaurant={restaurant} />

      <Row lg={5} md={4}>
        {dishes.map((dish) => (
          <Col key={dish.id}>
            <DishCard dish={dish} isClickable={false} isOrderable={true} />
          </Col>
        ))}
      </Row>

      <Footer />
    </div>
  );
}

export default RestaurantDishes;
