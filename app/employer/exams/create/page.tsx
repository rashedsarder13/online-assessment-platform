import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { CreateExamForm } from "@/components/employer/create-exam/create-exam-form";

export default function CreateExamPage() {
  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container py-8 max-w-3xl">
          <CreateExamForm />
        </main>
      </div>
    </AuthGuard>
  );
}
