import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";

function FormField({fields = [], initialValues = {}, readOnly = false}) {
  const [values, setValues] = useState(() => ({ ...initialValues }));

  useEffect(() => {
    setValues({ ...initialValues });
  }, [initialValues]);

  const handleChange = (name, newValue) => {
    setValues((prevValues) => ({
      ...prevValues,
      [name]: newValue,
    }));
  };

  const normalizeOption = (option) => {
    if (typeof option === "string" || typeof option === "number") {
      return { value: option, label: option };
    }
    return option;
  };

  return (
    <>
      {fields.map((field) => {
        const value = values[field.name] ?? "";
        const controlId = `admin-form-field-${field.name}`;

        const isDisabled = readOnly || field.disabled;

        if (field.type === "hidden") {
          return <Form.Control key={field.name} type="hidden" value={value} />;
        }

        return (
          <Form.Group className="mb-3" controlId={controlId} key={field.name}>
            {field.label && (
              <Form.Label className="fw-semibold">{field.label}</Form.Label>
            )}

            {field.type === "textarea" ? (
              <Form.Control
                as="textarea"
                rows={field.rows || 3}
                placeholder={field.placeholder}
                value={value}
                disabled={isDisabled}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
              />
            ) : field.type === "select" ? (
              <Form.Select
                value={value}
                disabled={isDisabled}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
              >
                <option value="">{field.placeholder || "Chọn..."}</option>
                {field.options?.map((option, index) => {
                  const normalized = normalizeOption(option);
                  return (
                    <option
                      key={normalized.value || index}
                      value={normalized.value}
                    >
                      {normalized.label}
                    </option>
                  );
                })}
              </Form.Select>
            ) : (
              <Form.Control
                type={field.type || "text"}
                placeholder={field.placeholder}
                value={value}
                disabled={isDisabled}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
              />
            )}

            {field.help && (
              <Form.Text className="text-muted">{field.help}</Form.Text>
            )}
          </Form.Group>
        );
      })}
    </>
  );
}

export default FormField;
