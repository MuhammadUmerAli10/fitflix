import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { Spinner } from "@fitflix/ui";

export const metadata = {
  title: "Log In - FitFlix",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Log in to your FitFlix account"
    >
      <Suspense fallback={<Spinner fullPage />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
