
'use client';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarTrigger,
    SidebarFooter,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { AppLogo } from "./app-logo";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    LayoutDashboard,
    Wrench,
    Users,
    Car,
    Banknote,
    Settings,
    ClipboardCheck,
    Calendar,
    Newspaper,
} from "lucide-react";
import { ThemeToggle } from "./theme-toggle";

const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/jobs", icon: Wrench, label: "Jobs" },
    { href: "/calendar", icon: Calendar, label: "Calendar" },
    { href: "/customers", icon: Users, label: "Customers" },
    { href: "/vehicles", icon: Car, label: "Vehicles" },
    { href: "/inspections", icon: ClipboardCheck, label: "Inspections" },
    { href: "/accounting", icon: Banknote, label: "Accounting" },
    { href: "/blog-manager", icon: Newspaper, label: "Blog Manager" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    return (
        <SidebarProvider>
            <Sidebar collapsible="icon">
                <SidebarHeader>
                    <div className="flex items-center justify-center group-data-[collapsible=icon]:hidden p-2">
                      <Link href="/">
                        <AppLogo />
                      </Link>
                      <div className="flex-grow" />
                      <ThemeToggle />
                    </div>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarMenu className="flex-1">
                        {navItems.map((item) => (
                            <SidebarMenuItem key={item.href} className="px-2 flex-1">
                                <SidebarMenuButton
                                    asChild
                                    variant="default"
                                    isActive={pathname.startsWith(item.href)}
                                    className="h-full justify-start font-bold data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
                                    tooltip={item.label}
                                >
                                    <Link href={item.href}>
                                        <item.icon />
                                        <span>{item.label}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarContent>
                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem className="px-2">
                             <SidebarMenuButton
                                asChild
                                variant="default"
                                isActive={pathname === '/settings'}
                                className="h-full justify-start font-bold data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
                                tooltip="Settings"
                            >
                                <Link href="/settings">
                                    <Settings />
                                    <span>Settings</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset>
                <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    <SidebarTrigger className="md:hidden"/>
                    <div className="ml-auto">
                        {/* UserNav removed */}
                    </div>
                </header>
                <main className="flex-1">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
