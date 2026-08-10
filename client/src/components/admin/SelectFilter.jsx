import { Form } from "react-bootstrap";

function SelectFilter({ value, onChange, placeholder, options }) {
  return (
    <Form.Select value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.name}
        </option>
      ))}
    </Form.Select>
  );
}

export default SelectFilter;
