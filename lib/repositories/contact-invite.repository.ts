import { apiRequest } from "@/lib/api/api-client";
import type {
  CreateContactInviteRequest,
  ContactInviteResponse,
  InviteQrResponse,
  ValidatePublicContactInviteResponse,
  SubmitPublicContactInviteRequest,
  SubmitPublicContactInviteResponse,
} from "@/lib/types/contact-invite.types";

export const contactInviteRepository = {
  create: (workspaceId: string, body: CreateContactInviteRequest, token: string) =>
    apiRequest<ContactInviteResponse>(`/api/workspaces/${workspaceId}/contact-invites`, {
      method: "POST",
      body,
      token,
    }),

  getQr: (workspaceId: string, inviteId: string, token: string) =>
    apiRequest<InviteQrResponse>(`/api/workspaces/${workspaceId}/contact-invites/${inviteId}/qr`, {
      token,
    }),

  validatePublic: (token: string) =>
    apiRequest<ValidatePublicContactInviteResponse>(
      `/api/public/contact-invites/validate?token=${encodeURIComponent(token)}`,
    ),

  submitPublic: (body: SubmitPublicContactInviteRequest) =>
    apiRequest<SubmitPublicContactInviteResponse>("/api/public/contact-invites/submit", {
      method: "POST",
      body,
    }),
};
