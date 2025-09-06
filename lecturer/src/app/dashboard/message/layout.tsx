"use client";

import React, { useState, useRef, useEffect } from "react";
import { useUserStore } from "@/lib/userStore";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Menu, X } from "lucide-react";
import Link from "next/link";
import { Conversation } from "@/types/Message";
import { getConversations } from "@/functions/Message";
import { toast } from "sonner";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loadUserFromCookie } = useUserStore();
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const activeChat = pathname.split("/").pop() || "";

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    getConversations()
      .then((conversations) => setConversations(conversations))
      .catch((error) => toast.error((error as Error).message));
  }, [user]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.innerWidth < 768 &&
      activeChat &&
      activeChat !== "empty"
    ) {
      setSidebarOpen(false);
    }
  }, [activeChat]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleResize = () => {
        if (window.innerWidth >= 768) {
          setSidebarOpen(true);
        }
      };

      window.addEventListener("resize", handleResize);
      handleResize();

      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();

    // If less than 24 hours, show time
    if (diff < 86400000) {
      return new Date(date).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (diff < 604800000) {
      return new Date(date).toLocaleDateString([], { weekday: "short" });
    }

    // Otherwise show date
    return new Date(date).toLocaleDateString([], {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="relative flex flex-col md:flex-row h-[calc(100vh-8rem)]">
      {/* Mobile toggle button */}
      <Button
        variant="outline"
        size="icon"
        className="absolute top-2 left-2 z-50 md:hidden"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>

      {/* Sidebar */}
      <Card
        className={`${sidebarOpen ? "flex" : "hidden"} md:flex flex-col w-full md:w-80 h-full md:border-r md:rounded-r-none absolute md:relative z-40 bg-white`}
      >
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="flex-grow overflow-y-auto p-0">
          <div className="divide-y">
            {conversations.map((conversation, i) => {
              console.log("conversation", conversation);
              return (
                <Link
                  href={`/dashboard/message/${conversation.participant._id}`}
                  key={i}
                  onClick={() => {
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 768
                    ) {
                      setSidebarOpen(false);
                    }
                  }}
                >
                  <div
                    className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
                      activeChat === conversation.participant._id
                        ? "bg-muted"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={conversation.participant.photo} />
                          <AvatarFallback>
                            {conversation.participant.fullName
                              .split(" ")
                              .splice(0, 2)
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex-grow min-w-0">
                        <div className="flex justify-between items-baseline">
                          <h3 className="font-medium truncate">
                            {conversation.participant.fullName}
                          </h3>
                          <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                            {/* {formatTime(_user.createdAt)} */}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="text-sm text-muted-foreground truncate">
                            {conversation.lastMessage}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div
        className={`flex-grow ${
          sidebarOpen &&
          typeof window !== "undefined" &&
          window.innerWidth < 768
            ? "hidden"
            : "flex"
        } md:flex`}
      >
        {children}
      </div>
    </div>
  );
}
