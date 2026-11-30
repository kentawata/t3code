import { Link, useNavigate } from "@tanstack/react-router";
import { useGT } from "gt-react";
import { resolveSidebarThreadStatus, type SidebarThreadStatus } from "./Sidebar.logic";
import { WorkspacePageHeader } from "./WorkspacePageHeader";
import { SidebarInset, SidebarTrigger } from "./ui/sidebar";
import { isElectron } from "../env";
import { resolveThreadOpenRoute } from "../lib/sideChatPane";
import { useProjects, useVisibleThreadShells } from "../state/entities";

const columnByStatus = {
  approval: "attention",
  input: "attention",
  request: "attention",
  failed: "attention",
  limited: "attention",
  connecting: "waiting",
  reconnecting: "waiting",
  offline: "waiting",
  preparing: "working",
  working: "working",
  waiting: "waiting",
  ready: "ready",
} as const satisfies Record<SidebarThreadStatus, string>;

export function ThreadBoard() {
  const navigate = useNavigate();
  const gt = useGT();
  const projects = useProjects();
  const threads = useVisibleThreadShells();
  const projectTitles = new Map(projects.map((p) => [p.environmentId + "/" + p.id, p.title]));
  type Column = (typeof columnByStatus)[SidebarThreadStatus];
  const groups: Record<Column, Array<(typeof threads)[number]>> = {
    attention: [],
    working: [],
    waiting: [],
    ready: [],
  };
  for (const thread of threads) {
    if (thread.archivedAt !== null || thread.deletedAt !== null) continue;
    groups[columnByStatus[resolveSidebarThreadStatus(thread)]].push(thread);
  }
  for (const cards of Object.values(groups)) {
    cards.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  const columns = [
    ["attention", gt("Needs attention"), "bg-amber-500"],
    ["working", gt("Working"), "bg-blue-500"],
    ["waiting", gt("Waiting"), "bg-violet-500"],
    ["ready", gt("Ready"), "bg-emerald-500"],
  ] as const;
  return (
    <SidebarInset className="h-dvh min-w-0 overflow-hidden">
      <WorkspacePageHeader electron={isElectron}>
        <SidebarTrigger />
        <h1 className="text-sm font-semibold">{gt("Thread board")}</h1>
      </WorkspacePageHeader>
      <div className="grid min-h-0 flex-1 auto-cols-[minmax(15rem,1fr)] grid-flow-col gap-3 overflow-x-auto p-4">
        {columns.map(([key, label, color]) => {
          const cards = groups[key];
          return (
            <section
              key={key}
              aria-label={label}
              className="flex min-h-0 flex-col rounded-xl border bg-muted/30"
            >
              <h2 className="flex items-center gap-2 px-4 py-3 text-sm font-semibold">
                <span className={`size-2 rounded-full ${color}`} />
                {label}
                <span className="ml-auto text-xs font-normal tabular-nums text-muted-foreground">
                  {cards.length}
                </span>
              </h2>
              <ul className="min-h-0 space-y-2 overflow-y-auto px-2 pb-2">
                {cards.map((thread) => {
                  const ref = { environmentId: thread.environmentId, threadId: thread.id };
                  return (
                    <li key={thread.environmentId + "/" + thread.id}>
                      <Link
                        to="/$environmentId/$threadId"
                        params={ref}
                        onClick={(event) => {
                          if (
                            !thread.lineage.sideChat ||
                            event.button !== 0 ||
                            event.metaKey ||
                            event.ctrlKey ||
                            event.shiftKey ||
                            event.altKey
                          )
                            return;
                          event.preventDefault();
                          void navigate({
                            to: "/$environmentId/$threadId",
                            params: resolveThreadOpenRoute(ref, thread),
                          });
                        }}
                        className="block rounded-lg border bg-background p-3 hover:border-foreground/40 focus-visible:outline-ring"
                      >
                        <div className="line-clamp-2 break-words text-sm font-medium">
                          {thread.title}
                        </div>
                        <div className="mt-1 truncate text-xs text-muted-foreground">
                          {projectTitles.get(thread.environmentId + "/" + thread.projectId)}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </SidebarInset>
  );
}
