"use client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUserStore } from "@/lib/userStore";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Notification } from "@/types/Notification";
import { toast } from "sonner";
import moment from "moment";

export default function OverviewPage() {
  const { user, loadUserFromCookie } = useUserStore();
  const [dashboardData, setDashboardData] = useState({
    totalCourses: 0,
    ongoingAssignments: 0,
  });
  const [announcements, setAnnouncements] = useState<Notification[]>([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/dashboard");
        const data = await response.json();
        if (!response) throw new Error(data.message);
        setDashboardData(data.data);
      } catch (error) {
        toast.error((error as Error).message);
      }
    };

    const fetchAnnouncements = async () => {
      try {
        const response = await fetch("/api/notification");
        const data = await response.json();
        if (!response) throw new Error(data.message);
        const announcements = data.notifications.filter(
          (notification: any) => notification.type === "Announcement",
        );
        setAnnouncements(announcements);
      } catch (error) {
        toast.error((error as Error).message);
      }
    };

    fetchDashboardData();
    fetchAnnouncements();
  }, []);

  return (
    <div className="space-y-8 m-x-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.userId.fullName}
        </h1>
        <p className="text-gray-600">Here's an overview of your activities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Total Courses
            </CardTitle>
            <BookOpen className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {dashboardData.totalCourses}
            </div>
            <p className="text-xs text-gray-500 mt-1">Active this semester</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              Ongoing Assignments
            </CardTitle>
            <ClipboardList className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">
              {dashboardData.ongoingAssignments}
            </div>
            <p className="text-xs text-gray-500 mt-1">Due within 2 weeks</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-gray-700" />
          <h2 className="text-xl font-semibold text-gray-900">
            Important Announcements
          </h2>
        </div>

        <div className="space-y-4">
          {announcements.map((announcement, i) => (
            <Card
              key={announcement._id}
              className="border-l-4 border-l-primary border-0 shadow-sm bg-primary/10"
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        {announcement.title}
                      </h3>
                      <Badge variant="default" className="text-xs">
                        Important
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">
                      {announcement.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Calendar className="h-3 w-3" />
                      <span>{moment(announcement.createdAt).fromNow()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
