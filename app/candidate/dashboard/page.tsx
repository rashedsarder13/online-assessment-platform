import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { CandidateDashboard } from "@/components/candidate/dashboard";

export default function CandidateDashboardPage() {
  return (
    <AuthGuard requiredRole="candidate">
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <CandidateDashboard />
        </main>
      </div>
    </AuthGuard>
  );
}
