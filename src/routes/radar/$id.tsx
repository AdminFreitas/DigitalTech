import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/radar/$id")({
  loader: ({ params }) => {
    throw redirect({
      to: "/radar-tech/$id",
      params: { id: params.id },
    });
  },
});
