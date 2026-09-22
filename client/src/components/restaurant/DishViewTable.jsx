import { useState } from "react";
import { Table, Badge, Form, Button, Image } from "react-bootstrap";
import {
  EyeIcon,
  PencilSimpleIcon,
  TrashIcon,
  BowlFoodIcon,
  PercentIcon,
} from "@phosphor-icons/react";

const formatPrice = (price) => {
  if (typeof price === "number") {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  }
  if (!price) return "0 ₫";
  const num = Number(price);
  if (!isNaN(num)) {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(num);
  }
  return price;
};

function DishViewTable({
  dishes = [],
  onClickView,
  onClickEdit,
  onClickDiscount,
  onClickDelete,
  onToggleStatus,
}) {
  const [imageErrors, setImageErrors] = useState({});

  const handleImageError = (dishId) => {
    setImageErrors((prev) => ({ ...prev, [dishId]: true }));
  };

  return (
    
      <Table hover responsive className="admin-table mb-0 align-middle">
        <thead>
          <tr>
            <th style={{ width: "70px" }}>Ảnh</th>
            <th>Tên món ăn</th>
            <th>Danh mục</th>
            <th>Giá bán</th>
            <th>Giảm giá</th>
            <th>Trạng thái</th>
            <th className="text-end" style={{ width: "160px" }}>
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody>
          {dishes.map((dish) => {
            const hasImgError = imageErrors[dish.id];
            const isAvailable = dish.isAvailable !== false;
            const hasDiscount =
              Boolean(dish.isDiscount) && Number(dish.discountAmount) > 0;
            const finalPrice = hasDiscount
              ? Math.max(Number(dish.price) - Number(dish.discountAmount), 0)
              : Number(dish.price);

            return (
              <tr key={dish.id}>
                <td>
                  {dish.imageUrl && !hasImgError ? (
                    <Image
                      src={dish.imageUrl}
                      alt={dish.name}
                      rounded
                      style={{
                        width: "48px",
                        height: "48px",
                        objectFit: "cover",
                      }}
                      onError={() => handleImageError(dish.id)}
                    />
                  ) : (
                    <div
                      className="d-flex align-items-center justify-content-center bg-light text-muted rounded"
                      style={{ width: "48px", height: "48px" }}
                    >
                      <BowlFoodIcon size={24} weight="duotone" />
                    </div>
                  )}
                </td>
                <td>
                  <strong className="d-block text-dark">{dish.name}</strong>
                  <small
                    className="text-muted text-truncate d-inline-block"
                    style={{ maxWidth: "280px" }}
                    title={dish.description}
                  >
                    {dish.description || "Chưa có mô tả"}
                  </small>
                </td>
                <td>
                  <Badge bg="light" text="dark" className="border fw-medium">
                    {dish.category?.name || dish.categoryName || "Chưa phân loại"}
                  </Badge>
                </td>
                <td>
                  <div className="dish-table-price-cell">
                    <span className="fw-bold text-success">
                      {formatPrice(hasDiscount ? finalPrice : dish.price)}
                    </span>
                    {hasDiscount && (
                      <span className="dish-table-original-price">
                        {formatPrice(dish.price)}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  {hasDiscount ? (
                    <span className="dish-table-discount-value">
                      -{formatPrice(dish.discountAmount)}
                    </span>
                  ) : (
                    <span className="text-muted small">Chưa áp dụng</span>
                  )}
                </td>
                <td>
                  <Form.Check
                    type="switch"
                    id={`dish-switch-${dish.id}`}
                    label={
                      <span
                        className={
                          isAvailable
                            ? "text-success fw-semibold"
                            : "text-muted"
                        }
                      >
                        {isAvailable ? "Đang bán" : "Tạm hết"}
                      </span>
                    }
                    checked={isAvailable}
                    onChange={() => onToggleStatus?.(dish.id)}
                    className="fw-semibold text-xs user-select-none"
                  />
                </td>
                <td className="text-end">
                  <div className="d-inline-flex gap-1">
                    <Button
                      variant="light"
                      size="sm"
                      className={`p-1 ${hasDiscount ? "text-success" : "text-secondary"}`}
                      title="Cập nhật giảm giá"
                      aria-label="Cập nhật giảm giá"
                      onClick={() => onClickDiscount?.(dish)}
                    >
                      <PercentIcon size={18} weight="bold" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      className="p-1 text-secondary"
                      title="Xem chi tiết"
                      aria-label="Xem chi tiết"
                      onClick={() => onClickView?.(dish)}
                    >
                      <EyeIcon size={18} weight="bold" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      className="p-1 text-secondary"
                      title="Chỉnh sửa"
                      aria-label="Chỉnh sửa"
                      onClick={() => onClickEdit?.(dish)}
                    >
                      <PencilSimpleIcon size={18} weight="bold" />
                    </Button>
                    <Button
                      variant="light"
                      size="sm"
                      className="p-1 text-danger"
                      title="Xóa món"
                      aria-label="Xóa món"
                      onClick={() => onClickDelete?.(dish)}
                    >
                      <TrashIcon size={18} weight="bold" />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>
  );
}

export default DishViewTable;
