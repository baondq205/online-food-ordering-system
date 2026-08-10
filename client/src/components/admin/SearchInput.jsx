import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Form } from "react-bootstrap";

function SearchInput({ value, onChange, placeholder = "Tìm kiếm" }) {
  return (
    <div className="admin-search">
      <MagnifyingGlassIcon size={18} aria-hidden="true" />
      <Form.Control
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

export default SearchInput;