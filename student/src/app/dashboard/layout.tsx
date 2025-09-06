"use client";
import CountdownTimer from "@/components/CountdownTimer";
import SchoolFeesBlock from "@/components/schoolFeeBlock";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenuBadge,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { checkForDebt } from "@/functions/Fee";
import { countUnreadNotifications } from "@/functions/Notification";
import { useUserStore } from "@/lib/userStore";
import { Charge } from "@/types/Charge";
import { Debt } from "@/types/Debt";
import { Fee } from "@/types/Fee";
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  CreditCard,
  FileCheck,
  LayoutGrid,
  LogOut,
  Mail,
  MessageCircleMore,
  Settings,
  User,
  UserCircle,
  Users,
} from "lucide-react";
import { Rock_Salt } from "next/font/google";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Toaster } from "sonner";

const rockSalt = Rock_Salt({
  weight: "400",
  subsets: ["latin"],
});

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loadUserFromCookie, logout } = useUserStore();
  const [charges, setCharges] = useState<Charge[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    countUnreadNotifications().then((count) =>
      setUnreadNotificationsCount(count),
    );
  }, [pathname]);

  useEffect(() => {
    checkForDebt().then((debts) => setDebts(debts));
  }, []);

  const mostRecentTransaction =
    debts
      .filter((item) => item.transaction !== null)
      .sort(
        (a, b) =>
          new Date(b.transaction!.updatedAt).getTime() -
          new Date(a.transaction!.updatedAt).getTime(),
      )[0] || null;

  const dateOfMostRecentTransaction =
    mostRecentTransaction?.transaction?.updatedAt;

  const routeLength = pathname.split("/").length;
  const activeRoute = pathname.split("/")[2] || "";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-gray-100 w-full">
        <Sidebar>
          <SidebarHeader className="p-4 bg-white">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Image
                src={process.env.NEXT_PUBLIC_SCHOOL_LOGO2!}
                alt="School Logo"
                width={200}
                height={50}
              />
            </Link>
          </SidebarHeader>
          <SidebarContent className="flex flex-col justify-between p-4 h-[calc(100vh-4rem)] bg-primary">
            <nav className="space-y-2">
              <Button
                variant="ghost"
                className={`w-full justify-start ${routeLength === 2 && pathname.split("/")[1].startsWith("dashboard") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard">
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  Overview
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("department") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/department">
                  <Building2 className="mr-2 h-4 w-4" />
                  Programmes
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("assessments") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/assessments">
                  <FileCheck className="mr-2 h-4 w-4" />
                  Assessments
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("forums") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/forums">
                  <MessageCircleMore className="mr-2 h-4 w-4" />
                  Forums
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("community") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/community">
                  <Users className="mr-2 h-4 w-4" />
                  Community
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("notifications") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/notifications">
                  <Bell className="mr-2 h-4 w-4" />
                  Notifications
                  {unreadNotificationsCount !== 0 && (
                    <SidebarMenuBadge className="bg-accent text-white mr-4">
                      {unreadNotificationsCount}
                    </SidebarMenuBadge>
                  )}
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("message") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/message">
                  <Mail className="mr-2 h-4 w-4" />
                  Messages
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("resources") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/resources">
                  <BookOpen className="mr-2 h-4 w-4" />
                  Resources
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("timetable") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/timetable">
                  <CalendarClock className="mr-2 h-4 w-4" />
                  Timetable
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("results") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/results">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Results
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("payments") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/payments">
                  <CreditCard className="mr-2 h-4 w-4" />
                  Payments
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("profile") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/profile">
                  <UserCircle className="mr-2 h-4 w-4" />
                  Profile
                </Link>
              </Button>
              <Button
                variant="ghost"
                className={`w-full justify-start ${activeRoute.startsWith("settings") && "bg-accent"}`}
                asChild
              >
                <Link href="/dashboard/settings">
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </Link>
              </Button>
            </nav>

            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1">
          <div className="flex items-center justify-between border-b bg-primary md:bg-white px-6 py-4">
            <SidebarTrigger className="lg:hidden bg-accent text-white" />
            <div className="items-center gap-2 hidden lg:flex">
              <h1 className="text-xl font-semibold">{user?.userId.fullName}</h1>
            </div>
            <div className="flex items-center gap-4 ml-auto">
              <div className="ml-auto flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    className="relative rounded-full"
                  >
                    {user?.userId.photo ? (
                      <Image
                        src={user.userId.photo}
                        alt={user.userId.fullName}
                        width={30}
                        height={30}
                        className="object-cover h-[30px] w-[30px] rounded-full"
                      />
                    ) : (
                      <Avatar className="h-[30px] w-[30px]">
                        <AvatarFallback className="font-bold">
                          {user?.userId.fullName
                            .split(" ")
                            .splice(0, 2)
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/profile">Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Link href="/dashboard/settings">Settings</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={async () => {
                        await logout();
                        router.push("/");
                      }}
                    >
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
          <div className="p-3 lg:p-6 w-screen lg:w-full">
            {(() => (
              <>
                {debts.filter((debt) => !debt.transaction).length !== 0 &&
                debts.length !== 0 &&
                !activeRoute.startsWith("payments") &&
                !activeRoute.startsWith("notifications") &&
                !activeRoute.startsWith("profile") &&
                !activeRoute.startsWith("settings") ? (
                  <>
                    <Head>
                      <title>School Fees Block</title>
                    </Head>
                    <SchoolFeesBlock debts={debts} setDebts={setDebts} />
                  </>
                ) : (
                  children
                )}
              </>
            ))()}
          </div>
        </main>
        <Toaster
          position="top-center"
          richColors
          swipeDirections={["bottom", "left", "right", "top"]}
        />
      </div>
    </SidebarProvider>
  );
}
