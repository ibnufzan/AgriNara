import type { HTMLInputTypeAttribute } from 'react';

export function Input({
  name,
  label,
  value,
  type = 'text',
  required = true,
}: {
  name: string;
  label: string;
  value?: string;
  type?: HTMLInputTypeAttribute;
  required?: boolean;
}) {
  return (
    <label>
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={value}
        maxLength={250}
      />
    </label>
  );
}
