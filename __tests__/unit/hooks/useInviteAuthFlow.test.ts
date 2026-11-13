import { act, renderHook, waitFor } from "@testing-library/react";
import * as navigation from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { useLogin, useUserDetails, useVerifyEmail } from "@/lib/hooks/useAuth";
import { useWorkspaceStore } from "@/lib/stores/workspace.store";
import { createWrapper, resetStores } from "../../utils";
import { OWNER_USER, WORKSPACE_ID } from "../../mocks/fixtures";
import { server } from "../../mocks/server";

const BASE = "";
const router = {
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
};

describe("invite authentication handoff", () => {
  beforeEach(() => {
    vi.spyOn(navigation, "useRouter").mockReturnValue(router);
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    resetStores();
  });

  it("keeps a failed invite retryable instead of entering workspace setup", async () => {
    localStorage.setItem("pending_invite_token", "invite-token");
    server.use(
      http.post(`${BASE}/api/auth/signin`, () =>
        HttpResponse.json({
          success: true,
          data: { ...OWNER_USER, username: "pastor_john" },
        }),
      ),
      http.patch(`${BASE}/api/workspaces/invite`, () =>
        HttpResponse.json({ message: "Invitation expired" }, { status: 410 }),
      ),
    );

    const { result } = renderHook(() => useLogin(), {
      wrapper: createWrapper(),
    });

    act(() => result.current.mutate({ email: OWNER_USER.email, password: "password" }));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        "/workspace/invite?token=invite-token",
      ),
    );

    expect(localStorage.getItem("pending_invite_token")).toBe("invite-token");
    expect(router.push).not.toHaveBeenCalledWith("/auth/workspace");
  });

  it("routes an invitee through profile completion back to the joined workspace", async () => {
    localStorage.setItem("pending_invite_token", "invite-token");
    server.use(
      http.post(`${BASE}/api/auth/verify-email`, () =>
        HttpResponse.json({
          success: true,
          data: { ...OWNER_USER, username: null },
        }),
      ),
    );

    const verify = renderHook(() => useVerifyEmail(), {
      wrapper: createWrapper(),
    });

    act(() => verify.result.current.mutate("verify-token"));
    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/auth/details"),
    );
    expect(localStorage.getItem("pending_invite_workspace_id")).toBe(
      WORKSPACE_ID,
    );

    const getOwned = vi.fn(() => HttpResponse.json({ data: [] }));
    const getJoined = vi.fn(() => HttpResponse.json({ data: [] }));
    server.use(
      http.get(`${BASE}/api/workspaces`, getOwned),
      http.get(`${BASE}/api/workspaces/joined`, getJoined),
      http.patch(`${BASE}/api/users/me`, () =>
        HttpResponse.json({
          data: { ...OWNER_USER, username: "new_member" },
        }),
      ),
    );
    router.push.mockClear();

    const details = renderHook(() => useUserDetails(), {
      wrapper: createWrapper(),
    });
    act(() => details.result.current.mutate({ username: "new_member" }));

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith(
        `/${WORKSPACE_ID}/dashboard`,
      ),
    );
    expect(localStorage.getItem("pending_invite_workspace_id")).toBeNull();
    expect(getOwned).not.toHaveBeenCalled();
    expect(getJoined).not.toHaveBeenCalled();
    expect(useWorkspaceStore.getState().workspace?.id).toBe(WORKSPACE_ID);
  });
});
