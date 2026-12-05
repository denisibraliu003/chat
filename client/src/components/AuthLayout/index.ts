import { AuthLayoutBody } from "./AuthLayoutBody";
import { AuthLayoutDescription } from "./AuthLayoutDescription";
import { AuthLayoutDivider } from "./AuthLayoutDivider";
import { AuthLayoutFooter } from "./AuthLayoutFooter";
import { AuthLayoutHeader } from "./AuthLayoutHeader";
import { AuthLayoutLink } from "./AuthLayoutLink";
import { AuthLayoutRoot } from "./AuthLayoutRoot";
import { AuthLayoutTitle } from "./AuthLayoutTitle";

export const AuthLayout = Object.assign(AuthLayoutRoot, {
	Header: AuthLayoutHeader,
	Title: AuthLayoutTitle,
	Description: AuthLayoutDescription,
	Body: AuthLayoutBody,
	Divider: AuthLayoutDivider,
	Footer: AuthLayoutFooter,
	Link: AuthLayoutLink,
});
