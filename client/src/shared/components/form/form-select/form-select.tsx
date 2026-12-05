import { If } from "@commonkit/conditional";
import { Description, FieldError, Label, ListBox, Select } from "@heroui/react";

import { BoundField } from "~/shared/components/form/bound-field/bound-field";
import type { SelectOption, StringKeys } from "~/shared/components/form/types";

type FormSelectProps<Values> = {
  name: StringKeys<Values>;
  label: string;
  description?: string;
  options: SelectOption[];
  placeholder?: string;
};

export function FormSelect<Values>({
  name,
  label,
  description,
  options,
  placeholder,
}: FormSelectProps<Values>) {
  return (
    <BoundField<string> name={name}>
      {(field, messages) => {
        const invalid = messages.length > 0;
        const value = String(field.state.value ?? "");
        return (
          <Select
            name={name}
            fullWidth
            placeholder={placeholder}
            isInvalid={invalid}
            value={value === "" ? null : value}
            onChange={(key) => {
              field.handleChange(key == null ? "" : String(key));
              field.handleBlur();
            }}
          >
            <Label>{label}</Label>
            <Select.Trigger>
              <Select.Value />
              <Select.Indicator />
            </Select.Trigger>
            <If condition={Boolean(description)}>
              <Description>{description}</Description>
            </If>
            <If condition={invalid}>
              <FieldError>{messages.join(" ")}</FieldError>
            </If>
            <Select.Popover>
              <ListBox>
                {options.map((o) => (
                  <ListBox.Item key={o.value} id={o.value} textValue={o.label}>
                    {o.label}
                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        );
      }}
    </BoundField>
  );
}
