import React, { memo } from 'react';

const FormInput = memo(({ 
  id, 
  name,
  type = "text", 
  value, 
  onChange, 
  onBlur,
  placeholder, 
  label, 
  Icon, 
  disabled = false, 
  autoComplete,
  error,
  RightIcon,
  onRightIconClick,
  rightIconLabel,
  required = false,
  step,
  min,
  max,
  inputMode
}) => {
  // Handle both event objects and direct values
  const handleChange = (e) => {
    if (typeof onChange === 'function') {
      // If onChange expects an event object (like in the wizard)
      if (e && e.target) {
        onChange(e);
      } else {
        // If onChange expects just the value (legacy usage)
        onChange(e);
      }
    }
  };

  const inputId = id || name;

  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="form-group">
      <label htmlFor={inputId} className="form-label">
        {label}
        {required && <span className="required-asterisk"> *</span>}
      </label>
      <div className="input-wrapper">
        {Icon && (
          <span className="input-icon">
            <Icon />
          </span>
        )}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          className={`form-input ${error ? 'error' : ''}`}
          aria-invalid={!!error}
          aria-describedby={errorId}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          required={required}
          step={step}
          min={min}
          max={max}
          inputMode={inputMode}
        />
        {RightIcon && (
          <button
            type="button"
            className="password-toggle"
            onClick={onRightIconClick}
            disabled={disabled}
            aria-label={rightIconLabel}
          >
            <RightIcon />
          </button>
        )}
      </div>
  {error && <span id={errorId} className="form-error error-message">{error}</span>}
    </div>
  );
});

FormInput.displayName = 'FormInput';

export default FormInput;
