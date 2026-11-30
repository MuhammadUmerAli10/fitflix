import { AuthLayout } from "@/components/auth/AuthLayout";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Sign Up - FitFlix",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start your fitness journey today"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
