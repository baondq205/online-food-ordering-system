import { useState } from "react";
import { Button } from "react-bootstrap";
import {
  Plus,
  PencilSimple,
  Trash,
  SquaresFour,
  Tag,
  FloppyDisk,
  X,
  PlusIcon,
  SquaresFourIcon,
  FloppyDiskIcon,
  PencilSimpleIcon,
  TagIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";

export default function CategoryPanel({
  categories,
  selectedCategory,
  onSelectCategory,
  dishesCount,
  categoryDishCount,
  onSave,
  onUpdate,
  onDelete,
}) {
  // Internal UI state for inline add
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");

  // Internal UI state for inline edit
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");

  const handleStartAdd = () => {
    setNewName("");
    setIsAdding(true);
  };

  const handleCancelAdd = () => {
    setIsAdding(false);
    setNewName("");
  };

  const handleSaveAdd = async () => {
    if (!newName.trim()) return;
    await onSave(newName.trim());
    setIsAdding(false);
    setNewName("");
  };

  const handleStartEdit = (cate, e) => {
    e?.stopPropagation();
    setEditingId(cate.id);
    setEditingName(cate.name);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleSaveEdit = async (cateId) => {
    if (!editingName.trim()) return;
    await onUpdate(cateId, editingName.trim());
    setEditingId(null);
    setEditingName("");
  };

  return (
    <div className="category-panel">
      <div className="category-panel-header">
        <h3>Danh mục món</h3>
        <Button
          variant="link"
          size="sm"
          className="p-0 text-decoration-none fw-bold"
          style={{
            color: "var(--admin-accent, var(--color-primary, #16A34A))",
          }}
          onClick={handleStartAdd}
        >
          <PlusIcon size={16} weight="bold" className="me-1" />
          Thêm mới
        </Button>
      </div>

      <div className="category-list">
        {/* All Category Pill */}
        <div
          className={`category-item ${selectedCategory === "all" ? "active" : ""}`}
          onClick={() => onSelectCategory("all")}
        >
          <div className="category-item-content">
            <SquaresFourIcon size={18} weight="regular" />
            <span>Tất cả món</span>
          </div>
          <span className="category-badge">{dishesCount}</span>
        </div>

        {/* Category Items */}
        {categories.map((cate) =>
          editingId === cate.id ? (
            /* Inline Edit Mode */
            <div
              key={cate.id}
              className="category-item category-item-editing"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="category-add-form">
                <input
                  type="text"
                  className="category-add-input"
                  placeholder="Nhập tên danh mục..."
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSaveEdit(cate.id);
                    if (e.key === "Escape") handleCancelEdit();
                  }}
                  autoFocus
                />
                <div className="category-add-actions">
                  <button
                    type="button"
                    className="category-add-btn save"
                    title="Lưu thay đổi"
                    onClick={() => handleSaveEdit(cate.id)}
                  >
                    <FloppyDiskIcon size={15} weight="bold" />
                    Lưu
                  </button>
                  <button
                    type="button"
                    className="category-add-btn cancel"
                    title="Hủy"
                    onClick={handleCancelEdit}
                  >
                    <X size={15} weight="bold" />
                    Hủy
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Normal Display Mode */
            <div
              key={cate.id}
              className={`category-item ${selectedCategory === cate.id ? "active" : ""}`}
              onClick={() => onSelectCategory(cate.id)}
            >
              <div className="category-item-content">
                <TagIcon size={18} weight="regular" />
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
                    onClick={(e) => handleStartEdit(cate, e)}
                  >
                    <PencilSimpleIcon size={14} weight="bold" />
                  </button>
                  <button
                    type="button"
                    className="category-action-btn text-danger"
                    title="Xóa danh mục"
                    onClick={(e) => onDelete(cate, e)}
                  >
                    <TrashIcon size={14} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          ),
        )}

        {/* Inline Add Category Card */}
        {isAdding && (
          <div className="category-item category-item-adding">
            <div className="category-add-form">
              <input
                type="text"
                className="category-add-input"
                placeholder="Nhập tên danh mục..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveAdd();
                  if (e.key === "Escape") handleCancelAdd();
                }}
                autoFocus
              />
              <div className="category-add-actions">
                <button
                  type="button"
                  className="category-add-btn save"
                  title="Lưu danh mục"
                  onClick={handleSaveAdd}
                >
                  <FloppyDiskIcon size={15} weight="bold" />
                  Lưu
                </button>
                <button
                  type="button"
                  className="category-add-btn cancel"
                  title="Hủy"
                  onClick={handleCancelAdd}
                >
                  <XIcon size={15} weight="bold" />
                  Hủy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
