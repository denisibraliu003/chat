import { If } from "@commonkit/conditional";
import {
  Description,
  FieldError,
  Label,
  TextArea,
  TextField,
} from "@heroui/react";

import { BoundField } from "~/shared/components/form/bound-field/bound-field";
import type { StringKeys } from "~/shared/components/form/types";

type FormTextareaProps<Values> = {
  name: StringKeys<Values>;
  label: string;
  description?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
};

export function FormTextarea<Values>({
  name,
  label,
  description,
  placeholder,
  rows,
  maxLength,
}: FormTextareaProps<Values>) {
  return (
    <BoundField<string> name={name}>
      {(field, messages) => {
        const invalid = messages.length > 0;
        const value = String(field.state.value ?? "");
        return (
          <TextField
            name={name}
            fullWidth
            isInvalid={invalid}
            value={value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
          >
            <Label>{label}</Label>
            <TextArea
              placeholder={placeholder}
              rows={rows}
              maxLength={maxLength}
            />
            <If condition={maxLength !== undefined}>
              <span className="self-end text-xs text-muted">
                {value.length}/{maxLength}
              </span>
            </If>
            <If condition={Boolean(description)}>
              <Description>{description}</Description>
            </If>
            <If condition={invalid}>
              <FieldError>{messages.join(" ")}</FieldError>
            </If>
          </TextField>
        );
      }}
    </BoundField>
  );
}
