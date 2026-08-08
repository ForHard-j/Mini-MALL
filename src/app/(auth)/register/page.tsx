import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { RegisterForm } from "@/features/auth/components/register-form";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) {
    redirect("/");
  }

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold">注册 Mini Mall</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          创建账号后即可下单和查看订单。
        </p>
      </div>
      <RegisterForm />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        已有账号？
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          去登录
        </Link>
      </p>
    </div>
  );
}
