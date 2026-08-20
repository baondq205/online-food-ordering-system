import { useState, useMemo, useEffect } from "react";
import {
  Button,
  Form,
  Modal,
  Badge,
  InputGroup,
  Table,
  Row,
  Col,
} from "react-bootstrap";
import {
  PencilSimple,
  Trash,
  Eye,
  MagnifyingGlass,
  FolderPlus,
  BowlFood,
  SquaresFour,
  ListDashes,
  CheckCircle,
  XCircle,
  Tag,
  UploadSimple,
  X,
  CameraIcon,
  CurrencyCircleDollarIcon,
  CheckIcon,
  NotePencilIcon,
  BowlFoodIcon,
  TagIcon,
} from "@phosphor-icons/react";
import { PageHeader, AddButton, EmptyState } from "../admin/AdminComponents";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import {
  authApis,
  CATE_ENDPOINTS,
  DISH_ENDPOINTS,
  RESTAURANT_ENDPOINTS,
} from "../../configs/Apis";
import { formatVND } from "../admin/mockData";
import "./MenuManagement.css";
import { useOutletContext } from "react-router-dom";
import CategoryPanel from "../../components/restaurant/CategoryPanel";
import DishViewCard from "../../components/restaurant/DishViewCard";
import DishViewTable from "../../components/restaurant/DishViewTable";
import ViewModal from "../../components/restaurant/ViewModal";
import EditModal from "../../components/restaurant/EditModal";

// Dữ liệu mẫu khởi tạo phong phú
const INITIAL_CATEGORIES = [
  { id: 1, name: "Món chính & Cơm" },
  { id: 2, name: "Bún - Phở - Mì" },
  { id: 3, name: "Món khai vị & Ăn vặt" },
  { id: 4, name: "Đồ uống & Trà sữa" },
  { id: 5, name: "Tráng miệng" },
];

const INITIAL_DISHES = [
  {
    id: 101,
    name: "Cơm Tấm Sườn Bì Chả Đặc Biệt",
    categoryId: 1,
    categoryName: "Món chính & Cơm",
    price: 55000,
    description:
      "Cơm tấm hạt dẻo thơm, sườn nướng mật ong đậm đà, bì giòn, chả trứng hấp béo ngậy kèm nước mắm chua ngọt.",
    imageUrl:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-10",
  },
  {
    id: 102,
    name: "Phở Bò Tái Nạm Hà Nội",
    categoryId: 2,
    categoryName: "Bún - Phở - Mì",
    price: 60000,
    description:
      "Nước dùng ninh xương 24h thơm hương quế hồi, thịt bò tái mềm tươi ngon và nạm giòn sần sật.",
    imageUrl:
      "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-11",
  },
  {
    id: 103,
    name: "Bún Chả Hà Nội Truyền Thống",
    categoryId: 2,
    categoryName: "Bún - Phở - Mì",
    price: 50000,
    description:
      "Chả viên nướng than hoa thơm lừng ăn kèm bún tươi, đu đủ cà rốt giòn ngọt và rau sống các loại.",
    imageUrl:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-12",
  },
  {
    id: 104,
    name: "Nem Rán Giòn Rụm (6 cuốn)",
    categoryId: 3,
    categoryName: "Món khai vị & Ăn vặt",
    price: 45000,
    description:
      "Vỏ nem giòn tan, nhân thịt băm, mộc nhĩ, miến xào thơm ngon ăn kèm sốt chấm hảo hạng.",
    imageUrl:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-13",
  },
  {
    id: 105,
    name: "Trà Đào Cam Sả Tươi Mát",
    categoryId: 4,
    categoryName: "Đồ uống & Trà sữa",
    price: 35000,
    description:
      "Trà đào thơm nức hòa quyện cùng vị thanh mát của cam tươi và hương thơm sả dễ chịu.",
    imageUrl:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-14",
  },
  {
    id: 106,
    name: "Chè Khúc Bạch Hạnh Nhân",
    categoryId: 5,
    categoryName: "Tráng miệng",
    price: 32000,
    description:
      "Từng miếng khúc bạch phô mai béo ngậy, hạt hạnh nhân giòn rụm kết hợp nước đường phèn nhãn ngọt mát.",
    imageUrl:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    isAvailable: false,
    createdAt: "2026-08-15",
  },
];

export default function MenuManagement() {
  const showToast = useToast();
  const confirm = useConfirm();

  // States
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState(INITIAL_DISHES);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'
  const { restaurant } = useOutletContext();
  const [dishModal, setDishModal] = useState({
    show: false,
    mode: "create", // 'create' | 'edit'
    dish: null,
  });
  const [detailModal, setDetailModal] = useState({
    show: false,
    dish: null,
  });

  //code cua toi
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

  // Form States for Dish
  const [dishForm, setDishForm] = useState({
    name: "",
    categoryId: "",
    price: "",
    description: "",
    imageUrl: "",
    imageFile: null,
    isAvailable: true,
  });
  const [imagePreview, setImagePreview] = useState("");

  // Statistics
  const metrics = useMemo(() => {
    const totalDishes = dishes.length;
    const totalCategories = categories.length;
    const availableCount = dishes.filter((d) => d.isAvailable).length;
    const unavailableCount = totalDishes - availableCount;
    return { totalDishes, totalCategories, availableCount, unavailableCount };
  }, [dishes, categories]);

  // Map category dish count
  const categoryDishCount = useMemo(() => {
    const map = {};
    dishes.forEach((d) => {
      map[d.categoryId] = (map[d.categoryId] || 0) + 1;
    });
    return map;
  }, [dishes]);

  // Filtered Dishes
  const filteredDishes = useMemo(() => {
    return dishes
      .filter((dish) => {
        // Filter by category
        if (
          selectedCategory !== "all" &&
          dish.categoryId !== Number(selectedCategory)
        ) {
          return false;
        }
        // Filter by availability
        if (availabilityFilter === "available" && !dish.isAvailable)
          return false;
        if (availabilityFilter === "unavailable" && dish.isAvailable)
          return false;

        // Filter by search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = dish.name.toLowerCase().includes(q);
          const matchDesc = dish.description?.toLowerCase().includes(q);
          if (!matchName && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === "price_asc") return a.price - b.price;
        if (sortOrder === "price_desc") return b.price - a.price;
        if (sortOrder === "name_asc") return a.name.localeCompare(b.name);
        return b.id - a.id;
      });
  }, [dishes, selectedCategory, availabilityFilter, searchQuery, sortOrder]);

  // --- Category Actions ---
  const handleSaveCategory = async (name) => {
    try {
      const response = await authApis.post(CATE_ENDPOINTS.CREATE, {
        name,
        restaurantId: restaurant.id,
      });
      const newCategory = response?.data;
      setCategories((prev) => [...prev, newCategory]);
      showToast(
        `Đã thêm danh mục: ${newCategory.name}`,
        "success",
        "Thông báo",
      );
    } catch (error) {
      showToast(
        `Tạo danh mục thất bại: ${error?.response?.data?.error}`,
        "danger",
        "Đã xảy ra lỗi",
      );
    }
  };

  const handleUpdateCategory = async (cateId, newName) => {
    try {
      const cate = categories.find((c) => c.id === cateId);
      const updatedCategory = { ...cate, name: newName };
      setCategories((prev) =>
        prev.map((c) => (c.id === cateId ? updatedCategory : c)),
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

  const handleDeleteCategory = async (cate, e) => {
    e?.stopPropagation();
    const confirmed = await confirm?.({
      title: `Xóa danh mục "${cate.name}"?`,
      message: `Bạn có chắc muốn xóa danh mục này? Các món ăn thuộc danh mục này sẽ chuyển sang Chưa phân loại.`,
      confirmText: "Xóa danh mục",
      variant: "danger",
    });

    if (!confirmed) return;

    try {
      try {
        await authApis.delete(CATE_ENDPOINTS.DELETE(cate.id));
      } catch {
        // Fallback
      }

      setCategories((prev) => prev.filter((c) => c.id !== cate.id));
      if (selectedCategory === cate.id) setSelectedCategory("all");
      showToast?.("Đã xóa danh mục thành công!", "success", "Thông báo");
    } catch {
      showToast?.("Xóa danh mục thất bại!", "danger", "Lỗi");
    }
  };

  // --- Dish Actions ---
  const handleOpenCreateDish = () => {
    setDishForm({
      name: "",
      categoryId:
        selectedCategory !== "all" ? selectedCategory : categories[0]?.id || "",
      price: "",
      description: "",
      imageUrl: "",
      imageFile: null,
      isAvailable: true,
    });
    setImagePreview("");
    setDishModal({ show: true, mode: "create", dish: null });
  };

  const handleOpenEditDish = (dish) => {
    setDishForm({
      name: dish.name,
      categoryId: dish.categoryId,
      price: dish.price,
      description: dish.description || "",
      imageUrl: dish.imageUrl || "",
      imageFile: null,
      isAvailable: dish.isAvailable,
    });
    setImagePreview(dish.imageUrl || "");
    setDishModal({ show: true, mode: "edit", dish });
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
      showToast?.("Vui lòng nhập tên món ăn", "danger", "Lỗi");
      return;
    }
    if (!dishForm.price || Number(dishForm.price) <= 0) {
      showToast?.("Vui lòng nhập giá bán hợp lệ", "danger", "Lỗi");
      return;
    }
    if (!dishForm.categoryId) {
      showToast?.("Vui lòng chọn danh mục cho món ăn", "danger", "Lỗi");
      return;
    }

    const matchedCate = categories.find(
      (c) => c.id === Number(dishForm.categoryId),
    );

    try {
      if (dishModal.mode === "create") {
        const newDish = {
          id: Date.now(),
          name: dishForm.name.trim(),
          categoryId: Number(dishForm.categoryId),
          categoryName: matchedCate?.name || "Chung",
          price: Number(dishForm.price),
          description: dishForm.description.trim(),
          imageUrl:
            imagePreview ||
            "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
          isAvailable: dishForm.isAvailable,
          createdAt: new Date().toISOString().split("T")[0],
        };

        // Call API multipart if needed
        try {
          const formData = new FormData();
          formData.append("name", newDish.name);
          formData.append("categoryId", newDish.categoryId);
          formData.append("price", newDish.price);
          formData.append("description", newDish.description);
          if (dishForm.imageFile) {
            formData.append("image", dishForm.imageFile);
          }
          await authApis.post(DISH_ENDPOINTS.CREATE, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } catch {
          // Fallback
        }

        setDishes((prev) => [newDish, ...prev]);
        showToast?.("Đã thêm món ăn mới thành công!", "success", "Thông báo");
      } else {
        const updatedDish = {
          ...dishModal.dish,
          name: dishForm.name.trim(),
          categoryId: Number(dishForm.categoryId),
          categoryName: matchedCate?.name || "Chung",
          price: Number(dishForm.price),
          description: dishForm.description.trim(),
          imageUrl: imagePreview || dishModal.dish.imageUrl,
          isAvailable: dishForm.isAvailable,
        };

        try {
          const formData = new FormData();
          formData.append("name", updatedDish.name);
          formData.append("categoryId", updatedDish.categoryId);
          formData.append("price", updatedDish.price);
          formData.append("description", updatedDish.description);
          if (dishForm.imageFile) {
            formData.append("image", dishForm.imageFile);
          }
          await authApis.put(DISH_ENDPOINTS.UPDATE(updatedDish.id), formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
        } catch {
          // Fallback
        }

        setDishes((prev) =>
          prev.map((d) => (d.id === updatedDish.id ? updatedDish : d)),
        );
        showToast?.("Đã cập nhật món ăn thành công!", "success", "Thông báo");
      }
      setDishModal({ show: false, mode: "create", dish: null });
    } catch {
      showToast?.("Lưu món ăn thất bại!", "danger", "Lỗi");
    }
  };

  const handleToggleAvailability = (dishId) => {
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id === dishId) {
          const nextStatus = !d.isAvailable;
          showToast?.(
            `Đã đổi trạng thái sang "${nextStatus ? "Còn món" : "Tạm hết"}"`,
            nextStatus ? "success" : "warning",
            "Cập nhật",
          );
          return { ...d, isAvailable: nextStatus };
        }
        return d;
      }),
    );
  };

  const handleDeleteDish = async (dish) => {
    const confirmed = await confirm?.({
      title: `Xác nhận xóa món "${dish.name}"?`,
      message: `Món ăn này sẽ bị gỡ khỏi thực đơn quán và khách hàng không thể đặt món này nữa.`,
      confirmText: "Xóa món",
      variant: "danger",
    });

    if (!confirmed) return;

    setDishes((prev) => prev.filter((d) => d.id !== dish.id));
    showToast?.("Đã xóa món ăn khỏi thực đơn!", "success", "Thông báo");
  };

  const activeCategoryName =
    selectedCategory === "all"
      ? "Tất cả món ăn"
      : categories.find((c) => c.id === Number(selectedCategory))?.name ||
        "Danh mục";

  return (
    <div className="menu-management admin-container">
      {/* Header & Quick Action */}
      <PageHeader
        title="Quản lý thực đơn"
        description="Quản lý danh mục, cập nhật giá bán, hình ảnh món ăn và trạng thái phục vụ của nhà hàng."
        actions={
          <div className="d-flex gap-2">
            <AddButton onClick={handleOpenCreateDish} />
          </div>
        }
      />

      {/* Quick Metrics */}
      <div className="menu-metrics">
        <div className="menu-metric-card">
          <div className="menu-metric-icon orange">
            <BowlFood size={22} weight="fill" />
          </div>
          <div className="menu-metric-content">
            <span>Tổng món ăn</span>
            <strong>{metrics.totalDishes}</strong>
          </div>
        </div>

        <div className="menu-metric-card">
          <div className="menu-metric-icon blue">
            <Tag size={22} weight="fill" />
          </div>
          <div className="menu-metric-content">
            <span>Danh mục</span>
            <strong>{metrics.totalCategories}</strong>
          </div>
        </div>

        <div className="menu-metric-card">
          <div className="menu-metric-icon green">
            <CheckCircle size={22} weight="fill" />
          </div>
          <div className="menu-metric-content">
            <span>Đang phục vụ</span>
            <strong>{metrics.availableCount}</strong>
          </div>
        </div>

        <div className="menu-metric-card">
          <div className="menu-metric-icon gray">
            <XCircle size={22} weight="fill" />
          </div>
          <div className="menu-metric-content">
            <span>Tạm hết món</span>
            <strong>{metrics.unavailableCount}</strong>
          </div>
        </div>
      </div>

      {/* Main Dual Layout: Category Panel + Dishes Area */}
      <div className="menu-layout">
        {/* Left: Category Sidebar Panel */}
        <CategoryPanel
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          dishesCount={dishes.length}
          categoryDishCount={categoryDishCount}
          onSave={handleSaveCategory}
          onUpdate={handleUpdateCategory}
          onDelete={handleDeleteCategory}
        />

        {/* Right: Dishes Main Area */}
        <div className="dishes-panel">
          {/* Toolbar: Search, Filters, View Modes */}
          <div className="dishes-toolbar">
            <div className="dishes-filter-group">
              {/* Search */}
              <div className="admin-search dishes-search mb-0">
                <MagnifyingGlass size={18} />
                <Form.Control
                  placeholder="Tìm món ăn theo tên hoặc mô tả..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Status Filter */}
              <Form.Select
                style={{
                  width: "auto",
                  minWidth: "140px",
                  height: "42px",
                  borderRadius: "8px",
                }}
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="available">Đang phục vụ</option>
                <option value="unavailable">Tạm hết món</option>
              </Form.Select>

              {/* Sort Filter */}
              <Form.Select
                style={{
                  width: "auto",
                  minWidth: "145px",
                  height: "42px",
                  borderRadius: "8px",
                }}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="default">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
                <option value="name_asc">Tên A-Z</option>
              </Form.Select>
            </div>

            {/* View Mode Toggle */}
            <div className="view-mode-toggle">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "grid" ? "active" : ""}`}
                title="Chế độ lưới ảnh"
                onClick={() => setViewMode("grid")}
              >
                <SquaresFour size={18} weight="bold" />
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "table" ? "active" : ""}`}
                title="Chế độ bảng chi tiết"
                onClick={() => setViewMode("table")}
              >
                <ListDashes size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Section Header */}
          <div className="d-flex align-items-center justify-content-between pt-1 border-top">
            <div>
              <h4 className="mb-0 fs-6 fw-bold text-dark">
                {activeCategoryName}
                <span className="text-muted fw-normal ms-2">
                  ({filteredDishes.length} món)
                </span>
              </h4>
            </div>
            {selectedCategory !== "all" && (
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

          {filteredDishes.length === 0 ? (
            <EmptyState
              title="Không tìm thấy món ăn nào"
              description="Thử thay đổi từ khóa tìm kiếm, bộ lọc trạng thái hoặc thêm món ăn mới vào danh mục này."
            />
          ) : viewMode === "grid" ? (
            <Row className="g-3">
              {filteredDishes.map((dish) => (
                <Col key={dish.id} xs={12} sm={6} lg={4} xl={4}>
                  <DishViewCard
                    dish={dish}
                    onClickView={() => setDetailModal({ show: true, dish })}
                    onClickEdit={() => handleOpenEditDish(dish)}
                    onClickDelete={() => handleDeleteDish(dish)}
                    onToggleStatus={() => handleToggleAvailability(dish.id)}
                  />
                </Col>
              ))}
            </Row>
          ) : (
            <div className="data-table-wrap table-panel">
            <DishViewTable
              dishes={filteredDishes}
              onClickView={(dish) => setDetailModal({ show: true, dish })}
              onClickEdit={(dish) => handleOpenEditDish(dish)}
              onClickDelete={(dish) => handleDeleteDish(dish)}
              onToggleStatus={(dishId) => handleToggleAvailability(dishId)}
            />
            </div>
          )}
        </div>
      </div>

      {/* --- MODAL Thêm / Chỉnh sửa món ăn (EditModal dùng chung) --- */}
      <EditModal
        show={dishModal.show}
        onHide={() => setDishModal({ show: false, mode: "create", dish: null })}
        onSubmit={handleSaveDish}
        mode={dishModal.mode}
        createTitle="Thêm món ăn mới vào thực đơn"
        editTitle="Chỉnh sửa thông tin món ăn"
        submitLabel={
          dishModal.mode === "create"
            ? "Thêm món vào thực đơn"
            : "Lưu thay đổi"
        }
      >
        <div className="row g-3">
          {/* Tên món */}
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

          {/* Danh mục */}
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

          {/* Giá bán */}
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

          {/* Trạng thái phục vụ */}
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

          {/* Hình ảnh món ăn (Bên trái) */}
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
                      <span style={{ fontSize: "11px", fontWeight: 600 }}>Tải ảnh</span>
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

          {/* Mô tả món ăn (Ngang hàng bên phải) */}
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
    </div>
  );
}
