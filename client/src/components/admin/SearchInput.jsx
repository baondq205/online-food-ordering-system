import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Form } from "react-bootstrap";
import "./style/SearchInput.css";

function SearchInput({ value, onChange, placeholder = "Tìm kiếm", className = "" }) {
  return (
    <div className={`search-input-wrap ${className}`.trim()}>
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
