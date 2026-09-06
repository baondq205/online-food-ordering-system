import { Form } from "react-bootstrap";
import "./style/SelectFilter.css";

function SelectFilter({ value, onChange, placeholder, options = [], className = "" }) {
  return (
    <div className={`select-filter-wrap ${className}`.trim()}>
      <Form.Select
        className="select-filter-control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </Form.Select>
    </div>
  );
}

export default SelectFilter;

