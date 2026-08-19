import { useState, useMemo } from "react";
import {
  Button,
  Form,
  Modal,
  Badge,
  InputGroup,
  Table,
} from "react-bootstrap";
import {
  Plus,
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
} from "@phosphor-icons/react";
import { PageHeader, AddButton, EmptyState } from "../admin/AdminComponents";
import { useToast } from "../../contexts/ToastContext";
import { useConfirm } from "../../contexts/ConfirmContext";
import { authApis, CATE_ENDPOINTS, DISH_ENDPOINTS } from "../../configs/Apis";
import { formatVND } from "../admin/mockData";
import "./MenuManagement.css";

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
    description: "Cơm tấm hạt dẻo thơm, sườn nướng mật ong đậm đà, bì giòn, chả trứng hấp béo ngậy kèm nước mắm chua ngọt.",
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-10",
  },
  {
    id: 102,
    name: "Phở Bò Tái Nạm Hà Nội",
    categoryId: 2,
    categoryName: "Bún - Phở - Mì",
    price: 60000,
    description: "Nước dùng ninh xương 24h thơm hương quế hồi, thịt bò tái mềm tươi ngon và nạm giòn sần sật.",
    imageUrl: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-11",
  },
  {
    id: 103,
    name: "Bún Chả Hà Nội Truyền Thống",
    categoryId: 2,
    categoryName: "Bún - Phở - Mì",
    price: 50000,
    description: "Chả viên nướng than hoa thơm lừng ăn kèm bún tươi, đu đủ cà rốt giòn ngọt và rau sống các loại.",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-12",
  },
  {
    id: 104,
    name: "Nem Rán Giòn Rụm (6 cuốn)",
    categoryId: 3,
    categoryName: "Món khai vị & Ăn vặt",
    price: 45000,
    description: "Vỏ nem giòn tan, nhân thịt băm, mộc nhĩ, miến xào thơm ngon ăn kèm sốt chấm hảo hạng.",
    imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-13",
  },
  {
    id: 105,
    name: "Trà Đào Cam Sả Tươi Mát",
    categoryId: 4,
    categoryName: "Đồ uống & Trà sữa",
    price: 35000,
    description: "Trà đào thơm nức hòa quyện cùng vị thanh mát của cam tươi và hương thơm sả dễ chịu.",
    imageUrl: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    isAvailable: true,
    createdAt: "2026-08-14",
  },
  {
    id: 106,
    name: "Chè Khúc Bạch Hạnh Nhân",
    categoryId: 5,
    categoryName: "Tráng miệng",
    price: 32000,
    description: "Từng miếng khúc bạch phô mai béo ngậy, hạt hạnh nhân giòn rụm kết hợp nước đường phèn nhãn ngọt mát.",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80",
    isAvailable: false,
    createdAt: "2026-08-15",
  },
];

export default function MenuManagement() {
  const showToast = useToast();
  const confirm = useConfirm();

  // States
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [dishes, setDishes] = useState(INITIAL_DISHES);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("default");
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'table'

  // Modal States
  const [categoryModal, setCategoryModal] = useState({
    show: false,
    mode: "create", // 'create' | 'edit'
    category: null,
  });
  const [dishModal, setDishModal] = useState({
    show: false,
    mode: "create", // 'create' | 'edit'
    dish: null,
  });
  const [detailModal, setDetailModal] = useState({
    show: false,
    dish: null,
  });

  // Form States for Category
  const [categoryForm, setCategoryForm] = useState({ name: "" });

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
        if (selectedCategory !== "all" && dish.categoryId !== Number(selectedCategory)) {
          return false;
        }
        // Filter by availability
        if (availabilityFilter === "available" && !dish.isAvailable) return false;
        if (availabilityFilter === "unavailable" && dish.isAvailable) return false;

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
  const handleOpenCreateCategory = () => {
    setCategoryForm({ name: "" });
    setCategoryModal({ show: true, mode: "create", category: null });
  };

  const handleOpenEditCategory = (cate, e) => {
    e?.stopPropagation();
    setCategoryForm({ name: cate.name });
    setCategoryModal({ show: true, mode: "edit", category: cate });
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      showToast?.("Vui lòng nhập tên danh mục", "danger", "Lỗi");
      return;
    }

    try {
      if (categoryModal.mode === "create") {
        const newCategory = {
          id: Date.now(),
          name: categoryForm.name.trim(),
        };

        // Call API if available
        try {
          await authApis.post(CATE_ENDPOINTS.CREATE, {
            name: categoryForm.name.trim(),
          });
        } catch {
          // Fallback
        }

        setCategories((prev) => [...prev, newCategory]);
        showToast?.("Đã tạo danh mục mới thành công!", "success", "Thông báo");
      } else {
        const updatedCategory = {
          ...categoryModal.category,
          name: categoryForm.name.trim(),
        };
        setCategories((prev) =>
          prev.map((c) => (c.id === updatedCategory.id ? updatedCategory : c))
        );
        // Cập nhật tên danh mục trong các món
        setDishes((prev) =>
          prev.map((d) =>
            d.categoryId === updatedCategory.id
              ? { ...d, categoryName: updatedCategory.name }
              : d
          )
        );
        showToast?.("Đã cập nhật danh mục thành công!", "success", "Thông báo");
      }
      setCategoryModal({ show: false, mode: "create", category: null });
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
      categoryId: selectedCategory !== "all" ? selectedCategory : (categories[0]?.id || ""),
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

    const matchedCate = categories.find((c) => c.id === Number(dishForm.categoryId));

    try {
      if (dishModal.mode === "create") {
        const newDish = {
          id: Date.now(),
          name: dishForm.name.trim(),
          categoryId: Number(dishForm.categoryId),
          categoryName: matchedCate?.name || "Chung",
          price: Number(dishForm.price),
          description: dishForm.description.trim(),
          imageUrl: imagePreview || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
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
          prev.map((d) => (d.id === updatedDish.id ? updatedDish : d))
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
            "Cập nhật"
          );
          return { ...d, isAvailable: nextStatus };
        }
        return d;
      })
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
      : categories.find((c) => c.id === Number(selectedCategory))?.name || "Danh mục";

  return (
    <div className="menu-management admin-container">
      {/* Header & Quick Action */}
      <PageHeader
        title="Quản lý thực đơn"
        description="Quản lý danh mục, cập nhật giá bán, hình ảnh món ăn và trạng thái phục vụ của nhà hàng."
        actions={
          <div className="d-flex gap-2">
            <Button
              variant="outline-dark"
              className="d-flex align-items-center gap-2"
              onClick={handleOpenCreateCategory}
            >
              <FolderPlus size={18} weight="bold" />
              Thêm danh mục
            </Button>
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
        <div className="category-panel">
          <div className="category-panel-header">
            <h3>Danh mục món</h3>
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none fw-bold"
              style={{ color: "var(--admin-accent, var(--color-primary, #16A34A))" }}
              onClick={handleOpenCreateCategory}
            >
              <Plus size={16} weight="bold" className="me-1" />
              Thêm mới
            </Button>
          </div>

          <div className="category-list">
            {/* All Category Pill */}
            <div
              className={`category-item ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              <div className="category-item-content">
                <SquaresFour size={18} weight="regular" />
                <span>Tất cả món</span>
              </div>
              <span className="category-badge">{dishes.length}</span>
            </div>

            {/* Category Items */}
            {categories.map((cate) => (
              <div
                key={cate.id}
                className={`category-item ${selectedCategory === cate.id ? "active" : ""}`}
                onClick={() => setSelectedCategory(cate.id)}
              >
                <div className="category-item-content">
                  <Tag size={18} weight="regular" />
                  <span title={cate.name}>{cate.name}</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="category-badge">
                    {categoryDishCount[cate.id] || 0}
                  </span>
                  <div className="category-actions">
                    <button
                      type="button"
                      className="category-action-btn"
                      title="Sửa tên danh mục"
                      onClick={(e) => handleOpenEditCategory(cate, e)}
                    >
                      <PencilSimple size={14} weight="bold" />
                    </button>
                    <button
                      type="button"
                      className="category-action-btn text-danger"
                      title="Xóa danh mục"
                      onClick={(e) => handleDeleteCategory(cate, e)}
                    >
                      <Trash size={14} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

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
                style={{ width: "auto", minWidth: "140px", height: "42px", borderRadius: "8px" }}
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="available">Đang phục vụ</option>
                <option value="unavailable">Tạm hết món</option>
              </Form.Select>

              {/* Sort Filter */}
              <Form.Select
                style={{ width: "auto", minWidth: "145px", height: "42px", borderRadius: "8px" }}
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

          {/* Dishes List Render */}
          {filteredDishes.length === 0 ? (
            <EmptyState
              title="Không tìm thấy món ăn nào"
              description="Thử thay đổi từ khóa tìm kiếm, bộ lọc trạng thái hoặc thêm món ăn mới vào danh mục này."
            />
          ) : viewMode === "grid" ? (
            /* Grid View (Cards) - Clean, Bright, No Dark Overlays */
            <div className="dishes-grid">
              {filteredDishes.map((dish) => (
                <div key={dish.id} className="dish-card">
                  <div className="dish-card-media">
                    {dish.imageUrl ? (
                      <img
                        src={dish.imageUrl}
                        alt={dish.name}
                        className="dish-card-image"
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";
                        }}
                      />
                    ) : (
                      <div className="dish-card-placeholder">
                        <BowlFood size={42} weight="duotone" />
                      </div>
                    )}
                    <span
                      className={`dish-status-tag ${dish.isAvailable ? "available" : "unavailable"}`}
                    >
                      {dish.isAvailable ? "● Đang bán" : "○ Hết món"}
                    </span>
                  </div>

                  <div className="dish-card-body">
                    <span className="dish-category-label">{dish.categoryName}</span>
                    <h5 className="dish-name" title={dish.name}>
                      {dish.name}
                    </h5>
                    <p className="dish-description">{dish.description || "Chưa có mô tả chi tiết."}</p>

                    <div className="dish-card-footer">
                      <span className="dish-price">{formatVND(dish.price)}</span>
                      <div className="dish-actions">
                        <button
                          type="button"
                          className="dish-btn-icon"
                          title="Xem chi tiết"
                          onClick={() => setDetailModal({ show: true, dish })}
                        >
                          <Eye size={16} weight="regular" />
                        </button>
                        <button
                          type="button"
                          className="dish-btn-icon"
                          title="Chỉnh sửa món"
                          onClick={() => handleOpenEditDish(dish)}
                        >
                          <PencilSimple size={16} weight="regular" />
                        </button>
                        <button
                          type="button"
                          className="dish-btn-icon delete"
                          title="Xóa món"
                          onClick={() => handleDeleteDish(dish)}
                        >
                          <Trash size={16} weight="regular" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Table View */
            <div className="data-table-wrap table-panel">
              <Table hover responsive className="admin-table mb-0">
                <thead>
                  <tr>
                    <th style={{ width: "70px" }}>Ảnh</th>
                    <th>Tên món ăn</th>
                    <th>Danh mục</th>
                    <th>Giá bán</th>
                    <th>Trạng thái</th>
                    <th className="text-end">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDishes.map((dish) => (
                    <tr key={dish.id}>
                      <td>
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          style={{
                            width: "48px",
                            height: "48px",
                            borderRadius: "8px",
                            objectFit: "cover",
                          }}
                        />
                      </td>
                      <td>
                        <strong className="d-block">{dish.name}</strong>
                        <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: "260px" }}>
                          {dish.description}
                        </small>
                      </td>
                      <td>
                        <Badge bg="light" text="dark" className="border">
                          {dish.categoryName}
                        </Badge>
                      </td>
                      <td>
                        <span className="fw-bold">{formatVND(dish.price)}</span>
                      </td>
                      <td>
                        <Form.Check
                          type="switch"
                          id={`dish-switch-${dish.id}`}
                          label={dish.isAvailable ? "Đang bán" : "Tạm hết"}
                          checked={dish.isAvailable}
                          onChange={() => handleToggleAvailability(dish.id)}
                          className="fw-semibold text-xs"
                        />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button
                            variant="light"
                            size="sm"
                            className="p-1"
                            title="Xem chi tiết"
                            onClick={() => setDetailModal({ show: true, dish })}
                          >
                            <Eye size={16} />
                          </Button>
                          <Button
                            variant="light"
                            size="sm"
                            className="p-1"
                            title="Chỉnh sửa"
                            onClick={() => handleOpenEditDish(dish)}
                          >
                            <PencilSimple size={16} />
                          </Button>
                          <Button
                            variant="light"
                            size="sm"
                            className="p-1 text-danger"
                            title="Xóa"
                            onClick={() => handleDeleteDish(dish)}
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </div>

      {/* --- MODAL 1: Tạo / Sửa Danh mục --- */}
      <Modal
        show={categoryModal.show}
        onHide={() => setCategoryModal({ show: false, mode: "create", category: null })}
        centered
      >
        <Form onSubmit={handleSaveCategory}>
          <Modal.Header closeButton>
            <Modal.Title className="fs-5 fw-bold">
              {categoryModal.mode === "create" ? "Tạo danh mục mới" : "Đổi tên danh mục"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">
                Tên danh mục <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="text"
                placeholder="Ví dụ: Món khai vị, Đồ uống, Món chính..."
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ name: e.target.value })}
                autoFocus
                required
              />
              <Form.Text className="text-muted">
                Danh mục giúp khách hàng dễ dàng tìm kiếm và chọn món hơn.
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="light"
              onClick={() => setCategoryModal({ show: false, mode: "create", category: null })}
            >
              Hủy
            </Button>
            <Button variant="dark" type="submit">
              {categoryModal.mode === "create" ? "Tạo danh mục" : "Lưu thay đổi"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- MODAL 2: Tạo / Sửa Món ăn --- */}
      <Modal
        show={dishModal.show}
        onHide={() => setDishModal({ show: false, mode: "create", dish: null })}
        size="lg"
        centered
      >
        <Form onSubmit={handleSaveDish}>
          <Modal.Header closeButton>
            <Modal.Title className="fs-5 fw-bold">
              {dishModal.mode === "create" ? "Thêm món ăn mới vào thực đơn" : "Chỉnh sửa thông tin món ăn"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="row g-3">
              {/* Tên món */}
              <div className="col-md-8">
                <Form.Group>
                  <Form.Label className="fw-semibold">
                    Tên món ăn <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Control
                    type="text"
                    placeholder="Ví dụ: Cơm tấm sườn bì chả, Phở bò tái nạm..."
                    value={dishForm.name}
                    onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                    required
                  />
                </Form.Group>
              </div>

              {/* Danh mục */}
              <div className="col-md-4">
                <Form.Group>
                  <Form.Label className="fw-semibold">
                    Danh mục <span className="text-danger">*</span>
                  </Form.Label>
                  <Form.Select
                    value={dishForm.categoryId}
                    onChange={(e) => setDishForm({ ...dishForm, categoryId: e.target.value })}
                    required
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>

              {/* Giá bán */}
              <div className="col-md-6">
                <Form.Group>
                  <Form.Label className="fw-semibold">
                    Giá bán (VNĐ) <span className="text-danger">*</span>
                  </Form.Label>
                  <InputGroup>
                    <Form.Control
                      type="number"
                      min="1000"
                      step="500"
                      placeholder="50000"
                      value={dishForm.price}
                      onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                      required
                    />
                    <InputGroup.Text>₫</InputGroup.Text>
                  </InputGroup>
                </Form.Group>
              </div>

              {/* Trạng thái phục vụ */}
              <div className="col-md-6 d-flex align-items-center pt-md-4">
                <Form.Check
                  type="switch"
                  id="modal-dish-available-switch"
                  label="Món ăn đang sẵn sàng phục vụ khách"
                  checked={dishForm.isAvailable}
                  onChange={(e) => setDishForm({ ...dishForm, isAvailable: e.target.checked })}
                  className="fw-semibold"
                />
              </div>

              {/* Mô tả món ăn */}
              <div className="col-12">
                <Form.Group>
                  <Form.Label className="fw-semibold">Mô tả món ăn</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Mô tả nguyên liệu, hương vị đặc trưng của món..."
                    value={dishForm.description}
                    onChange={(e) => setDishForm({ ...dishForm, description: e.target.value })}
                  />
                </Form.Group>
              </div>

              {/* Tải ảnh món ăn */}
              <div className="col-12">
                <Form.Group>
                  <Form.Label className="fw-semibold">Hình ảnh món ăn</Form.Label>
                  {imagePreview ? (
                    <div className="image-preview-wrapper mb-2">
                      <img src={imagePreview} alt="Preview" className="image-preview-img" />
                      <button
                        type="button"
                        className="image-remove-btn"
                        onClick={() => {
                          setImagePreview("");
                          setDishForm((prev) => ({ ...prev, imageFile: null, imageUrl: "" }));
                        }}
                      >
                        <X size={16} weight="bold" />
                      </button>
                    </div>
                  ) : (
                    <label className="image-upload-zone d-block mb-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="d-none"
                      />
                      <UploadSimple size={32} weight="regular" className="text-muted mb-2" />
                      <div className="fw-semibold text-dark">Nhấp để tải lên ảnh món ăn</div>
                      <small className="text-muted">Hỗ trợ PNG, JPG, WEBP (Khuyên dùng tỉ lệ 4:3 hoặc 1:1)</small>
                    </label>
                  )}
                </Form.Group>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="light"
              onClick={() => setDishModal({ show: false, mode: "create", dish: null })}
            >
              Hủy
            </Button>
            <Button variant="dark" type="submit">
              {dishModal.mode === "create" ? "Thêm món vào thực đơn" : "Lưu thay đổi"}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* --- MODAL 3: Chi tiết món ăn --- */}
      <Modal
        show={detailModal.show}
        onHide={() => setDetailModal({ show: false, dish: null })}
        centered
      >
        {detailModal.dish && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="fs-5 fw-bold">Chi tiết món ăn</Modal.Title>
            </Modal.Header>
            <Modal.Body className="p-0">
              <div style={{ maxHeight: "240px", overflow: "hidden", background: "#f7f5f3" }}>
                <img
                  src={detailModal.dish.imageUrl}
                  alt={detailModal.dish.name}
                  style={{ width: "100%", height: "240px", objectFit: "cover" }}
                />
              </div>
              <div className="p-3">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="badge bg-light text-dark border mb-1">
                      {detailModal.dish.categoryName}
                    </span>
                    <h4 className="fw-bold mb-1">{detailModal.dish.name}</h4>
                  </div>
                  <span className="fs-4 fw-bold text-danger">
                    {formatVND(detailModal.dish.price)}
                  </span>
                </div>

                <p className="text-secondary mb-3">{detailModal.dish.description || "Chưa có mô tả."}</p>

                <div className="border-top pt-2 d-flex justify-content-between align-items-center">
                  <span className="text-muted fs-6">Trạng thái phục vụ:</span>
                  <Badge bg={detailModal.dish.isAvailable ? "success" : "danger"}>
                    {detailModal.dish.isAvailable ? "Đang phục vụ" : "Tạm hết món"}
                  </Badge>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="light"
                onClick={() => setDetailModal({ show: false, dish: null })}
              >
                Đóng
              </Button>
              <Button
                variant="dark"
                onClick={() => {
                  const d = detailModal.dish;
                  setDetailModal({ show: false, dish: null });
                  handleOpenEditDish(d);
                }}
              >
                <PencilSimple size={16} className="me-1" />
                Chỉnh sửa món này
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
}
