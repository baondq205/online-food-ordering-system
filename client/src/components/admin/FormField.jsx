import { useEffect, useState } from "react";
import { Button, Form } from "react-bootstrap";
import CustomButton from "../CustomButton";
import {
  FloppyDiskIcon,
  PencilSimpleIcon,
  PlusCircleIcon,
  XIcon,
} from "@phosphor-icons/react";
import AddressSearchInput from "../AddressSearchInput";

const DEFAULT_INITIAL_VALUES = {};

function FormField({
  fields = [],
  initialValues = DEFAULT_INITIAL_VALUES,
  isCreate = false,
  isEdit = false,
  isView = true,
  errors = {},
  onSubmit,
}) {
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [isEditing, setIsEditing] = useState(isEdit);

  useEffect(() => {
    setValues({ ...initialValues });
  }, [initialValues]);

  useEffect(() => {
    setIsEditing(isEdit);
  }, [isEdit]);

  const handleChange = (name, newValue) => {
    setValues((prevValues) => ({
      ...prevValues,
      [name]: newValue,
    }));
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setValues({ ...initialValues });
    setIsEditing(false);
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (onSubmit) {
      onSubmit(values);
    }
  };

  const normalizeOption = (option) => {
    if (typeof option === "string" || typeof option === "number") {
      return { value: option, label: option };
    }
    return option;
  };

  const isFormDisabled = isView && !isEditing && !isCreate;

  return (
    <Form onSubmit={handleSubmit}>
      {fields.map((field) => {
        const value = values[field.name] ?? "";
        const controlId = `admin-form-field-${field.name}`;
        const fieldError = errors[field.name];

        const isDisabled = isFormDisabled || field.disabled;

        if (field.type === "hidden") {
          return <Form.Control key={field.name} type="hidden" value={value} />;
        }

        return (
          <Form.Group className="mb-3" controlId={controlId} key={field.name}>
            {field.label && (
              <Form.Label className="fw-semibold">{field.label}</Form.Label>
            )}

            {field.type === "address-suggest" ? (
              <AddressSearchInput
                value={value}
                disabled={isDisabled}
                isInvalid={Boolean(fieldError)}
                placeholder={field.placeholder}
                onChangeText={(text) => {
                  handleChange(field.name, text);
                  handleChange("latitude", null);
                  handleChange("longitude", null);
                }}
                onSelectAddress={(detail) => {
                  handleChange(field.name, detail.fullAddress || detail.name || "");
                  handleChange("latitude", detail.latitude);
                  handleChange("longitude", detail.longitude);
                }}
              />
            ) : field.type === "textarea" ? (
              <Form.Control
                as="textarea"
                rows={field.rows || 3}
                placeholder={field.placeholder}
                value={value}
                disabled={isDisabled}
                isInvalid={Boolean(fieldError)}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
              />
            ) : field.type === "select" ? (
              <Form.Select
                value={value}
                disabled={isDisabled}
                isInvalid={Boolean(fieldError)}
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
            ) : field.type === "button-group" ? (
              <div className="d-flex flex-wrap gap-2">
                {field.options?.map((option, index) => {
                  const normalized = normalizeOption(option);
                  const selected = Array.isArray(value)
                    ? value.includes(normalized.value)
                    : false;
                  return (
                    <Button
                      key={normalized.value || index}
                      type="button"
                      size="sm"
                      variant={selected ? "dark" : "outline-secondary"}
                      disabled={isDisabled}
                      className="role-toggle-btn"
                      style={{
                        borderRadius: "8px",
                        fontWeight: 600,
                        fontSize: "13px",
                        padding: "6px 16px",
                        ...(selected
                          ? {
                              backgroundColor: "var(--admin-accent, var(--color-primary, #16A34A))",
                              borderColor: "var(--admin-accent, var(--color-primary, #16A34A))",
                              color: "#fff",
                            }
                          : {}),
                      }}
                      onClick={() => {
                        const current = Array.isArray(value) ? [...value] : [];
                        if (selected) {
                          handleChange(
                            field.name,
                            current.filter((v) => v !== normalized.value),
                          );
                        } else {
                          handleChange(field.name, [
                            ...current,
                            normalized.value,
                          ]);
                        }
                      }}
                    >
                      {normalized.label}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <Form.Control
                type={field.type || "text"}
                placeholder={field.placeholder}
                value={value}
                disabled={isDisabled}
                isInvalid={Boolean(fieldError)}
                onChange={(event) =>
                  handleChange(field.name, event.target.value)
                }
              />
            )}

            {fieldError ? (
              <Form.Control.Feedback type="invalid" className="d-block">
                {fieldError}
              </Form.Control.Feedback>
            ) : field.help ? (
              <Form.Text className="text-muted">{field.help}</Form.Text>
            ) : null}
          </Form.Group>
        );
      })}
      <div className="d-flex gap-2 justify-content-end mt-3">
        {isCreate && (
          <CustomButton variant="primary" type="submit">
            <PlusCircleIcon />
            Tạo mới
          </CustomButton>
        )}
        {isView && !isEditing && !isCreate && (
          <CustomButton onClick={handleEditClick}>
            <PencilSimpleIcon />
            Chỉnh sửa
          </CustomButton>
        )}
        {isEditing && !isCreate && (
          <>
            <CustomButton variant="secondary" onClick={handleCancelClick}>
              <XIcon />
              Hủy
            </CustomButton>
            <CustomButton type="submit">
              <FloppyDiskIcon />
              Lưu
            </CustomButton>
          </>
        )}
      </div>
    </Form>
  );
}

export default FormField;
