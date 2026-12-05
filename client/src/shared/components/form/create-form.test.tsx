import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { z } from "zod";

import { createForm } from "./create-form";

afterEach(cleanup);

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Too short"),
  agree: z.boolean(),
});
const {
  Form,
  FormInput,
  FormSubmit,
  FormError,
  FormTextarea,
  FormSelect,
  FormMultiSelect,
  FormCheckbox,
} = createForm(schema);

const extraSchema = z.object({
  bio: z.string().min(3, "Bio too short"),
  color: z.string().min(1, "Pick a color"),
  tags: z.array(z.string()).min(1, "Pick a tag"),
  terms: z.boolean().refine((v) => v, "Accept the terms"),
});
const extra = createForm(extraSchema);
const options = [
  { value: "r", label: "Red" },
  { value: "g", label: "Green" },
];

function setup(
  onSubmit: (
    v: z.infer<typeof schema>,
  ) => Parameters<typeof Form>[0]["onSubmit"] extends (v: never) => infer R
    ? R
    : never,
) {
  render(
    <Form
      defaultValues={{ email: "", password: "", agree: false }}
      onSubmit={onSubmit}
    >
      <FormError />
      <FormInput
        name="email"
        label="Email"
        type="email"
        description="Work email"
      />
      <FormInput name="password" label="Password" type="password" />
      <FormSubmit>Go</FormSubmit>
    </Form>,
  );
  return {
    email: screen.getByLabelText("Email") as HTMLInputElement,
    password: screen.getByLabelText("Password") as HTMLInputElement,
    submit: screen.getByRole("button", { name: "Go" }),
  };
}

describe("createForm", () => {
  test("renders label and description", () => {
    setup(() => {});
    expect(screen.getByText("Work email")).toBeTruthy();
  });

  test("hides errors while typing, shows after blur", async () => {
    const { email } = setup(() => {});
    fireEvent.change(email, { target: { value: "nope" } });
    expect(screen.queryByText("Enter a valid email")).toBeNull();
    fireEvent.blur(email);
    await waitFor(() =>
      expect(screen.getByText("Enter a valid email")).toBeTruthy(),
    );
  });

  test("blocks invalid submit, shows errors, calls onSubmit when valid", async () => {
    const onSubmit = vi.fn<(v: z.infer<typeof schema>) => void>();
    const { email, password, submit } = setup(onSubmit);
    fireEvent.click(submit);
    await waitFor(() =>
      expect(screen.getByText("Enter a valid email")).toBeTruthy(),
    );
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(email, { target: { value: "a@b.co" } });
    fireEvent.change(password, { target: { value: "longenough" } });
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]).toEqual([
      { email: "a@b.co", password: "longenough", agree: false },
    ]);
  });

  test("returned and thrown errors show in FormError", async () => {
    for (const handler of [
      () => "Returned failure",
      () => {
        throw new Error("Thrown failure");
      },
    ]) {
      const { email, password, submit } = setup(handler);
      fireEvent.change(email, { target: { value: "a@b.co" } });
      fireEvent.change(password, { target: { value: "longenough" } });
      fireEvent.click(submit);
      await waitFor(() =>
        expect(screen.getByRole("alert").textContent).toMatch(/failure/),
      );
      cleanup();
    }
  });

  test("shows a spinner and blocks another submit while a request is pending", async () => {
    let finish!: (message: string) => void;
    const onSubmit = vi.fn<() => Promise<string>>(
      () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
    );
    const { email, password, submit } = setup(onSubmit);
    fireEvent.change(email, { target: { value: "a@b.co" } });
    fireEvent.change(password, { target: { value: "longenough" } });
    fireEvent.click(submit);

    await screen.findByRole("status", { name: "Loading" });
    expect(submit.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    finish("Request failed");
    await screen.findByRole("alert");
    expect(screen.queryByRole("status", { name: "Loading" })).toBeNull();
    expect(submit.getAttribute("aria-disabled")).toBeNull();
  });

  test("password show/hide toggle", () => {
    const { password } = setup(() => {});
    expect(password.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password.type).toBe("text");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password.type).toBe("password");
  });
});

function setupExtra(
  onSubmit: (v: z.infer<typeof extraSchema>) => void,
  maxLength?: number,
) {
  render(
    <extra.Form
      defaultValues={{ bio: "", color: "", tags: [], terms: false }}
      onSubmit={onSubmit}
    >
      <extra.FormTextarea
        name="bio"
        label="Bio"
        rows={3}
        maxLength={maxLength}
      />
      <extra.FormSelect
        name="color"
        label="Color"
        options={options}
        placeholder="Choose"
      />
      <extra.FormMultiSelect name="tags" label="Tags" options={options} />
      <extra.FormCheckbox name="terms">
        Accept <a href="/terms">terms</a>
      </extra.FormCheckbox>
      <extra.FormSubmit>Go</extra.FormSubmit>
    </extra.Form>,
  );
}

describe("extra fields", () => {
  test("textarea shows counter only with maxLength", () => {
    setupExtra(() => {});
    expect(screen.queryByText("0/20")).toBeNull();
    cleanup();
    setupExtra(() => {}, 20);
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "hello" },
    });
    expect(screen.getByText("5/20")).toBeTruthy();
  });

  test("submits textarea, select, multi-select and checkbox values", async () => {
    const onSubmit = vi.fn<(v: z.infer<typeof extraSchema>) => void>();
    setupExtra(onSubmit);
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "hello" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Choose/ }));
    fireEvent.click(await screen.findByRole("option", { name: "Green" }));
    fireEvent.click(screen.getByRole("button", { name: /Tags/ }));
    fireEvent.click(await screen.findByRole("option", { name: "Red" }));
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]).toEqual([
      { bio: "hello", color: "g", tags: ["r"], terms: true },
    ]);
  });

  test("errors show after a submit attempt and checkbox renders its link", async () => {
    const onSubmit = vi.fn<(v: z.infer<typeof extraSchema>) => void>();
    setupExtra(onSubmit);
    expect(screen.getByRole("link", { name: "terms" })).toBeTruthy();
    expect(screen.queryByText("Bio too short")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByText("Bio too short")).toBeTruthy());
    expect(screen.getByText("Accept the terms")).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

// Type-level: compiled by the client build (tsc -b).
export function TypeChecks() {
  return (
    <Form
      defaultValues={{ email: "", password: "", agree: false }}
      onSubmit={() => {}}
    >
      <FormInput name="email" label="Email" />
      {/* @ts-expect-error unknown field name */}
      <FormInput name="emial" label="Email" />
      {/* @ts-expect-error non-string key */}
      <FormInput name="agree" label="Agree" />
    </Form>
  );
}

export function ExtraTypeChecks() {
  return (
    <Form
      defaultValues={{ email: "", password: "", agree: false }}
      onSubmit={() => {}}
    >
      <FormTextarea name="email" label="Email" />
      {/* @ts-expect-error boolean key on textarea */}
      <FormTextarea name="agree" label="Agree" />
      <FormSelect name="email" label="Email" options={[]} />
      {/* @ts-expect-error boolean key on select */}
      <FormSelect name="agree" label="Agree" options={[]} />
      {/* @ts-expect-error string key on multi-select */}
      <FormMultiSelect name="email" label="Email" options={[]} />
      <FormCheckbox name="agree">Agree</FormCheckbox>
      {/* @ts-expect-error string key on checkbox */}
      <FormCheckbox name="email">Email</FormCheckbox>
    </Form>
  );
}
