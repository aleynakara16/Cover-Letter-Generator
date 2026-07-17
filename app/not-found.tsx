import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <Link href="/" className="mb-2">
        <Logo />
      </Link>
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <Compass className="size-6 text-muted-foreground" />
      </div>
      <div className="space-y-2">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          404
        </h1>
        <p className="text-balance text-muted-foreground">
          This page doesn&apos;t exist. It may have moved, or the link is
          incorrect.
        </p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" render={<Link href="/" />} nativeButton={false}>
          Back to home
        </Button>
        <Button render={<Link href="/dashboard" />} nativeButton={false}>
          Open Dashboard
        </Button>
      </div>
    </div>
  );
}
