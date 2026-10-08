import { useState, useEffect } from "react";
import {
  Button,
  Form,
  Row,
  Col,
} from "react-bootstrap";
import {
  CameraIcon,
  CurrencyCircleDollarIcon,
  CheckIcon,
  NotePencilIcon,
  BowlFoodIcon,
  TagIcon,
  ListDashesIcon,
  SquaresFourIcon,
  PlusIcon,
  PlusCircleIcon,
  PackageIcon,
} from "@phosphor-icons/react";
import CustomButton from "../../components/CustomButton";
import { PageHeader, EmptyState } from "../admin/AdminComponents";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import {
  authApis,
  CATE_ENDPOINTS,
  COMBO_ENDPOINTS,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import "./style/MenuManagement.css";
import { useOutletContext } from "react-router-dom";
import CategoryPanel from "../../components/restaurant/CategoryPanel";
import DishViewCard from "../../components/restaurant/DishViewCard";
import DishViewTable from "../../components/restaurant/DishViewTable";
import ViewModal from "../../components/restaurant/ViewModal";
import EditModal from "../../components/restaurant/EditModal";
import DiscountModal from "../../components/restaurant/DiscountModal";
import Pagination from "../../components/Pagination";
import MySpinner from "../../components/MySpinner";
import SelectFilter from "../../components/admin/SelectFilter";
import SearchInput from "../../components/admin/SearchInput";
import ComboModal from "../../components/restaurant/ComboModal";
import ComboManagementCard from "../../components/restaurant/ComboManagementCard";
import "../../components/restaurant/style/ComboManagement.css";

const AVAILABILITY_OPTIONS = [
  { id: "true", name: "Đang bán" },
  { id: "false", name: "Bán hết" },
];

export default function MenuManagement() {
  const showToast = useToast();
  const confirm = useConfirm();
  const { restaurant } = useOutletContext();
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [comboDishes, setComboDishes] = useState([]);
  const [combos, setCombos] = useState([]);
  const [comboModal, setComboModal] = useState({ show: false, combo: null });
  const [isComboSubmitting, setIsComboSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig] = useState({
    sortBy: "id",
    sortDir: "desc",
  });
  const [detailModal, setDetailModal] = useState({
    show: false,
    dish: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const [dishModal, setDishModal] = useState({
    show: false,
    mode: "create",
    dish: null,
  });
  const [dishForm, setDishForm] = useState({
    name: "",
    price: "",
    categoryId: "",
    description: "",
    imageUrl: "",
    imageFile: null,
    isAvailable: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [discountModal, setDiscountModal] = useState({
    show: false,
    dish: null,
  });
  const [discountForm, setDiscountForm] = useState({
    isDiscount: false,
    discountAmount: "",
  });
  const [discountError, setDiscountError] = useState("");
  const [isDiscountSubmitting, setIsDiscountSubmitting] = useState(false);

  useEffect(() => {
    const loadCategories = async () => {
      if (!restaurant?.id) return;
      try {
        const response = await authApis.get(
          RESTAURANT_ENDPOINTS.GET_CATES(restaurant.id),
        );
        if (response?.data) {
          setCategories(response.data);
        }
      } catch (error) {
        showToast(
          `Tải danh mục thất bại: ${error?.response?.data?.error}`,
          "danger",
          "Đã xảy ra lỗi",
        );
      }
    };

    loadCategories();
  }, [restaurant?.id, showToast]);

  useEffect(() => {
    const loadComboData = async () => {
      if (!restaurant?.id) return;
      try {
        const [comboResponse, dishResponse] = await Promise.all([
          authApis.get(COMBO_ENDPOINTS.PUBLIC, {
            params: { restaurantId: restaurant.id },
          }),
          authApis.get(DISH_ENDPOINTS.DISHES, {
            params: { restaurantId: restaurant.id, size: 200, sortBy: "name" },
          }),
        ]);
        setCombos(comboResponse?.data || []);
        setComboDishes(dishResponse?.data?.content || []);
      } catch (error) {
        showToast(
          error?.customMessage || "Không thể tải danh sách combo.",
          "danger",
          "Lỗi tải dữ liệu",
        );
      }
    };

    loadComboData();
  }, [restaurant?.id, showToast]);

  useEffect(() => {
    const loadDishes = async () => {
      if (!restaurant?.id) return;

      setIsLoading(true);
      try {
        const params = {
          name: searchName || undefined,
          restaurantId: restaurant.id,
          page: currentPage - 1,
          size: 9,
          ...sortConfig,
        };
        if (availabilityFilter !== "") {
          params.isAvailable = availabilityFilter;
        }
        if (selectedCategory && selectedCategory !== "all") {
          params.categoryId = selectedCategory.id || selectedCategory;
        }
        const response = await authApis.get(DISH_ENDPOINTS.DISHES, {
          params: params,
        });
        setDishes(response?.data?.content || response?.content || []);
        setTotalPages(response?.data?.totalPages || response?.totalPages || 0);
      } catch (error) {
        console.log(error);
        showToast(
          `Tải danh sách món ăn thất bại: ${error?.response?.data?.error || error.message}`,
          "danger",
          "Đã xảy ra lỗi",
        );
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(() => {
      loadDishes();
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [
    searchName,
    restaurant,
    selectedCategory,
    availabilityFilter,
    currentPage,
    sortConfig,
    showToast,
  ]);

  const handleSaveCategory = async (name) => {
    try {
      const response = await authApis.post(CATE_ENDPOINTS.CATEGORIES, {
        name,
        restaurantId: restaurant.id,
      });
      const newCategory = response?.data || response;
      setCategories((prev) => [...prev, newCategory]);
      showToast(
        `Đã thêm danh mục: ${newCategory.name}`,
        "success",
        "Thông báo",
      );
    } catch (error) {
      showToast(
        `Tạo danh mục thất bại: ${error?.response?.data?.error || error.message}`,
        "danger",
        "Đã xảy ra lỗi",
      );
    }
  };

  const handleUpdateCategory = async (cateId, newName) => {
    try {
      const response = await authApis.put(CATE_ENDPOINTS.CATEGORY(cateId), {
        name: newName,
      });
      const updatedCate = response?.data;

      setCategories((prev) =>
        prev.map((c) => (c.id === cateId ? updatedCate : c)),
      );
      setDishes((prev) =>
        prev.map((d) =>
          d.categoryId === cateId ? { ...d, categoryName: newName } : d,
        ),
      );
      showToast?.("Đã cập nhật danh mục thành công!", "success", "Thông báo");
    } catch {
      showToast?.("Thao tác danh mục thất bại!", "danger", "Lỗi");
    }
  };

  const handleOpenCreateDish = () => {
    setDishForm({
      name: "",
      price: "",
      categoryId: selectedCategory?.id || "",
      description: "",
      imageUrl: "",
      imageFile: null,
      isAvailable: true,
    });
    setImagePreview("");
    setDishModal({
      show: true,
      mode: "create",
      dish: null,
    });
  };

  const handleOpenEditDish = (dish) => {
    setDishForm({
      name: dish.name || "",
      price: dish.price || "",
      description: dish.description || "",
      categoryId: dish.categoryId || dish.category?.id || "",
      imageUrl: dish.imageUrl || "",
      imageFile: null,
      isAvailable: dish.isAvailable !== false,
    });

    setImagePreview(dish.imageUrl || "");

    setDishModal({
      show: true,
      mode: "edit",
      dish: dish,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setDishForm((prev) => ({ ...prev, imageFile: file }));

      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveDish = async (e) => {
    
    e.preventDefault();
    if (!dishForm.name.trim()) {
      showToast("Vui lòng nhập tên món ăn", "warning", "Cảnh báo");
      return;
    }
    if (!dishForm.price || Number(dishForm.price) <= 0) {
      showToast("Giá bán phải lớn hơn 0!", "warning", "Cảnh báo");
      return;
    }
    if (!dishForm.categoryId) {
      showToast("Vui lòng chọn danh mục món", "warning", "Cảnh báo");
      return;
    }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", dishForm.name.trim());
      formData.append("categoryId", dishForm.categoryId);
      formData.append("price", dishForm.price);
      formData.append("description", dishForm.description || "");
      formData.append("isAvailable", dishForm.isAvailable);
      if (dishForm.imageFile) {
        formData.append("image", dishForm.imageFile);
      }

      if (dishModal.mode === "edit") {
        const response = await authApis.put(
          DISH_ENDPOINTS.UPDATE(dishModal.dish.id),
          formData,
          { headers: { "Content-Type": "multipart/form-data" } },
        );

        const updatedDish = response?.data || response;

        setDishes((prev) =>
          prev.map((dish) =>
            dish.id === dishModal.dish.id ? { ...dish, ...updatedDish } : dish,
          ),
        );
        showToast("Cập nhật món thành công", "success", "Thông báo");
        setDishModal({ show: false, mode: "create", dish: null });
      } else {
        if (restaurant?.id) {
          formData.append("restaurantId", restaurant.id);
        }
        const response = await authApis.post(DISH_ENDPOINTS.CREATE, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const newDish = response?.data || response;
        setDishes((prev) => [newDish, ...prev]);
        showToast("Thêm món mới thành công", "success", "Thông báo");
        setDishModal({ show: false, mode: "create", dish: null });
      }
    } catch (error) {
      showToast(
        `Lưu món ăn thất bại: ${error?.response?.data?.error || error.message}`,
        "danger",
        "Đã xảy ra lỗi",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (category, e) => {
    e.stopPropagation();
    const isConfirmed = await confirm({
      title: `Xác nhận xóa danh mục`,
      message: `Bạn có chắc chắn muốn xóa danh mục "${category.name}" không?`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      variant: "danger",
    })

    if (!isConfirmed) return;

    try {
      await authApis.delete(CATE_ENDPOINTS.CATEGORY(category.id));
      setCategories((prev) => prev.filter((cate) => cate.id !== category.id));
      showToast("Đã xóa danh mục", "success", "Thông báo");
    } catch (error) {
      showToast("Xóa danh mục thất bại:", "danger", "Đã xảy ra lỗi");
      console.error(error?.response?.data?.error);
    }
  };

  const handleDeleteDish = async (dish) => {
    const isConfirmed = await confirm({
      title: "Xác nhận xóa món ăn",
      message: `Bạn có chắc chắn muốn xóa món "${dish.name}" không?`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      variant: "danger",
    });

    if (!isConfirmed) return;

    try {
      await authApis.delete(DISH_ENDPOINTS.DELETE(dish.id));
      setDishes((prev) => prev.filter((d) => d.id !== dish.id));
      showToast("Đã xóa món ăn thành công", "success", "Thông báo");
    } catch (error) {
      showToast("Xóa món ăn thất bại:", "danger", "Đã xảy ra lỗi");
      console.error(error?.response?.data?.error);
    }
  };

  const handleToggleAvailability = async (dishOrId) => {
    const dishId = typeof dishOrId === "object" ? dishOrId.id : dishOrId;
    const targetDish = dishes.find((d) => d.id === dishId);
    if (!targetDish) return;

    const nextStatus = !targetDish.isAvailable;

    setDishes((prev) =>
      prev.map((d) =>
        d.id === dishId ? { ...d, isAvailable: nextStatus } : d,
      ),
    );

    try {
      const formData = new FormData();
      formData.append("name", targetDish.name);
      formData.append("price", targetDish.price);
      formData.append("categoryId", targetDish.categoryId || targetDish.category?.id || "");
      formData.append("description", targetDish.description || "");
      formData.append("isAvailable", nextStatus);

      await authApis.put(DISH_ENDPOINTS.UPDATE(dishId), formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      showToast(
        `"${targetDish.name}" đã chuyển sang: ${nextStatus ? "Đang bán" : "Tạm hết"}`,
        "success",
        "Trạng thái món",
      );
    } catch (error) {
      setDishes((prev) =>
        prev.map((d) =>
          d.id === dishId ? { ...d, isAvailable: !nextStatus } : d,
        ),
      );
      showToast(
        `Đổi trạng thái thất bại: ${error?.response?.data?.error || error.message}`,
        "danger",
        "Lỗi thao tác",
      );
    }
  };

  const handleOpenDiscount = (dish) => {
    const hasDiscount = Boolean(dish.isDiscount);
    setDiscountForm({
      isDiscount: hasDiscount,
      discountAmount: hasDiscount ? String(dish.discountAmount || "") : "",
    });
    setDiscountError("");
    setDiscountModal({ show: true, dish });
  };

  const handleCloseDiscount = () => {
    if (isDiscountSubmitting) return;
    setDiscountModal({ show: false, dish: null });
    setDiscountError("");
  };

  const handleSaveDiscount = async (event) => {
    event.preventDefault();
    const dish = discountModal.dish;
    if (!dish) return;

    const discountAmount = Number(discountForm.discountAmount);
    const dishPrice = Number(dish.price) || 0;

    if (
      discountForm.isDiscount &&
      (!Number.isFinite(discountAmount) || discountAmount <= 0)
    ) {
      setDiscountError("Số tiền giảm phải lớn hơn 0.");
      return;
    }

    if (discountForm.isDiscount && discountAmount > dishPrice) {
      setDiscountError("Số tiền giảm không được lớn hơn giá món ăn.");
      return;
    }

    const payload = {
      isDiscount: discountForm.isDiscount,
      discountAmount: discountForm.isDiscount ? discountAmount : 0,
    };

    setDiscountError("");
    setIsDiscountSubmitting(true);
    try {
      const response = await authApis.patch(
        DISH_ENDPOINTS.DISCOUNT(dish.id),
        payload,
      );
      const updatedDish = response?.data || response || {};

      setDishes((prev) =>
        prev.map((item) =>
          item.id === dish.id
            ? {
                ...item,
                ...updatedDish,
                isDiscount: payload.isDiscount,
                discountAmount: payload.discountAmount,
              }
            : item,
        ),
      );

      showToast(
        payload.isDiscount
          ? `Đã cập nhật giảm giá cho "${dish.name}".`
          : `Đã tắt giảm giá cho "${dish.name}".`,
        "success",
        "Giảm giá món ăn",
      );
      setDiscountModal({ show: false, dish: null });
    } catch (error) {
      setDiscountError(
        error?.customMessage ||
          error?.response?.data?.error ||
          "Không thể cập nhật giảm giá. Vui lòng thử lại.",
      );
    } finally {
      setIsDiscountSubmitting(false);
    }
  };

  const handleSaveCombo = async (form) => {
    if (!restaurant?.id) return;
    const payload = { ...form, restaurantId: restaurant.id };
    setIsComboSubmitting(true);
    try {
      if (comboModal.combo) {
        const response = await authApis.put(
          COMBO_ENDPOINTS.UPDATE(comboModal.combo.id),
          payload,
        );
        const updatedCombo = response?.data || response;
        setCombos((current) =>
          current.map((combo) =>
            combo.id === updatedCombo.id ? updatedCombo : combo,
          ),
        );
        showToast("Cập nhật combo thành công", "success", "Thông báo");
      } else {
        const response = await authApis.post(COMBO_ENDPOINTS.CREATE, payload);
        const newCombo = response?.data || response;
        setCombos((current) => [newCombo, ...current]);
        showToast("Tạo combo thành công", "success", "Thông báo");
      }
      setComboModal({ show: false, combo: null });
    } catch (error) {
      showToast(
        error?.customMessage || "Không thể lưu combo. Vui lòng thử lại.",
        "danger",
        "Lỗi combo",
      );
    } finally {
      setIsComboSubmitting(false);
    }
  };

  const handleDeleteCombo = async (combo) => {
    const isConfirmed = await confirm({
      title: "Xác nhận xóa combo",
      message: `Bạn có chắc muốn xóa combo "${combo.name}" không?`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      variant: "danger",
    });
    if (!isConfirmed) return;

    try {
      await authApis.delete(COMBO_ENDPOINTS.DELETE(combo.id));
      setCombos((current) => current.filter((item) => item.id !== combo.id));
      showToast("Đã xóa combo", "success", "Thông báo");
    } catch (error) {
      showToast(
        error?.customMessage || "Không thể xóa combo.",
        "danger",
        "Lỗi combo",
      );
    }
  };

  return (
    <div className="menu-management admin-container">
      <PageHeader
        title="Quản lý thực đơn"
        actions={
          <div className="d-flex flex-wrap gap-2">
            <CustomButton
              variant="secondary"
              size="md"
              icon={PackageIcon}
              onClick={() => setComboModal({ show: true, combo: null })}
              className="menu-header-add-btn menu-header-add-combo-btn"
            >
              Thêm combo
            </CustomButton>
            <CustomButton
              variant="primary"
              size="md"
              icon={PlusCircleIcon}
              onClick={handleOpenCreateDish}
              className="menu-header-add-btn"
            >
              Thêm món mới
            </CustomButton>
          </div>
        }
      />

      <section className="combo-management-section" aria-label="Danh sách combo">
        <div className="combo-management-heading">
          <div>
            <h2>Combo của quán</h2>
            <span>Kết hợp nhiều món thành một lựa chọn tiết kiệm</span>
          </div>
          <span>{combos.length} combo</span>
        </div>
        {combos.length > 0 ? (
          <div className="combo-management-grid">
            {combos.map((combo) => (
              <ComboManagementCard
                key={combo.id}
                combo={combo}
                onEdit={(selectedCombo) =>
                  setComboModal({ show: true, combo: selectedCombo })
                }
                onDelete={handleDeleteCombo}
              />
            ))}
          </div>
        ) : (
          <div className="combo-management-empty">
            Chưa có combo. Chọn “Thêm combo” để kết hợp các món của quán.
          </div>
        )}
      </section>

      <div className="menu-layout">
        <CategoryPanel
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          dishesCount={dishes.length}
          onSave={handleSaveCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
        />

        <div className="dishes-panel">
          <div className="dishes-toolbar">
            <div className="dishes-filter-group">
              <SearchInput
                value={searchName}
                onChange={setSearchName}
                placeholder={"Tìm tên món ăn..."}
              />

              <SelectFilter
                value={availabilityFilter}
                options={AVAILABILITY_OPTIONS}
                onChange={setAvailabilityFilter}
                placeholder={"Tất cả trạng thái"}
              />
            </div>

            <div className="view-mode-toggle">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "grid" ? "active" : ""}`}
                title="Chế độ lưới ảnh"
                onClick={() => setViewMode("grid")}
              >
                <SquaresFourIcon size={18} weight="bold" />
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "table" ? "active" : ""}`}
                title="Chế độ bảng chi tiết"
                onClick={() => setViewMode("table")}
              >
                <ListDashesIcon size={18} weight="bold" />
              </button>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between pt-1 border-top">
            <div>
              <h4 className="mb-0 fs-6 fw-bold text-dark">
                {selectedCategory === "all" || !selectedCategory
                  ? "Tất cả món ăn"
                  : selectedCategory.name || "Danh mục"}
                <span className="text-muted fw-normal ms-2">
                  ({dishes.length} món)
                </span>
              </h4>
            </div>
            {selectedCategory && selectedCategory !== "all" && (
              <Button
                variant="outline-secondary"
                size="sm"
                className="py-1 px-2 text-xs"
                onClick={() => setSelectedCategory("all")}
              >
                Xem tất cả món
              </Button>
            )}
          </div>
          {isLoading && <MySpinner />}
          {dishes.length === 0 ? (
            <EmptyState
              title="Không tìm thấy món ăn nào"
              description="Thử thay đổi từ khóa tìm kiếm, bộ lọc trạng thái hoặc thêm món ăn mới vào danh mục này."
            />
          ) : viewMode === "grid" ? (
            <>
              <Row className="g-3">
                {dishes.map((dish) => (
                  <Col key={dish.id} xs={12} sm={6} lg={4} xl={4}>
                    <DishViewCard
                      dish={dish}
                      onClickView={() => setDetailModal({ show: true, dish })}
                      onClickEdit={() => handleOpenEditDish(dish)}
                      onClickDiscount={() => handleOpenDiscount(dish)}
                      onClickDelete={() => handleDeleteDish(dish)}
                      onToggleStatus={() => handleToggleAvailability(dish.id)}
                    />
                  </Col>
                ))}
              </Row>
              <div className="menu-pagination-wrap">
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={(newPage) => setCurrentPage(newPage)}
                />
              </div>
            </>
          ) : (
            <div className="data-table-wrap table-panel">
              <DishViewTable
                dishes={dishes}
                onClickView={(dish) => setDetailModal({ show: true, dish })}
                onClickEdit={(dish) => handleOpenEditDish(dish)}
                onClickDiscount={(dish) => handleOpenDiscount(dish)}
                onClickDelete={(dish) => handleDeleteDish(dish)}
                onToggleStatus={(dishId) => handleToggleAvailability(dishId)}
              />
              <div className="menu-pagination-wrap">
                <Pagination
                  page={currentPage}
                  totalPages={totalPages}
                  onPageChange={(newPage) => setCurrentPage(newPage)}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <EditModal
        show={dishModal.show}
        onHide={() => setDishModal({ show: false, mode: "create", dish: null })}
        onSubmit={handleSaveDish}
        mode={dishModal.mode}
        loading={isSubmitting}
        createTitle="Thêm món ăn mới vào thực đơn"
        editTitle="Chỉnh sửa thông tin món ăn"
        submitLabel={
          dishModal.mode === "create" ? "Thêm món vào thực đơn" : "Lưu thay đổi"
        }
      >
        <div className="row g-3">
          <div className="col-md-7">
            <Form.Group>
              <label className="edit-modal-label">
                Tên món ăn <span className="required-star">*</span>
              </label>
              <div className="edit-input-wrapper">
                <div className="edit-input-icon-badge">
                  <BowlFoodIcon size={18} weight="bold" />
                </div>
                <Form.Control
                  type="text"
                  placeholder="Ví dụ: Chè Khúc Bạch Hạnh Nhân"
                  className="edit-custom-input"
                  value={dishForm.name}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, name: e.target.value })
                  }
                  required
                />
              </div>
            </Form.Group>
          </div>

          <div className="col-md-5">
            <Form.Group>
              <label className="edit-modal-label">
                Danh mục <span className="required-star">*</span>
              </label>
              <div className="edit-input-wrapper">
                <div className="edit-input-icon-badge">
                  <TagIcon size={18} weight="bold" />
                </div>
                <Form.Select
                  className="edit-custom-select"
                  value={dishForm.categoryId}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, categoryId: e.target.value })
                  }
                  required
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Form.Select>
              </div>
            </Form.Group>
          </div>

          <div className="col-md-6">
            <Form.Group>
              <label className="edit-modal-label">
                Giá bán (VND) <span className="required-star">*</span>
              </label>
              <div className="edit-input-wrapper">
                <div className="edit-input-icon-badge">
                  <CurrencyCircleDollarIcon size={18} weight="bold" />
                </div>
                <Form.Control
                  type="number"
                  min="1000"
                  step="500"
                  placeholder="32000"
                  className="edit-custom-input"
                  value={dishForm.price}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, price: e.target.value })
                  }
                  required
                />
                <span className="edit-input-suffix">đ</span>
              </div>
            </Form.Group>
          </div>

          <div className="col-md-6 d-flex align-items-end">
            <div className="edit-status-row w-100">
              <Form.Check
                type="switch"
                id="modal-dish-available-switch"
                className="edit-status-switch mb-0"
                checked={dishForm.isAvailable}
                onChange={(e) =>
                  setDishForm({ ...dishForm, isAvailable: e.target.checked })
                }
              />
              <label
                htmlFor="modal-dish-available-switch"
                className="edit-status-label-wrap"
              >
                <span className="edit-status-check-icon">
                  <CheckIcon size={13} weight="bold" />
                </span>
                <span>Món ăn đang sẵn sàng phục vụ khách</span>
              </label>
            </div>
          </div>

          <div className="col-md-5">
            <Form.Group>
              <label className="edit-modal-label">Hình ảnh món ăn</label>
              <div className="edit-dish-image-container">
                <div className="edit-dish-image-box">
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="edit-dish-img-preview"
                      />
                      <label
                        className="edit-dish-camera-btn"
                        title="Đổi hình ảnh"
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="d-none"
                        />
                        <CameraIcon size={15} weight="bold" />
                      </label>
                    </>
                  ) : (
                    <label
                      className="edit-dish-image-placeholder"
                      title="Nhấp để tải ảnh"
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="d-none"
                      />
                      <CameraIcon size={24} weight="bold" />
                      <span style={{ fontSize: "11px", fontWeight: 600 }}>
                        Tải ảnh
                      </span>
                    </label>
                  )}
                </div>

                <div className="edit-dish-image-hints">
                  <div>Định dạng: JPG, PNG.</div>
                  <div>Kích thước tối đa 5MB.</div>
                  <div>Tỷ lệ 1:1.</div>
                </div>
              </div>
            </Form.Group>
          </div>

          <div className="col-md-7">
            <Form.Group>
              <label className="edit-modal-label">Mô tả món ăn</label>
              <div className="edit-textarea-wrapper">
                <div className="edit-textarea-icon-badge">
                  <NotePencilIcon size={18} weight="bold" />
                </div>
                <Form.Control
                  as="textarea"
                  placeholder="Mô tả nguyên liệu, hương vị đặc trưng của món..."
                  className="edit-custom-textarea"
                  value={dishForm.description}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, description: e.target.value })
                  }
                />
              </div>
            </Form.Group>
          </div>
        </div>
      </EditModal>

      <ViewModal
        show={detailModal.show}
        onHide={() => setDetailModal({ show: false, dish: null })}
        title="Chi tiết món ăn"
        data={detailModal.dish}
        onEdit={(dish) => handleOpenEditDish(dish)}
        editLabel="Chỉnh sửa món này"
      />

      <DiscountModal
        show={discountModal.show}
        dish={discountModal.dish}
        form={discountForm}
        error={discountError}
        loading={isDiscountSubmitting}
        onChange={(nextForm) => {
          setDiscountForm(nextForm);
          setDiscountError("");
        }}
        onHide={handleCloseDiscount}
        onSubmit={handleSaveDiscount}
      />

      {comboModal.show && (
        <ComboModal
          show={true}
          combo={comboModal.combo}
          dishes={comboDishes}
          loading={isComboSubmitting}
          onHide={() => setComboModal({ show: false, combo: null })}
          onSubmit={handleSaveCombo}
        />
      )}

      <button
        type="button"
        className="merchant-mobile-fab d-flex d-md-none"
        onClick={handleOpenCreateDish}
        title="Thêm món ăn mới"
        aria-label="Thêm món ăn mới"
      >
        <PlusIcon size={22} weight="bold" />
        <span>Thêm món</span>
      </button>
    </div>
  );
}
