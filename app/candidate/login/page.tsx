import { LoginForm } from "@/components/auth/login-form";

export default function CandidateLoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <LoginForm role="candidate" />
    </main>
  );
}
