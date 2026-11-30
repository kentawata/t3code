import { createFileRoute } from "@tanstack/react-router";
import { ThreadBoard } from "../components/ThreadBoard";

export const Route = createFileRoute("/_chat/board")({ component: ThreadBoard });
