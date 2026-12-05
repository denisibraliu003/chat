import { Button, Card, Typography } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "../../lib/auth/api";
import { authClient } from "../../lib/auth/authClient";
import { sessionQueryOptions } from "../../lib/auth/session";

export const Route = createFileRoute("/_authenticated/")({
	component: Index,
});

function Index() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();

	const hello = useQuery({
		queryKey: ["hello"],
		queryFn: async () => {
			const res = await api.api.hello.$get();
			if (!res.ok) throw new Error(`Request failed (${res.status})`);
			return res.json();
		},
	});

	const signOut = useMutation({
		mutationFn: async () => {
			await authClient.signOut();
			await queryClient.resetQueries({
				queryKey: sessionQueryOptions.queryKey,
			});
			queryClient.removeQueries({ queryKey: ["hello"] });
			await navigate({ to: "/sign-in" });
		},
	});

	return (
		<div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center gap-6">
			<Typography.Heading level={1} className="text-3xl font-bold">
				Unified Chat
			</Typography.Heading>
			<Card>
				<Card.Content>
					<Typography.Paragraph>
						{hello.isPending && "Loading…"}
						{hello.isError && "Could not load your greeting."}
						{hello.data?.message}
					</Typography.Paragraph>
				</Card.Content>
			</Card>
			<Button
				variant="secondary"
				isPending={signOut.isPending}
				onPress={() => signOut.mutate()}
			>
				Sign out
			</Button>
		</div>
	);
}
