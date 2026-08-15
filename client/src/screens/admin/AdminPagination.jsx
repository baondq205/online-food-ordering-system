import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import "./AdminPagination.css";

function AdminPagination({ page = 0, totalPages, onPageChange }) {
  if (totalPages <= 0) return null;

  const getPageNumbers = () => {
    const pages = [];

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }

    pages.push(1);

    if (page <= 3) {
      pages.push(2, 3, 4, "…end");
    } else if (page >= totalPages - 2) {
      pages.push("…start", totalPages - 3, totalPages - 2, totalPages - 1);
    } else {
      pages.push("…start", page - 1, page, page + 1, "…end");
    }

    pages.push(totalPages);
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="admin-pagination-bar">
      <nav className="admin-pagination" aria-label="Phân trang">
        <button
          type="button"
          className="pg-btn pg-nav"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Trang trước"
        >
          <CaretLeft size={16} weight="bold" />
        </button>

        {pageNumbers.map((item, idx) => {
          if (typeof item === "string") {
            return (
              <span key={item + idx} className="pg-ellipsis">
                …
              </span>
            );
          }

          const isActive = item === page;
          return (
            <button
              key={item}
              type="button"
              className={`pg-btn pg-num${isActive ? " pg-active" : ""}`}
              onClick={() => onPageChange(item)}
              aria-current={isActive ? "page" : undefined}
              aria-label={`Trang ${item}`}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          className="pg-btn pg-nav"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Trang sau"
        >
          <CaretRight size={16} weight="bold" />
        </button>

        <span className="pg-indicator">{page}</span>
      </nav>
    </div>
  );
}

export default AdminPagination;

