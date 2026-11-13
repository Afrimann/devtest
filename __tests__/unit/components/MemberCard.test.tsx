import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemberCard } from "@/features/workspace/team/MemberCard";
import type { TeamMember } from "@/features/workspace/team/types";
import { WORKSPACE_ID } from "../../mocks/fixtures";
import { server } from "../../mocks/server";
import { createWrapper, resetStores, seedOwnerSession } from "../../utils";

const BASE = "";

describe("MemberCard pending invite cancellation", () => {
  afterEach(() => resetStores());

  it("lets the owner confirm revocation of a pending invite", async () => {
    seedOwnerSession();
    const user = userEvent.setup();
    const deleteMember = vi.fn();
    const pendingMember: TeamMember = {
      id: "invited-user-id",
      name: "New teammate",
      email: "new@church.org",
      image: null,
      isOwner: false,
      isSelf: false,
      status: "pending",
      permissions: ["CONTACT_READ"],
    };
    server.use(
      http.delete(
        `${BASE}/api/workspaces/${WORKSPACE_ID}/members/:userId`,
        ({ params }) => {
          deleteMember(params.userId);
          return new HttpResponse(null, { status: 204 });
        },
      ),
    );

    render(
      <MemberCard member={pendingMember} index={0} allGroups={[]} />,
      { wrapper: createWrapper() },
    );

    await user.click(await screen.findByRole("button", { name: "Member actions" }));
    await user.click(screen.getByRole("button", { name: "Cancel invite" }));
    expect(
      await screen.findByRole("heading", { name: "Cancel invitation?" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Revoke invitation" }));
    await waitFor(() => expect(deleteMember).toHaveBeenCalledWith("invited-user-id"));
  });
});
