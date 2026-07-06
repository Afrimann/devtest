"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import {
  useSubmitPublicContactInvite,
  useValidatePublicContactInvite,
} from "@/lib/hooks/usePublicContactInvite";
import { HttpError } from "@/lib/types/api.types";
import type { SubmitPublicContactInviteRequest, PreferredContactMethod } from "@/lib/types/contact-invite.types";

type FormData = Omit<SubmitPublicContactInviteRequest, "token">;

const PREFERRED_CONTACT_METHODS: { value: PreferredContactMethod; label: string }[] = [
  { value: 1, label: "Phone" },
  { value: 2, label: "Email" },
  { value: 3, label: "WhatsApp" },
];

const emptyForm: FormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  country: "",
  city: "",
  state: "",
  zip: "",
  address: "",
  preferredContactMethod: 1,
};

function fieldClassName() {
  return "w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#2E9E52]/35 focus:border-[#2E9E52] transition-all duration-150";
}

function labelClassName() {
  return "block text-sm font-semibold text-[#2E9E52]";
}

function ContactJoinSkeleton() {
  return (
    <div className="w-full max-w-md space-y-7" data-testid="contact-join-skeleton">
      <div className="space-y-2">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-4 w-full max-w-sm animate-pulse rounded bg-gray-100" />
      </div>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
        </div>
        <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
          <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
        </div>
        <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
      </div>
    </div>
  );
}

function SuccessScreen({ workspaceName }: { workspaceName: string }) {
  return (
    <div className="min-h-svh flex items-center justify-center bg-[#f7fdf9] px-4">
      <div className="text-center space-y-4 max-w-sm">
        <div className="w-16 h-16 rounded-full bg-[#2E9E52]/10 flex items-center justify-center mx-auto">
          <Check className="w-8 h-8 text-[#2E9E52]" strokeWidth={2.5} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">You&apos;re connected!</h2>
        <p className="text-gray-500 text-sm leading-relaxed">
          Your details have been shared with {workspaceName}. Someone will be in touch soon. God
          bless you.
        </p>
      </div>
    </div>
  );
}

function InvalidInviteMessage({ message }: { message: string }) {
  return (
    <div className="w-full max-w-md text-center space-y-3">
      <h2 className="text-2xl font-bold text-gray-900">Link unavailable</h2>
      <p className="text-sm text-gray-500 leading-relaxed">{message}</p>
    </div>
  );
}

function ContactJoinInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [form, setForm] = useState<FormData>(emptyForm);
  const [submitted, setSubmitted] = useState(false);

  const { data, isLoading, isError, error } = useValidatePublicContactInvite(token);
  const submitInvite = useSubmitPublicContactInvite();

  const invite = data?.valid ? data.data : null;
  const workspaceName = invite?.workspaceName ?? "this church";

  function patch(field: keyof FormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!token) return;

    const payload: SubmitPublicContactInviteRequest = {
      token,
      firstName: form.firstName.trim(),
    };

    if (form.lastName?.trim()) payload.lastName = form.lastName.trim();
    if (form.email?.trim()) payload.email = form.email.trim();
    if (form.phone?.trim()) payload.phone = form.phone.trim();
    if (form.country?.trim()) payload.country = form.country.trim();
    if (form.city?.trim()) payload.city = form.city.trim();
    if (form.state?.trim()) payload.state = form.state.trim();
    if (form.zip?.trim()) payload.zip = form.zip.trim();
    if (form.address?.trim()) payload.address = form.address.trim();
    if (form.preferredContactMethod) payload.preferredContactMethod = form.preferredContactMethod;

    submitInvite.mutate(payload, {
      onSuccess: () => setSubmitted(true),
    });
  }

  if (submitted) {
    return <SuccessScreen workspaceName={workspaceName} />;
  }

  if (!token) {
    return (
      <InvalidInviteMessage message="No invitation token was found in this link. Please scan the QR code again or ask your evangelist for a new link." />
    );
  }

  if (isLoading) {
    return <ContactJoinSkeleton />;
  }

  if (isError || !data?.valid || !invite) {
    const message =
      error instanceof HttpError
        ? error.message
        : "This invitation link is invalid or has expired. Please ask your evangelist for a new one.";

    return <InvalidInviteMessage message={message} />;
  }

  return (
    <div className="w-full max-w-md space-y-7">
      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold text-gray-900">Join {invite.workspaceName}</h2>
        <p className="text-sm text-gray-500">
          Share your details so {invite.workspaceName} can follow up with you.
        </p>
      </div>

      {submitInvite.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          {submitInvite.error instanceof HttpError
            ? submitInvite.error.message
            : "Could not submit your details. Please try again."}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="firstName" className={labelClassName()}>
              First name
            </label>
            <input
              id="firstName"
              type="text"
              required
              value={form.firstName}
              onChange={(e) => patch("firstName", e.target.value)}
              placeholder="Amara"
              className={fieldClassName()}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="lastName" className={labelClassName()}>
              Last name
            </label>
            <input
              id="lastName"
              type="text"
              value={form.lastName}
              onChange={(e) => patch("lastName", e.target.value)}
              placeholder="Okafor"
              className={fieldClassName()}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="phone" className={labelClassName()}>
              Phone
            </label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => patch("phone", e.target.value)}
              placeholder="+234 800 000 0000"
              className={fieldClassName()}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="email" className={labelClassName()}>
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => patch("email", e.target.value)}
              placeholder="name@example.com"
              className={fieldClassName()}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className={labelClassName()}>Preferred contact method</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Preferred contact method">
            {PREFERRED_CONTACT_METHODS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={form.preferredContactMethod === value}
                onClick={() =>
                  setForm((prev) => ({ ...prev, preferredContactMethod: value }))
                }
                className={`py-2.5 rounded-xl text-sm font-semibold transition-all duration-150
                  ${form.preferredContactMethod === value
                    ? "bg-[#1A7A3C] text-white shadow-sm"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <p className={labelClassName()}>
            Address <span className="font-normal text-gray-400">(optional)</span>
          </p>
          <input
            id="address"
            type="text"
            value={form.address}
            onChange={(e) => patch("address", e.target.value)}
            placeholder="Street address"
            className={fieldClassName()}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              id="city"
              type="text"
              value={form.city}
              onChange={(e) => patch("city", e.target.value)}
              placeholder="City"
              className={fieldClassName()}
            />
            <input
              id="state"
              type="text"
              value={form.state}
              onChange={(e) => patch("state", e.target.value)}
              placeholder="State / Province"
              className={fieldClassName()}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              id="zip"
              type="text"
              value={form.zip}
              onChange={(e) => patch("zip", e.target.value)}
              placeholder="ZIP / Postal code"
              className={fieldClassName()}
            />
            <input
              id="country"
              type="text"
              value={form.country}
              onChange={(e) => patch("country", e.target.value)}
              placeholder="Country"
              className={fieldClassName()}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitInvite.isPending || !form.firstName.trim()}
          className="w-full py-3.5 rounded-xl bg-[#1A7A3C] text-white font-semibold text-sm hover:bg-[#155c2d] hover:shadow-lg hover:shadow-green-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E52] focus-visible:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {submitInvite.isPending ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Submitting…
            </>
          ) : (
            "Submit"
          )}
        </button>

        <p className="text-xs text-center text-gray-400 leading-relaxed">
          By submitting you agree that {invite.workspaceName} may contact you for follow-up.
        </p>
      </form>
    </div>
  );
}

export default function ContactJoinPage() {
  return (
    <div className="flex flex-col lg:flex-row">
      <div
        className="hidden lg:flex lg:w-1/2 lg:sticky lg:top-0 lg:h-svh relative flex-col justify-end p-12 overflow-hidden shrink-0"
        style={{
          backgroundImage: "url('/devotional_evangelism.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-linear-to-br from-black/65 via-black/40 to-[#2E9E52]/25 pointer-events-none" />
        <div className="relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#2E9E52]/20 backdrop-blur-md rounded-full border border-[#2E9E52]/40">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#4ADE80] tracking-wide">HarvestTrack</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight">
            Connect with
            <br />
            your church
          </h1>
          <p className="text-white/80 text-base font-medium leading-7 max-w-sm [text-shadow:0_1px_8px_rgba(0,0,0,0.5)]">
            Fill in a few details and someone from the team will reach out to walk with you on your
            spiritual journey.
          </p>
        </div>
      </div>

      <div
        className="flex-1 relative min-h-svh lg:min-h-0"
        style={{
          backgroundImage: "url('/homebg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
        }}
      >
        <div
          className="absolute inset-0 bg-linear-to-b from-transparent via-white/88 to-white pointer-events-none lg:bg-white/95 lg:from-white/95 lg:via-white/95 lg:to-white/95"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-center px-5 py-10 lg:px-12 lg:py-16">
          <Suspense fallback={<ContactJoinSkeleton />}>
            <ContactJoinInner />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
