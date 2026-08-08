import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "@/features/auth/components/login-form";
import { ShoppingBag } from "lucide-react";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth();
  const { callbackUrl } = await searchParams;
  if (session?.user) {
    redirect("/");
  }

  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ShoppingBag className="size-5" />
        </span>
        <h1 className="text-xl font-semibold">登录 Mini Mall</h1>
        <p className="text-sm text-muted-foreground">
          演示账号：demo@minimall.dev / demo123456
        </p>
      </div>
      <LoginForm callbackUrl={callbackUrl} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        还没有账号？
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl ?? "/")}`}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          立即注册
        </Link>
      </p>
    </div>
  );
}
