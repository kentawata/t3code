import { ThreadId } from "@t3tools/contracts";
import { expect, it, vi } from "vite-plus/test";
import { render } from "../../test/render";
import { useProjects, useVisibleThreadShells } from "../state/entities";
import { makeThreadFixture } from "../test-fixtures";
import { SidebarProvider } from "./ui/sidebar";
import { ThreadBoard } from "./ThreadBoard";

vi.mock("../state/entities", { spy: true });

it("groups live threads, links to their environments and hides archived cards", async () => {
  const thread = makeThreadFixture({ title: "Check the patch" });
  const archived = {
    ...thread,
    id: ThreadId.make("archived"),
    title: "Old patch",
    archivedAt: thread.updatedAt,
  };
  vi.mocked(useProjects).mockReturnValue([]);
  vi.mocked(useVisibleThreadShells).mockReturnValue([thread, archived]);
  const board = () => (
    <SidebarProvider>
      <ThreadBoard />
    </SidebarProvider>
  );
  await using screen = await render(board());
  const ready = screen.getByRole("region", { name: "Ready" });
  await expect
    .element(ready.getByRole("link", { name: thread.title }))
    .toHaveAttribute("href", "/" + thread.environmentId + "/" + thread.id);
  await expect.element(screen.getByText(archived.title)).not.toBeInTheDocument();
  vi.mocked(useVisibleThreadShells).mockReturnValue([{ ...thread, hasPendingApprovals: true }]);
  await screen.rerender(board());
  await expect
    .element(screen.getByRole("region", { name: "Needs attention" }).getByText(thread.title))
    .toBeVisible();
  await expect.element(ready.getByRole("link")).not.toBeInTheDocument();
});
