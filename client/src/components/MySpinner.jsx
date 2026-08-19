import { Spinner } from "react-bootstrap";

function MySpinner() {
    return (
        <div className="d-flex justify-content-center align-items-center py-4">
            <Spinner animation="border" style={{ color: 'var(--color-primary, #16A34A)' }} />
        </div>
    );
}

export default MySpinner;