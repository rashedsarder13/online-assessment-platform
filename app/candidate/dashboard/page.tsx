import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CandidateDashboard } from "@/components/candidate/dashboard";

export default function CandidateDashboardPage() {
  return (
    <AuthGuard requiredRole="candidate">
      <div className="min-h-screen flex flex-col bg-background">
        <Header navLabel="Dashboard" />
        <main className="flex-1 px-8 md:px-16 py-8">
          <CandidateDashboard />
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
