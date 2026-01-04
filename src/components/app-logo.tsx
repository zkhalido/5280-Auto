import { cn } from "@/lib/utils";
import { Icons } from "./icons";

export function AppLogo() {
  return (
    <div className="flex items-center gap-2.5">
      <Icons.logo className="h-6 w-6 text-sidebar-foreground" />
      <h1 className="font-headline text-xl font-semibold tracking-wider text-sidebar-foreground">
        5280 AUTO
      </h1>
    </div>
  );
}
