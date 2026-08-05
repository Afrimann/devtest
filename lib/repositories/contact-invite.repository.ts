import { apiRequest } from "@/lib/api/api-client";
import type {
  CreateContactInviteRequest,
  ContactInviteResponse,
  ContactInvitesListResponse,
  InviteQrResponse,
  ValidatePublicContactInviteResponse,
  SubmitPublicContactInviteRequest,
  SubmitPublicContactInviteResponse,
} from "@/lib/types/contact-invite.types";

export const contactInviteRepository = {
  create: (workspaceId: string, body: CreateContactInviteRequest) =>
    apiRequest<ContactInviteResponse>(`/api/workspaces/${workspaceId}/contact-invites`, {
      method: "POST",
      body,
      authenticated: true,
    }),

  list: (workspaceId: string) =>
    apiRequest<ContactInvitesListResponse>(`/api/workspaces/${workspaceId}/contact-invites`, {
      authenticated: true,
    }),

  getQr: (workspaceId: string, inviteId: string) =>
    apiRequest<InviteQrResponse>(`/api/workspaces/${workspaceId}/contact-invites/${inviteId}/qr`, {
      authenticated: true,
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
