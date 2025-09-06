"use client";
import SendAnnouncementDialog from "@/components/send-announcement-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useUserStore } from "@/lib/userStore";
import { Notification } from "@/types/Notification";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  Users,
} from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";

export default function OverviewPage() {
  const { user, loadUserFromCookie } = useUserStore();
  const [dashboardData, setDashboardData] = useState({
    totalCourses: 0,
    totalStudents: 0,
    ongoingAssignments: 0,
  });
  const [announcements, setAnnouncements] = useState<Notification[]>([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(true);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [announcementsError, setAnnouncementsError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoadingDashboard(true);
      setDashboardError(null);

      try {
        const response = await fetch("/api/dashboard");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setDashboardData(result.data);
      } catch (error) {
        setDashboardError("Failed to load dashboard data");
      } finally {
        setIsLoadingDashboard(false);
      }
    };

    const fetchAnnouncements = async () => {
      setIsLoadingAnnouncements(true);
      setAnnouncementsError(null);

      try {
        const response = await fetch("/api/notification");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const announcements = result.notifications.filter(
          (notification: any) => notification.type === "Announcement",
        );
        setAnnouncements(announcements);
      } catch (error) {
        setAnnouncementsError("Failed to load announcements");
      } finally {
        setIsLoadingAnnouncements(false);
      }
    };

    fetchDashboardData();
    fetchAnnouncements();
  }, []);

  const retryDashboard = () => {
    const fetchDashboardData = async () => {
      setIsLoadingDashboard(true);
      setDashboardError(null);

      try {
        const response = await fetch("/api/dashboard");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setDashboardData(result.data);
      } catch (error) {
        setDashboardError("Failed to load dashboard data");
      } finally {
        setIsLoadingDashboard(false);
      }
    };

    fetchDashboardData();
  };

  const retryAnnouncements = () => {
    const fetchAnnouncements = async () => {
      setIsLoadingAnnouncements(true);
      setAnnouncementsError(null);

      try {
        const response = await fetch("/api/notification");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const announcements = result.notifications.filter(
          (notification: any) => notification.type === "Announcement",
        );
        setAnnouncements(announcements);
      } catch (error) {
        setAnnouncementsError("Failed to load announcements");
      } finally {
        setIsLoadingAnnouncements(false);
      }
    };

    fetchAnnouncements();
  };

  return (
    <div className="space-y-8 md:mx-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.userId.fullName}
        </h1>
        <p className="text-gray-600">
          Here's an overview of your teaching activities
        </p>
      </div>

      {dashboardError ? (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <p className="text-sm text-red-600">{dashboardError}</p>
          </div>
          <button
            onClick={retryDashboard}
            className="text-sm text-red-700 underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      ) : (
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
                {isLoadingDashboard ? "..." : dashboardData.totalCourses}
              </div>
              <p className="text-xs text-gray-500 mt-1">Active this semester</p>
            </CardContent>
          </Card>

          <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total Students
              </CardTitle>
              <Users className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">
                {isLoadingDashboard ? "..." : dashboardData.totalStudents}
              </div>
              <p className="text-xs text-gray-500 mt-1">Across all courses</p>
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
                {isLoadingDashboard ? "..." : dashboardData.ongoingAssignments}
              </div>
              <p className="text-xs text-gray-500 mt-1">Due within 2 weeks</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-gray-700" />
            <h2 className="text-xl font-semibold text-gray-900">
              Important Announcements
            </h2>
          </div>
          <SendAnnouncementDialog />
        </div>

        {announcementsError ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <p className="text-sm text-red-600">{announcementsError}</p>
            </div>
            <button
              onClick={retryAnnouncements}
              className="text-sm text-red-700 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        ) : isLoadingAnnouncements ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-sm text-gray-500">
              Loading announcements...
            </div>
          </div>
        ) : announcements.length === 0 ? (
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-md">
            <p className="text-sm text-gray-600">No announcements yet.</p>
          </div>
        ) : (
          announcements.slice(0, 5).map((announcement, i) => (
            <Card
              key={i}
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
          ))
        )}
      </div>
    </div>
  );
}
