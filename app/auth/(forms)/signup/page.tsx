import RegistrationForm from "@/features/auth/RegistrationForm";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <RegistrationForm invitationToken={token} />;
}
