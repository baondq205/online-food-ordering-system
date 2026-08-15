import { Spinner } from "react-bootstrap";

function MySpinner() {
    return (
        <div className="d-flex justify-content-center align-items-center py-4">
            <Spinner animation="border" style={{ color: '#cc3812' }} />
        </div>
    );
}

export default MySpinner;