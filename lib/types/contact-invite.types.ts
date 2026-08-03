export interface ContactInvite {
  id: string;
  workspaceId: string;
  inviteUrl: string;
  token: string;
  qrCodeKey: string;
  qrCodeUrl: string;
  expiresAt: string;
  maxUses: number;
  status: boolean;
}

/**
 * The list shape, which differs from the create shape: no token/URL (those are
 * only handed out at creation), but it does carry `usedCount` — the number of
 * contacts actually submitted through that QR code.
 */
export interface ContactInviteSummary {
  id: string;
  workspaceId: string;
  createdByUserId: string;
  qrCodeKey: string | null;
  /** true = active, false = revoked. */
  status: boolean;
  expires: string;
  maxUses: number;
  usedCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ContactInvitesListResponse = {
  data: ContactInviteSummary[];
};

export interface PublicContactInvite {
  id: string;
  workspaceId: string;
  workspaceName: string;
  expiresAt: string;
  maxUses: number;
  usedCount: number;
}

export type CreateContactInviteRequest = {
  evangelistId: string
  forceRegenerate?: boolean
}

export type ContactInviteResponse = {
  data: ContactInvite;
  message: string;
  status: string;
};

export interface InviteQrImage {
  inviteId: string;
  qrCodeKey: string;
  qrCodeUrl: string;
}

export type InviteQrResponse = {
  data: InviteQrImage;
};

export type ValidatePublicContactInviteResponse = {
  valid: boolean;
  data: PublicContactInvite;
};

export type PreferredContactMethod = 1 | 2 | 3;

export type SubmitPublicContactInviteRequest = {
  token: string;
  firstName: string;
  lastName?: string;
  email?: string;
  phone?: string;
  country?: string;
  city?: string;
  state?: string;
  zip?: string;
  address?: string;
  preferredContactMethod?: PreferredContactMethod;
};

export type SubmitPublicContactInviteResponse = {
  success: boolean;
  message?: string;
};
