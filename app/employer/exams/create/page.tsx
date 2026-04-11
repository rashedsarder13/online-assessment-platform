import { AuthGuard } from "@/components/auth/auth-guard";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CreateExamForm } from "@/components/employer/create-exam/create-exam-form";

export default function CreateExamPage() {
  return (
    <AuthGuard requiredRole="employer">
      <div className="min-h-screen flex flex-col bg-background">
        <Header navLabel="Online Test" />
        <main className="flex-1 px-8 md:px-16 py-8">
          <CreateExamForm />
        </main>
        <Footer />
      </div>
    </AuthGuard>
  );
}
