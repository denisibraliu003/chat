import { If, Switch } from "@commonkit/conditional";
import { Eye, EyeSlash } from "@gravity-ui/icons";
import {
  Button,
  Description,
  FieldError,
  Input,
  Label,
  TextField,
} from "@heroui/react";
import { useState } from "react";

import { BoundField } from "~/shared/components/form/bound-field/bound-field";
import type { StringKeys } from "~/shared/components/form/types";

type FormInputProps<Values> = {
  name: StringKeys<Values>;
  label: string;
  description?: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  autoComplete?: string;
};

export function FormInput<Values>({
  name,
  label,
  description,
  type = "text",
  placeholder,
  autoComplete,
}: FormInputProps<Values>) {
  const [revealed, setRevealed] = useState(false);

  return (
    <BoundField<string> name={name}>
      {(field, messages) => {
        const invalid = messages.length > 0;
        const isPassword = type === "password";
        return (
          <TextField
            name={name}
            fullWidth
            isInvalid={invalid}
            value={String(field.state.value ?? "")}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
            type={isPassword && revealed ? "text" : type}
          >
            <Label>{label}</Label>
            <div className="relative flex">
              <Input
                className={
                  isPassword ? "min-w-0 flex-1 pr-12" : "min-w-0 flex-1"
                }
                placeholder={placeholder}
                autoComplete={autoComplete}
              />
              <If condition={isPassword}>
                <Button
                  variant="ghost"
                  size="sm"
                  isIconOnly
                  className="absolute end-1 top-1/2 z-10 -translate-y-1/2 text-muted"
                  aria-label={revealed ? "Hide password" : "Show password"}
                  onPress={() => setRevealed((r) => !r)}
                >
                  <Switch>
                    <Switch.Case condition={revealed}>
                      <EyeSlash />
                    </Switch.Case>
                    <Switch.Default>
                      <Eye />
                    </Switch.Default>
                  </Switch>
                </Button>
              </If>
            </div>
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
