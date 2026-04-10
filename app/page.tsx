import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, GraduationCap, Shield, Clock, BarChart3, CheckCircle } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
              Ai
            </div>
            <span className="font-semibold text-lg">Akij iBos</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/employer/login">
              <Button variant="outline">Employer Login</Button>
            </Link>
            <Link href="/candidate/login">
              <Button>Candidate Login</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl text-balance">
          Online Assessment Platform
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto text-pretty">
          A comprehensive platform for conducting online assessments. Create exams,
          manage candidates, and track results with ease.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/employer/login">
            <Button size="lg" variant="outline">
              <Users className="mr-2 h-5 w-5" />
              I&apos;m an Employer
            </Button>
          </Link>
          <Link href="/candidate/login">
            <Button size="lg">
              <GraduationCap className="mr-2 h-5 w-5" />
              I&apos;m a Candidate
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-16">
        <h2 className="text-2xl font-bold text-center mb-12">Platform Features</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Secure Exams</CardTitle>
              <CardDescription>
                Tab switch detection, fullscreen monitoring, and behavioral
                tracking ensure exam integrity.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Clock className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Timed Assessments</CardTitle>
              <CardDescription>
                Set custom durations for each exam with automatic submission
                when time expires.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Real-time Tracking</CardTitle>
              <CardDescription>
                Monitor candidate progress and view detailed analytics for each
                assessment.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CheckCircle className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Multiple Question Types</CardTitle>
              <CardDescription>
                Support for radio buttons, checkboxes, and text-based questions
                with flexible scoring.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Candidate Management</CardTitle>
              <CardDescription>
                Easily assign exams to candidates and track their completion
                status in real-time.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <GraduationCap className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Multi-Step Forms</CardTitle>
              <CardDescription>
                Create comprehensive exams with multiple question sets using an
                intuitive step-by-step form.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Demo Credentials Section */}
      <section className="container py-16">
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <CardTitle>Demo Credentials</CardTitle>
            <CardDescription>
              Use these credentials to explore the platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">Employer Account</h3>
                <p className="text-sm text-muted-foreground font-mono">
                  Email: employer@akijibos.com
                  <br />
                  Password: password123
                </p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <h3 className="font-semibold mb-2">Candidate Account</h3>
                <p className="text-sm text-muted-foreground font-mono">
                  Email: candidate@akijibos.com
                  <br />
                  Password: password123
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Built by Akij iBos - Online Assessment Platform</p>
        </div>
      </footer>
    </div>
  );
}
