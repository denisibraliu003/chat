import { Button, Card, Link, Typography } from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { hcWithType } from "server/client";
import beaver from "../assets/beaver.svg";

export const Route = createFileRoute("/")({
	component: Index,
});

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";

type ResponseType = Awaited<ReturnType<typeof client.api.hello.$get>>;

const client = hcWithType(SERVER_URL);

function Index() {
	const [data, setData] = useState<
		Awaited<ReturnType<ResponseType["json"]>> | undefined
	>();

	const { mutate: sendRequest } = useMutation({
		mutationFn: async () => {
			try {
				const res = await client.api.hello.$get();
				if (!res.ok) {
					console.log("Error fetching data");
					return;
				}
				const data = await res.json();
				setData(data);
			} catch (error) {
				console.log(error);
			}
		},
	});

	return (
		<div className="max-w-xl mx-auto flex flex-col gap-6 items-center justify-center flex-1">
			<a
				href="https://github.com/stevedylandev/bhvr"
				target="_blank"
				rel="noopener"
			>
				<img
					src={beaver}
					className="w-16 h-16 cursor-pointer"
					alt="beaver logo"
				/>
			</a>
			<Typography.Heading level={1} className="text-5xl font-black">
				bhvr
			</Typography.Heading>
			<Typography.Heading level={2} className="text-2xl font-bold">
				Bun + Hono + Vite + React
			</Typography.Heading>
			<Typography.Paragraph>A typesafe fullstack monorepo</Typography.Paragraph>
			<div className="flex items-center gap-4">
				<Button onPress={() => sendRequest()}>Call API</Button>
				<Link href="https://bhvr.dev" target="_blank" rel="noopener">
					Docs
				</Link>
			</div>
			{data && (
				<Card>
					<Card.Content>
						<Typography.Code className="block">
							Message: {data.message} <br />
							Success: {data.success.toString()}
						</Typography.Code>
					</Card.Content>
				</Card>
			)}
		</div>
	);
}

export default Index;
