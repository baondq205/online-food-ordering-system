import { HeartIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { authApis, DISH_ENDPOINTS } from "../../configs/Apis";
import { useMyUser } from "../../contexts/MyUserContext";
import "./style/FavoriteButton.css";

function FavouriteButton({
  dish,
  isFavorite,
  onToggle,
  onClick,
  className = "",
  size = 17,
}) {
  const { user } = useMyUser();
  const navigate = useNavigate();

  const [isFav, setIsFav] = useState(
    Boolean(isFavorite !== undefined ? isFavorite : dish?.isFavorite)
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isFavorite !== undefined) {
      setIsFav(Boolean(isFavorite));
    } else if (dish?.isFavorite !== undefined) {
      setIsFav(Boolean(dish.isFavorite));
    }
  }, [isFavorite, dish?.isFavorite]);

  const handleClick = async (e) => {
    e.stopPropagation();

    if (onClick) {
      onClick(e, dish);
    }

    if (!user) {
      navigate("/login");
      return;
    }

    const dishId = dish?.id ?? dish;
    if (!dishId || isLoading) return;

    try {
      setIsLoading(true);
      const response = await authApis.post(DISH_ENDPOINTS.FAVORITES(dishId));
      const nextFavState = !isFav;
      setIsFav(nextFavState);

      if (onToggle) {
        onToggle(dish, nextFavState, response);
      }
    } catch (error) {
      console.error("Lỗi khi thêm/xóa món ăn yêu thích:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="light"
      className={`dish-favorite-btn ${isFav ? "is-active" : ""} ${className}`.trim()}
      onClick={handleClick}
      disabled={isLoading}
      aria-label={isFav ? "Bỏ yêu thích món ăn" : "Yêu thích món ăn"}
      title={isFav ? "Bỏ yêu thích" : "Yêu thích"}
    >
      <HeartIcon
        size={size}
        weight={isFav ? "fill" : "regular"}
        color={isFav ? "#EF4444" : "#4B5563"}
      />
    </Button>
  );
}

export default FavouriteButton;
