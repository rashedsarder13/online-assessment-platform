import { AuthGuard } from "@/components/auth/auth-guard";
import { ExamScreen } from "@/components/candidate/exam-screen";

interface ExamPageProps {
  params: Promise<{ id: string }>;
}

export default async function ExamPage({ params }: ExamPageProps) {
  const { id } = await params;

  return (
    <AuthGuard requiredRole="candidate">
      <ExamScreen candidateExamId={id} />
    </AuthGuard>
  );
}
