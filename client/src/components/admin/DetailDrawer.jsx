import { Offcanvas } from "react-bootstrap";

function DetailDrawer({ show, onHide, title, children }) {
  return (
    <Offcanvas
      show={show}
      onHide={onHide}
      placement="end"
      className="detail-drawer"
    >
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>
            {title}
        </Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        {children}
      </Offcanvas.Body>

    </Offcanvas>
  );
}

export default DetailDrawer;
