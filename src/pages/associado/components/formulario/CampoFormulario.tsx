import React from 'react';

interface CampoFormularioProps {
  id: string;
  label: string;
  value: string;
  onChange?: (valor: string) => void;
  type?: 'text' | 'email' | 'password' | 'tel';
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  className?: string;
}

export function CampoFormulario({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  readOnly = false,
  required = false,
  multiline = false,
  rows = 3,
  className = '',
}: CampoFormularioProps) {
  const classesBase = readOnly
    ? 'w-full px-3.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-500 cursor-not-allowed'
    : 'w-full px-3.5 rounded-md bg-white border border-slate-200 text-xs text-teal-dark placeholder:text-slate-400 focus:outline-none focus:border-teal-primary focus:ring-1 focus:ring-teal-primary transition-colors';

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[11px] font-medium text-slate-600 mb-1.5"
      >
        {label}
      </label>

      {multiline ? (
        <textarea
          id={id}
          rows={rows}
          required={required}
          readOnly={readOnly}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className={`${classesBase} py-3 resize-y`}
        />
      ) : (
        <input
          id={id}
          type={type}
          required={required}
          readOnly={readOnly}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
          className={`${classesBase} h-10`}
        />
      )}
    </div>
  );
}