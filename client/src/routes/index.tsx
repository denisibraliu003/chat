import {
	Button,
	Link,
	Surface,
	Typography,
	buttonVariants,
} from "@heroui/react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { hcWithType } from "server/client";
import beaver from "../assets/beaver.svg";

export const Route = createFileRoute("/")({
	component: Index,
});

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3000";

type ResponseType = Awaited<ReturnType<typeof client.hello.$get>>;

const client = hcWithType(SERVER_URL);

function Index() {
	const [data, setData] = useState<
		Awaited<ReturnType<ResponseType["json"]>> | undefined
	>();

	const { mutate: sendRequest } = useMutation({
		mutationFn: async () => {
			try {
				const res = await client.hello.$get();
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
		<div className="max-w-xl mx-auto flex flex-col gap-6 items-center justify-center min-h-screen">
			<Link
				href="https://github.com/stevedylandev/bhvr"
				target="_blank"
				rel="noopener"
			>
				<img
					src={beaver}
					className="w-16 h-16 cursor-pointer"
					alt="beaver logo"
				/>
			</Link>
			<Typography type="h1" className="text-5xl font-black">
				bhvr
			</Typography>
			<Typography type="h2" className="text-2xl font-bold">
				Bun + Hono + Vite + React
			</Typography>
			<Typography color="muted">A typesafe fullstack monorepo</Typography>
			<div className="flex items-center gap-4">
				<Button onPress={() => sendRequest()}>Call API</Button>
				<Link
					target="_blank"
					href="https://bhvr.dev"
					className={buttonVariants({ variant: "outline" })}
					rel="noopener"
				>
					Docs
				</Link>
			</div>
			{data && (
				<Surface variant="secondary" className="rounded-xl p-4">
					<pre>
						<code>
							Message: {data.message} <br />
							Success: {data.success.toString()}
						</code>
					</pre>
				</Surface>
			)}
		</div>
	);
}

export default Index;
