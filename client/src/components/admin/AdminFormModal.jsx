import { useEffect, useMemo, useState } from 'react'
import { Button, Form, Modal } from 'react-bootstrap'

const normalizeOption = (option) => {
    if (typeof option === 'string') return { value: option, label: option }
    return option
}

export default function AdminFormModal({
    show,
    onHide,
    title,
    fields = [],
    initialValues = {},
    onSubmit,
    submitLabel = 'Lưu',
    cancelLabel = 'Hủy',
    submitVariant = 'dark',
}) {
    const [values, setValues] = useState(() => ({ ...initialValues }))

    useEffect(() => {
        if (show) {
            setValues({ ...initialValues })
        }
    }, [initialValues, show])

    const handleChange = (name, value) => {
        setValues((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = (event) => {
        event.preventDefault()
        onSubmit?.(values)
    }

    const formValid = useMemo(
        () => fields.every((field) => {
            if (!field.required) return true
            const value = values[field.name]
            return value !== undefined && String(value).trim().length > 0
        }),
        [fields, values]
    )

    const renderField = (field) => {
        const value = values[field.name] ?? ''
        const controlId = `admin-form-field-${field.name}`

        if (field.type === 'hidden') {
            return <Form.Control key={field.name} type="hidden" value={value} />
        }

        return (
            <Form.Group className="mb-3" controlId={controlId} key={field.name}>
                {field.label && <Form.Label>{field.label}</Form.Label>}

                {field.type === 'textarea' ? (
                    <Form.Control
                        as="textarea"
                        rows={field.rows || 3}
                        placeholder={field.placeholder}
                        value={value}
                        disabled={field.disabled}
                        onChange={(event) => handleChange(field.name, event.target.value)}
                    />
                ) : field.type === 'select' ? (
                    <Form.Select
                        value={value}
                        disabled={field.disabled}
                        onChange={(event) => handleChange(field.name, event.target.value)}
                    >
                        <option value="">{field.placeholder || 'Chọn...'}</option>
                        {field.options?.map((option) => {
                            const normalized = normalizeOption(option)
                            return (
                                <option key={normalized.value} value={normalized.value}>
                                    {normalized.label}
                                </option>
                            )
                        })}
                    </Form.Select>
                ) : (
                    <Form.Control
                        type={field.type || 'text'}
                        placeholder={field.placeholder}
                        value={value}
                        disabled={field.disabled}
                        onChange={(event) => handleChange(field.name, event.target.value)}
                    />
                )}

                {field.help && <Form.Text>{field.help}</Form.Text>}
            </Form.Group>
        )
    }

    return (
        <Modal show={show} onHide={onHide} centered>
            <Form onSubmit={handleSubmit}>
                <Modal.Header closeButton>
                    <Modal.Title>{title}</Modal.Title>
                </Modal.Header>
                <Modal.Body>{fields.map(renderField)}</Modal.Body>
                <Modal.Footer>
                    <Button variant="light" onClick={onHide} type="button">
                        {cancelLabel}
                    </Button>
                    <Button variant={submitVariant} type="submit" disabled={!formValid}>
                        {submitLabel}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    )
}
