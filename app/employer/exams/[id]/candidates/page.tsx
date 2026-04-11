import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CandidatesList } from "@/components/employer/candidates-list";

interface CandidatesPageProps {
  params: Promise<{ id: string }>;
}

export default async function CandidatesPage({ params }: CandidatesPageProps) {
  const { id } = await params;

  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen flex flex-col bg-background">
        <Header navLabel="Online Test" />
        <main className="flex-1 px-8 md:px-16 py-8">
          <CandidatesList examId={id} />
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
