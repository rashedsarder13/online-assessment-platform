import { LoginForm } from "@/components/auth/login-form";

export default function EmployerLoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <LoginForm role="employer" />
    </main>
  );
}
