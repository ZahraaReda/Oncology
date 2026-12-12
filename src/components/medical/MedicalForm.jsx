import Field from '../ui/Field';

/**
 * Renders the medical questionnaire from the schema the server sends (GET /api/me/medical-schema),
 * so the questions, their options and the server-side validation always agree.
 *   values: { fieldName: value }   errors: { fieldName: message }   onChange(name, value)
 */
function Question({ field, value, error, onChange }) {
  const common = { label: field.label, error };
  if (field.type === 'number') {
    return <Field {...common} type="number" inputMode="numeric" min={field.min} max={field.max}
      placeholder={field.placeholder} value={value ?? ''} onChange={(e) => onChange(field.name, e.target.value)} />;
  }
  if (field.type === 'select') {
    return (
      <Field {...common} type="select" value={value ?? ''} onChange={(e) => onChange(field.name, e.target.value)}>
        <option value="">{field.placeholder || 'Choose…'}</option>
        {field.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </Field>
    );
  }
  if (field.type === 'textarea') {
    return <Field {...common} type="textarea" maxLength={500} placeholder={field.placeholder}
      value={value ?? ''} onChange={(e) => onChange(field.name, e.target.value)} />;
  }
  const multiple = field.type === 'checkbox';
  const selected = multiple ? value || [] : value;
  const toggle = (option) => {
    if (!multiple) return onChange(field.name, option);
    // "None" / "No noticeable changes" exclude the other answers.
    const exclusive = /^(None|No noticeable changes)$/.test(option);
    const without = selected.filter((x) => x !== option);
    if (selected.includes(option)) return onChange(field.name, without);
    return onChange(field.name, exclusive ? [option] : [...without.filter((x) => !/^(None|No noticeable changes)$/.test(x)), option]);
  };
  return (
    <fieldset className="choices">
      <legend>{field.label}</legend>
      <div>
        {field.options.map((o) => {
          const checked = multiple ? selected.includes(o.value) : selected === o.value;
          return (
            <label key={o.value} className={`chip ${checked ? 'on' : ''}`}>
              <input type={multiple ? 'checkbox' : 'radio'} name={field.name} checked={checked} onChange={() => toggle(o.value)} />
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error && <small className="error-text">{error}</small>}
    </fieldset>
  );
}

export default function MedicalForm({ sections, values, errors = {}, onChange, skip = [] }) {
  return (
    <>
      {sections.map((section) => (
        <fieldset key={section.id} className="med-section">
          <legend>{section.title}</legend>
          {section.rows.map((row, i) => {
            const fields = row.fields.filter((f) => !skip.includes(f.name));
            if (fields.length === 0) return null;
            return (
              <div key={i} className={row.grid ? 'form-grid' : 'med-row'}>
                {fields.map((f) => (
                  <Question key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={onChange} />
                ))}
              </div>
            );
          })}
        </fieldset>
      ))}
    </>
  );
}
