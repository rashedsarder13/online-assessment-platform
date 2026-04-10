import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { CandidatesList } from "@/components/employer/candidates-list";

interface CandidatesPageProps {
  params: Promise<{ id: string }>;
}

export default async function CandidatesPage({ params }: CandidatesPageProps) {
  const { id } = await params;

  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8">
          <CandidatesList examId={id} />
        </main>
      </div>
    </AuthGuard>
  );
}
