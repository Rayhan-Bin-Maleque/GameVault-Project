type FormFieldProps = {
  // Also the name of the field in the form data
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "decimal";
  // With options it is a select
  options?: { value: string; label: string }[];
  // With textareaClass it is a textarea, and the class sets its height
  textareaClass?: string;
};

// A label, an input and its error message. Every form uses this one.
export default function FormField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
  options,
  textareaClass,
}: FormFieldProps) {
  const shared = {
    id,
    value,
    "aria-invalid": error ? true : false,
    "aria-describedby": `${id}-error`,
  };

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {options ? (
        <select
          {...shared}
          className="input"
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : textareaClass ? (
        <textarea
          {...shared}
          placeholder={placeholder}
          className={`input py-3 ${textareaClass}`}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          className="input"
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <p id={`${id}-error`} className="error">
        {error}
      </p>
    </div>
  );
}
