import { afterEach, describe, expect, mock, test } from "bun:test";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { z } from "zod";
import { createForm } from "./createForm";

afterEach(cleanup);

const schema = z.object({
	email: z.email("Enter a valid email"),
	password: z.string().min(8, "Too short"),
	agree: z.boolean(),
});
const { Form, FormInput, FormSubmit, FormError } = createForm(schema);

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
		const onSubmit = mock((_v: z.infer<typeof schema>) => {});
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

	test("password show/hide toggle", () => {
		const { password } = setup(() => {});
		expect(password.type).toBe("password");
		fireEvent.click(screen.getByRole("button", { name: "Show password" }));
		expect(password.type).toBe("text");
		fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
		expect(password.type).toBe("password");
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
