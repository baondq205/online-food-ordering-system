import { useNavigate } from "react-router-dom";
import { useMyUser } from "../../contexts/MyUserContext";
import { useFavorite } from "../../contexts/FavoriteContext";
import { HeartIcon } from "@phosphor-icons/react";
import "./style/FavoriteButton.css";

function FavoriteButton({
  dish,
  className = "",
  size = 18,
  onClick,
  onToggle,
}) {
  const { user } = useMyUser();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorite();

  const dishId = dish?.id;
  const isFav = isFavorite(dishId);

  const handleClick = async (e) => {
    e.stopPropagation();
    if (onClick) {
      onClick(e, dish);
    }

    if (!user) {
      navigate("/login");
      return;
    }

    if (!dishId) return;

    const nextState = await toggleFavorite(dish);
    if (onToggle) {
      onToggle(dish, nextState);
    }
  };
  return (
    <button
      type="button"
      className={`dish-favorite-btn ${isFav ? "is-active" : ""} ${className}`.trim()}
      onClick={handleClick}
      title={isFav ? "Bỏ yêu thích" : "Yêu thích"}
    >
      <HeartIcon
        size={size}
        weight={isFav ? "fill" : "regular"}
        color={isFav ? "#ef4444" : "#4b5563"}
      />
    </button>
  );
}

export default FavoriteButton;
