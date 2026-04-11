import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { EmployerDashboard } from "@/components/employer/dashboard";

export default function EmployerDashboardPage() {
  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen flex flex-col bg-background">
        <Header navLabel="Dashboard" />
        <main className="flex-1 px-8 md:px-16 py-8">
          <EmployerDashboard />
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
