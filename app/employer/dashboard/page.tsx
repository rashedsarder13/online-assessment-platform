import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { EmployerDashboard } from "@/components/employer/dashboard";

export default function EmployerDashboardPage() {
  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <EmployerDashboard />
        </main>
      </div>
    </AuthGuard>
  );
}
