import {
  EyeClosedIcon,
  EyeIcon,
  TrashIcon,
  TrashSimpleIcon,
} from "@phosphor-icons/react";
import { EmptyState } from "../../screens/admin/AdminComponents";
import { Button, Table } from "react-bootstrap";

function DataTable({
  columns,
  rows,
  onView,
  onDelete,
  emptyText = "Không tìm thấy dữ liệu phù hợp.",
}) {
  if (!rows.length)
    return <EmptyState title="Không có dữ liệu" description={emptyText} />;
  return (
    <div className="data-table-wrap">
      <Table responsive hover className="admin-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            {onView && (
              <th>
                <span className="visually-hidden">Thao tác</span>
              </th>
            )}
            {onDelete && <th></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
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
                    onClick={() => onView(row)}
                    aria-label={`Xem chi tiết ${row.id}`}
                    className="d-inline-flex align-items-center justify-content-center"
                  >
                    <span className="d-inline-flex align-items-center justify-content-center">
                      <EyeIcon size={17} />
                    </span>
                  </Button>
                </td>
              )}

              {onDelete && (
                <td className="table-action">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(row)}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <span className="d-inline-flex align-items-center justify-content-center">
                      <TrashIcon size={17} weight="bold" color="#fff" />
                    </span>
                  </Button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export default DataTable;
