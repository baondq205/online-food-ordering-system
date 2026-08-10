
import { EyeClosedIcon } from '@phosphor-icons/react';

function DataTable({columns, rows, onView, emptyText = "Không tìm thấy dữ liệu phù hợp.",}) {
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
                  >
                    <EyeClosedIcon size={17} />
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