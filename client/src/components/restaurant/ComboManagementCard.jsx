import { PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import foodDefault from "../../assets/food_default.png";

function ComboManagementCard({ combo, onEdit, onDelete }) {
  const itemSummary = (combo.items || [])
    .map((item) => `${item.quantity}x ${item.dish?.name || "Món ăn"}`)
    .join(" · ");

  return (
    <article className="combo-management-card">
      <img
        src={combo.imageUrl || foodDefault}
        alt={combo.name}
        className="combo-management-image"
      />
      <div className="combo-management-info">
        <span className="combo-management-tag">Combo</span>
        <strong title={combo.name}>{combo.name}</strong>
        <p title={itemSummary}>{itemSummary}</p>
        <span className="combo-management-price">
          {Number(combo.price || 0).toLocaleString("vi-VN")} đ
        </span>
      </div>
      <div className="combo-management-actions">
        <button type="button" onClick={() => onEdit?.(combo)} aria-label="Sửa combo">
          <PencilSimpleIcon size={17} weight="bold" />
        </button>
        <button
          type="button"
          className="delete"
          onClick={() => onDelete?.(combo)}
          aria-label="Xóa combo"
        >
          <TrashIcon size={17} weight="bold" />
        </button>
      </div>
    </article>
  );
}

export default ComboManagementCard;
