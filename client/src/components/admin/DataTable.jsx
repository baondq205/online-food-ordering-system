import { EyeIcon, TrashIcon } from "@phosphor-icons/react";
import { EmptyState } from "../../screens/admin/AdminComponents";
import { Button, Table } from "react-bootstrap";

function DataTable({
  columns,
  rows = [],
  onView,
  onDelete,
  onRowClick,
  loading = false,
  skeletonRowCount = 5,
  emptyText = "Không tìm thấy dữ liệu phù hợp.",
}) {
  const hasRowClick = Boolean(onRowClick || onView);
  const handleRowClick = (row) => {
    if (onRowClick) {
      onRowClick(row);
    } else if (onView) {
      onView(row);
    }
  };

  if (!loading && (!rows || rows.length === 0)) {
    return <EmptyState title="Không có dữ liệu" description={emptyText} />;
  }

  return (
    <div className="data-table-wrap">
      <Table responsive hover className="admin-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {onView && (
              <th className="table-action">
                <span className="visually-hidden">Thao tác</span>
              </th>
            )}
            {onDelete && <th className="table-action"></th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: skeletonRowCount }).map((_, index) => (
              <tr key={`skeleton-${index}`}>
                {columns.map((c, colIndex) => (
                  <td key={`skeleton-col-${c.key}-${colIndex}`}>
                    <span
                      className={`skeleton-cell-bar ${
                        colIndex === 0
                          ? "short"
                          : colIndex === 1
                          ? "medium"
                          : ""
                      }`}
                    />
                  </td>
                ))}
                {onView && (
                  <td className="table-action">
                    <span className="skeleton-cell-bar short mx-auto" />
                  </td>
                )}
                {onDelete && (
                  <td className="table-action">
                    <span className="skeleton-cell-bar short mx-auto" />
                  </td>
                )}
              </tr>
            ))
          ) : (
            rows.map((row) => (
              <tr
                key={row.id}
                className={hasRowClick ? "table-row-clickable" : ""}
                onClick={() => handleRowClick(row)}
              >
                {columns.map((c) => (
                  <td key={c.key}>
                    {c.render ? c.render(row[c.key], row) : row[c.key]}
                  </td>
                ))}
                {onView && (
                  <td className="table-action">
                    <Button
                      variant="light"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onView(row);
                      }}
                      aria-label={`Xem chi tiết ${row.id}`}
                      className="table-action-btn"
                      style={{
                        width: "36px",
                        height: "36px",
                        padding: 0,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "10px",
                        border: "1px solid #e2e8f0",
                        backgroundColor: "#f8fafc",
                      }}
                    >
                      <EyeIcon size={18} className="text-secondary" style={{ flexShrink: 0 }} />
                    </Button>
                  </td>
                )}

                {onDelete && (
                  <td className="table-action">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(row);
                      }}
                      aria-label={`Xóa ${row.id}`}
                      className="table-action-btn"
                      style={{
                        width: "36px",
                        height: "36px",
                        padding: 0,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: "10px",
                        backgroundColor: "#ef4444",
                        borderColor: "#ef4444",
                      }}
                    >
                      <TrashIcon size={18} weight="bold" color="#fff" style={{ flexShrink: 0 }} />
                    </Button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </Table>
    </div>
  );
}

export default DataTable;
