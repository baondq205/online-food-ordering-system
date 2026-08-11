import { Pagination } from "react-bootstrap";

function AdminPagination({
  page = 1,
  numbers,
  text,
  limit = 10,
  onPageChange,
}) {
  const totalPages = Math.ceil(numbers / limit);

  const renderPaginationItems = () => {
    let items = [];

    if (totalPages <= 0) return items;

    let startPage = Math.max(2, page - 1);
    let endPage = Math.min(totalPages - 1, page + 1);

    if (page === 1) {
      endPage = Math.min(totalPages - 1, page + 2);
    }
    if (page === totalPages) {
      startPage = Math.max(2, page - 2);
    }

    items.push(
      <Pagination.Item
        key={1}
        active={page === 1}
        onClick={() => onPageChange(1)}
      >
        1
      </Pagination.Item>,
    );

    if (startPage > 2) {
      items.push(<Pagination.Ellipsis key="ellipsis-start" disabled />);
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={page === i}
          onClick={() => onPageChange(i)}
        >
          {i}
        </Pagination.Item>,
      );
    }

    if (endPage < totalPages - 1) {
      items.push(<Pagination.Ellipsis key="ellipsis-end" disabled />);
    }

    if (totalPages > 1) {
      items.push(
        <Pagination.Item
          key={totalPages}
          active={page === totalPages}
          onClick={() => onPageChange(totalPages)}
        >
          {totalPages}
        </Pagination.Item>,
      );
    }

    return items;
  };
  return (
    <div className="table-pagination d-flex align-items-center mt-3 pb-3">
      <div className="d-flex justify-content-center flex-grow-1 basis-0">
        <Pagination size="sm" className="mb-0">
          <Pagination.Prev
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          />

          {renderPaginationItems()}

          <Pagination.Next
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          />
        </Pagination>
      </div>
    </div>
  );
}

export default AdminPagination;
