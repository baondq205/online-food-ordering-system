import { Nav } from "react-bootstrap";

function OrderStatusTab({
  orderStatuses = [],
  activeStatus = "",
  onSelectStatus,
}) {
  return (
    <div className="order-status-tabs-container mb-4 overflow-x-auto pb-1">
      <Nav variant="pills" className="flex-nowrap gap-2">
        {orderStatuses.map((status) => {
          const isActive = activeStatus === status.key;
          return (
            <Nav.Item key={status.key}>
              <Nav.Link
                active={isActive}
                onClick={() => onSelectStatus && onSelectStatus(status.key)}
                className={`px-3 py-2 rounded-pill fw-semibold text-nowrap transition-all ${
                  isActive
                    ? "bg-success text-white shadow-sm"
                    : "bg-white text-secondary border border-light-subtle hover-bg-light"
                }`}
                style={{
                  fontSize: "0.875rem",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                {status.label}
              </Nav.Link>
            </Nav.Item>
          );
        })}
      </Nav>
    </div>
  );
}

export default OrderStatusTab;
