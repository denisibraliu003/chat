import { If } from "@commonkit/conditional";
import { Description, FieldError, Label, ListBox, Select } from "@heroui/react";

import { BoundField } from "~/shared/components/form/bound-field/bound-field";
import type { KeysOfType, SelectOption } from "~/shared/components/form/types";

type FormMultiSelectProps<Values> = {
  name: KeysOfType<Values, string[]>;
  label: string;
  description?: string;
  options: SelectOption[];
  placeholder?: string;
};

export function FormMultiSelect<Values>({
  name,
  label,
  description,
  options,
  placeholder,
}: FormMultiSelectProps<Values>) {
  return (
    <BoundField<string[]> name={name}>
      {(field, messages) => {
        const invalid = messages.length > 0;
        const value = (field.state.value as string[] | undefined) ?? [];
        return (
          <Select
            name={name}
            fullWidth
            selectionMode="multiple"
            placeholder={placeholder}
            isInvalid={invalid}
            value={value}
            onChange={(keys) => {
              field.handleChange((keys as unknown[]).map(String));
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
              <ListBox selectionMode="multiple">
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
