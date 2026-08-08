import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Mini Mall 迷你商城</p>
        <p>演示项目，订单支付为模拟流程。</p>
        <Link href="/admin" className="underline-offset-4 hover:underline">
          管理后台
        </Link>
      </div>
    </footer>
  );
}
