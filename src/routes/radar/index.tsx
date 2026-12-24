import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/radar/")({
  loader: () => {
    throw redirect({ to: "/radar-tech" });
  },
});
