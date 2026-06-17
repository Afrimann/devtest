import { apiRequest } from "../api/api-client";

export const teamRepository = {
  addTeamMember: (body: string) =>
    apiRequest("/api/workspace", {
      method: "POST",
      body: body,
    }),
};

