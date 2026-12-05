import { If } from "@commonkit/conditional";
import { Checkbox } from "@heroui/react";
import type { ReactNode } from "react";

import { BoundField } from "~/shared/components/form/bound-field/bound-field";
import type { KeysOfType } from "~/shared/components/form/types";

type FormCheckboxProps<Values> = {
  name: KeysOfType<Values, boolean>;
  description?: string;
  children: ReactNode;
};

export function FormCheckbox<Values>({
  name,
  description,
  children,
}: FormCheckboxProps<Values>) {
  return (
    <BoundField<boolean> name={name}>
      {(field, messages) => {
        const invalid = messages.length > 0;
        return (
          <div className="flex flex-col gap-1">
            <Checkbox
              name={name}
              isInvalid={invalid}
              isSelected={Boolean(field.state.value)}
              onChange={(checked) => {
                field.handleChange(checked);
                field.handleBlur();
              }}
            >
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Checkbox.Content>{children}</Checkbox.Content>
            </Checkbox>
            <If condition={Boolean(description)}>
              <p className="text-sm text-muted">{description}</p>
            </If>
            <If condition={invalid}>
              <p role="alert" className="text-sm text-danger">
                {messages.join(" ")}
              </p>
            </If>
          </div>
        );
      }}
    </BoundField>
  );
}
