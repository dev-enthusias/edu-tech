"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getAllNotifications,
  markNotificationAllAsRead,
  markNotificationAsRead,
} from "@/functions/Notification";
import { useUserStore } from "@/lib/userStore";
import { Notification } from "@/types/Notification";
import { formatDistanceToNow } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Bell,
  Check,
  CheckCheck,
  Clock,
  FileText,
  MessageSquare,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type NotificationType =
  | "Assessment"
  | "Announcement"
  | "Reminder"
  | "Forum"
  | "Result";

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case "Assessment":
      return <FileText className="h-5 w-5 text-blue-500" />;
    case "Announcement":
      return <Bell className="h-5 w-5 text-amber-500" />;
    case "Reminder":
      return <Clock className="h-5 w-5 text-red-500" />;
    case "Forum":
      return <MessageSquare className="h-5 w-5 text-teal-500" />;
    default:
      return <AlertCircle className="h-5 w-5 text-gray-500" />;
  }
};

// Badge color mapping for notification types
const getNotificationBadgeVariant = (
  type: NotificationType,
): "default" | "secondary" | "destructive" | "outline" => {
  switch (type) {
    case "Assessment":
      return "default";
    case "Announcement":
      return "outline";
    case "Reminder":
      return "destructive";
    case "Forum":
      return "secondary";
    default:
      return "outline";
  }
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const { user, loadUserFromCookie } = useUserStore();

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    getAllNotifications().then((notifications) =>
      setNotifications(notifications),
    );
  }, []);

  // Count unread notifications
  const unreadCount = notifications.filter(
    (notification) => notification.status === "Not Seen",
  ).length;

  // Mark a single notification as read
  const markAsRead = async (id: string) => {
    await markNotificationAsRead(id).then(() =>
      getAllNotifications().then((notifications) =>
        setNotifications(notifications),
      ),
    );
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    markNotificationAllAsRead().then(() =>
      getAllNotifications().then((notifications) =>
        setNotifications(notifications),
      ),
    );
  };

  // Filter notifications based on active filter
  const getFilteredNotifications = () => {
    let filtered = notifications;

    // Filter by type
    if (activeFilter !== "all") {
      filtered = filtered.filter(
        (notification) => notification.type === activeFilter,
      );
    }
    if (activeFilter === "unread") {
      filtered = notifications.filter(
        (notification) => notification.status === "Not Seen",
      );
    }

    return filtered;
  };

  const filteredNotifications = getFilteredNotifications();

  function getNotificationBadgeBg(type: string): string {
    switch (type) {
      case "Assessment":
        return "bg-blue-500";
      case "Announcement":
        return "bg-amber-500 text-white";
      case "Reminder":
        return "bg-red-500";
      case "Forum":
        return "bg-teal-500 text-white";
      default:
        return "bg-gray-500";
    }
  }
  return (
    <div className="container mx-auto py-6 px-4 max-w-4xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${
                  unreadCount !== 1 ? "s" : ""
                }`
              : "All caught up!"}
          </p>
        </div>

        <Button
          variant="outline"
          className="mt-4 md:mt-0 bg-white"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      <Tabs
        defaultValue="all"
        className="w-full"
        onValueChange={setActiveFilter}
      >
        <TabsList className="grid grid-cols-2 lg:grid-cols-5 h-24 md:h-10 mb-4 bg-white">
          <TabsTrigger value="all" className="flex-1 w-full whitespace-nowrap">
            All
          </TabsTrigger>
          <TabsTrigger
            value="unread"
            className="flex-1 w-full whitespace-nowrap"
          >
            Unread
          </TabsTrigger>
          <TabsTrigger
            value="assessment"
            className="flex-1 w-full whitespace-nowrap"
          >
            Assessment
          </TabsTrigger>
          <TabsTrigger
            value="announcement"
            className="flex-1 w-full whitespace-nowrap"
          >
            Announcements
          </TabsTrigger>
          <TabsTrigger
            value="forum"
            className="flex-1 w-full whitespace-nowrap"
          >
            Forum
          </TabsTrigger>
        </TabsList>
        <TabsContent value={activeFilter} className="mt-0">
          <AnimatePresence>
            {filteredNotifications.length > 0 ? (
              <div className="space-y-4">
                {filteredNotifications.map((notification) => (
                  <motion.div
                    key={notification._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.2 }}
                    layout
                  >
                    <Card
                      className={`overflow-hidden bg-white py-0 ${
                        notification.status === "Not Seen"
                          ? "border-l-4 border-l-primary"
                          : ""
                      }`}
                    >
                      <CardContent className="p-0">
                        <div className="flex items-start p-4 gap-3">
                          <div className="mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                              <Link href={notification.link}>
                                <h3
                                  className={`font-medium ${
                                    notification.status === "Not Seen"
                                      ? "font-semibold"
                                      : ""
                                  } hover:underline`}
                                  onClick={() => markAsRead(notification._id)}
                                >
                                  {notification.title}
                                </h3>
                              </Link>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={getNotificationBadgeVariant(
                                    notification.type,
                                  )}
                                  className={`hidden sm:inline-flex ${getNotificationBadgeBg(
                                    notification.type,
                                  )}`}
                                >
                                  {notification.type.charAt(0).toUpperCase() +
                                    notification.type.slice(1)}
                                </Badge>
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                  {formatDistanceToNow(notification.createdAt, {
                                    addSuffix: true,
                                  })}
                                </span>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {notification.description}
                            </p>
                            <div className="flex flex-wrap justify-between items-center mt-3 gap-2">
                              <div className="flex flex-wrap gap-2">
                                <Badge
                                  variant={getNotificationBadgeVariant(
                                    notification.type,
                                  )}
                                  className="sm:hidden"
                                >
                                  {notification.type.charAt(0).toUpperCase() +
                                    notification.type.slice(1)}
                                </Badge>
                              </div>
                              {notification.status === "Not Seen" && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => markAsRead(notification._id)}
                                  className="ml-auto"
                                >
                                  <Check className="mr-1 h-4 w-4" />
                                  Mark as read
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-12 text-center"
              >
                <Bell className="h-12 w-12 text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-medium">No notifications</h3>
                <p className="text-muted-foreground mt-1">
                  {activeFilter === "all"
                    ? "You don't have any notifications yet"
                    : `You don't have any ${activeFilter} notifications`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>
      </Tabs>
    </div>
  );
}
