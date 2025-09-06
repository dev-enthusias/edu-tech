"use client";
import { addDays, format } from "date-fns";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  GraduationCap,
  RadioTower,
  Copy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  DayOfWeek,
  TimeSlot,
  Timetable,
  TimetableEntry,
} from "@/types/Timetable";
import { Course } from "@/types/Course";
import { Period } from "@/types/Period";
import { Student } from "@/types/Student";
import { getTimetable } from "@/functions/Timetable";
import { toast } from "sonner";
import { useUserStore } from "@/lib/userStore";
import Link from "next/link";

interface WeekDate {
  date: Date;
  dayName: DayOfWeek;
  dayNumber: number;
  month: string;
}

const TIME_SLOTS: TimeSlot[] = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, "0");
  return `${hour}:00`;
});

function convertTo12HourFormat(time24: string): string {
  const [hourStr, minute] = time24.split(":");
  let hour = parseInt(hourStr, 10);
  const period = hour >= 12 ? "PM" : "AM";

  // Convert hour to 12-hour format
  if (hour === 0) {
    hour = 12;
  } else if (hour > 12) {
    hour = hour - 12;
  }

  return `${hour}:${minute} ${period}`;
}

const DAYS: DayOfWeek[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function StudentTimetableView() {
  const { user, loadUserFromCookie } = useUserStore();
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay()); // 0 = Sunday
  const [timetable, setTimetable] = useState<Timetable | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [loadingLiveClass, setLoadingLiveClass] = useState(false);
  const [liveClassLink, setLiveClassLink] = useState("");

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  const getWeekStart = (date: Date): Date => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
  };

  const getWeekDates = (startDate: Date): WeekDate[] => {
    const weekDates: WeekDate[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      weekDates.push({
        date,
        dayName: DAYS[i],
        dayNumber: date.getDate(),
        month: date.toLocaleDateString("en-US", { month: "short" }),
      });
    }
    return weekDates;
  };

  const weekStart = getWeekStart(currentWeek);
  const weekDates = getWeekDates(weekStart);

  const goToPreviousWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeek(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentWeek);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeek(newDate);
  };

  const goToPreviousDay = () => {
    setSelectedDay((prev) => (prev === 0 ? 6 : prev - 1));
  };

  const goToNextDay = () => {
    setSelectedDay((prev) => (prev === 6 ? 0 : prev + 1));
  };

  const getCourseForSlot = (
    day: DayOfWeek,
    timeSlot: TimeSlot,
  ): TimetableEntry | null => {
    if (!timetable) return null;
    return (
      timetable.entries.find(
        (entry) => entry.day === day && entry.timeSlot === timeSlot,
      ) || null
    );
  };

  useEffect(() => {
    setLoading(true);
    getTimetable()
      .then((timetable) => setTimetable(timetable))
      .catch((error) => toast.error((error as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const formatTimeSlot = (timeSlot: TimeSlot) => {
    // return timeSlot.replace(":00", "");
  };

  const currentDayData = weekDates[selectedDay];

  const getUniqueCourses = (): Course[] => {
    if (!timetable) return [];
    const uniqueCourseIds = new Set<string>();
    const uniqueCourses: Course[] = [];

    timetable.entries.forEach((entry) => {
      if (!uniqueCourseIds.has(entry.course._id)) {
        uniqueCourseIds.add(entry.course._id);
        uniqueCourses.push(entry.course);
      }
    });
    return uniqueCourses;
  };
  const uniqueCourses = getUniqueCourses();

  function convertTime(timeString: string): string {
    const [time, modifier] = timeString.split(" ");
    let [hoursStr, minutesStr] = time.split(":");
    let hours = parseInt(hoursStr, 10);
    if (modifier === "PM" && hours < 12) {
      hours += 12;
    } else if (modifier === "AM" && hours === 12) {
      hours = 0;
    }
    return `${hours.toString().padStart(2, "0")}:${minutesStr}`;
  }

  async function joinLiveClass(subjectId: string) {
    setLoadingLiveClass(true);
    try {
      const res = await fetch(`/api/live/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          meetingID: subjectId,
          attendeePW: `${subjectId}`,
          fullName: user?.userId.fullName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message);
        return;
      }
      setLiveClassLink(data.joinUrl);
      window.open(data.joinUrl, "_blank");
    } catch (error) {
      toast.error("Failed to join live class");
    } finally {
      setLoadingLiveClass(false);
    }
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  function getSchedule(hour: number, dayIndex: number) {
    if (!timetable) return;
    const dayString = format(weekDays[dayIndex], "EEEE") as DayOfWeek;
    const timeSlot = `${hour.toString().padStart(2, "0")}:00`;
    const timetableEntry = timetable.entries.find((entry) => {
      return (
        entry.day === dayString && convertTime(entry.timeSlot) === timeSlot
      );
    });
    return timetableEntry;
  }

  function checkOngoingOr10MinutesToStartClass() {
    const currentDayIndex = new Date().getDay();
    const currentHour = new Date().getHours();
    const currentMinutes = new Date().getMinutes();
    if (currentMinutes >= 55) {
      const currentSchedule = getSchedule(currentHour + 1, currentDayIndex);
      if (currentSchedule) {
        return currentSchedule;
      }
    }
    return getSchedule(currentHour, currentDayIndex);
  }
  return (
    <div className="container mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      <div className="flex justify-between">
        <div className="space-y-2 hidden md:block">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold">
              My Class Schedule
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>{user?.userId.fullName}</span>
            <span>•</span>
            <span>{user?.department.name}</span>
            <span>•</span>
            <span>{user?.level} Level</span>
          </div>
        </div>

        {(function () {
          const ongoingClass = checkOngoingOr10MinutesToStartClass();
          if (ongoingClass) {
            return (
              <div className="flex items-center justify-between md:justify-end gap-2">
                {liveClassLink ? (
                  <div className="flex items-center justify-between bg-white rounded border px-2 w-[125px]">
                    <span className="text-sm font-mono text-gray-800 truncate">
                      {liveClassLink}
                    </span>
                    <Link href={liveClassLink} target="_blank">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () =>
                          await navigator.clipboard.writeText(liveClassLink)
                        }
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <Button
                    variant="default"
                    onClick={() => joinLiveClass(ongoingClass.course._id)}
                    disabled={loadingLiveClass}
                  >
                    <RadioTower className="h-4 w-4" />
                    {loadingLiveClass ? "Joining..." : "Join Live Class"}
                  </Button>
                )}
              </div>
            );
          }
        })()}
      </div>

      <Card className="bg-white">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
              <Calendar className="h-4 w-4 md:h-5 md:w-5" />
              <span className="hidden md:inline">Weekly Schedule</span>
              <span className="md:hidden">Schedule</span>
            </CardTitle>

            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex md:hidden items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousDay}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextDay}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : !timetable ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No timetable available for your current level and semester.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="lg:hidden">
                <div className="flex overflow-x-auto gap-2 pb-2">
                  {weekDates.map((weekDate, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedDay(i)}
                      className={cn(
                        "flex-shrink-0 text-center p-3 rounded-lg border transition-colors min-w-[80px]",
                        selectedDay === i
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-white border-gray-200 hover:bg-gray-50",
                      )}
                    >
                      <div className="text-xs">{weekDate.month}</div>
                      <div className="text-lg font-bold">
                        {weekDate.dayNumber}
                      </div>
                      <div className="text-xs font-medium">
                        {weekDate.dayName.slice(0, 3)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="hidden lg:grid lg:grid-cols-8 gap-2 mb-4">
                <div></div>
                {weekDates.map((weekDate, index) => (
                  <div key={index} className="text-center">
                    <div className="text-sm text-muted-foreground">
                      {weekDate.month}
                    </div>
                    <div className="text-2xl font-bold">
                      {weekDate.dayNumber}
                    </div>
                    <div className="text-sm font-medium">
                      {weekDate.dayName}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:hidden space-y-3">
                <div className="text-center mb-4">
                  <h2 className="text-xl font-semibold">
                    {currentDayData.dayName}, {currentDayData.month}{" "}
                    {currentDayData.dayNumber}
                  </h2>
                </div>

                {TIME_SLOTS.map(convertTo12HourFormat).map((timeSlot) => {
                  const entry = getCourseForSlot(
                    currentDayData.dayName,
                    timeSlot,
                  );

                  return (
                    <div
                      key={timeSlot}
                      className="flex gap-3 p-3 border rounded-lg"
                    >
                      <div className="flex-shrink-0 w-16 text-center">
                        <div className="text-sm font-medium">{timeSlot}</div>
                      </div>
                      <div className="flex-1">
                        {entry ? (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <div className="font-medium text-blue-900">
                              {entry.course.name}
                            </div>
                            <div className="text-sm text-blue-600 mt-1">
                              {entry.course.code} • {entry.course.units} units
                            </div>
                            <div className="text-xs text-blue-500 mt-1">
                              {entry.course.lecturer.userId.fullName}
                            </div>
                          </div>
                        ) : (
                          <div className="text-gray-400 text-center py-3">
                            No Class
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hidden lg:block overflow-x-auto">
                <div className="min-w-full">
                  {TIME_SLOTS.map(convertTo12HourFormat).map((timeSlot) => (
                    <div
                      key={timeSlot}
                      className="grid grid-cols-8 gap-2 border-b border-gray-100 py-2"
                    >
                      <div className="flex items-center justify-center font-medium text-sm bg-gray-50 rounded p-2">
                        {timeSlot}
                      </div>

                      {DAYS.map((day) => {
                        const entry = getCourseForSlot(day, timeSlot);

                        return (
                          <div
                            key={`${day}-${timeSlot}`}
                            className="min-h-[60px] flex items-center justify-center p-2"
                          >
                            {entry ? (
                              <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-3 text-center">
                                <div className="font-medium text-blue-900 text-sm">
                                  {entry.course.name}
                                </div>
                                <div className="text-xs text-blue-600 mt-1">
                                  {entry.course.code} • {entry.course.units}{" "}
                                  units
                                </div>
                                <div className="text-xs text-blue-500 mt-1">
                                  {entry.course.lecturer.userId.fullName}
                                </div>
                              </div>
                            ) : (
                              <div className="w-full text-center text-gray-400 text-sm py-3">
                                No Class
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium mb-3">My Courses This Semester</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {uniqueCourses.map((course) => {
                    const courseCount = timetable.entries.filter(
                      (entry) => entry.course._id === course._id,
                    ).length;
                    return (
                      <div
                        key={course._id}
                        className="bg-white p-3 rounded-lg border"
                      >
                        <div className="font-medium text-sm">{course.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {course.code} • {course.units} units • {courseCount}{" "}
                          {courseCount === 1 ? "class" : "classes"}
                          /week
                        </div>
                        <div className="text-xs text-blue-600 mt-1">
                          {course.lecturer.userId.fullName}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {uniqueCourses.length > 0 && (
                  <div className="mt-3 pt-3 border-t">
                    <div className="text-sm text-muted-foreground">
                      Total:{" "}
                      {/* {uniqueCourses.reduce(
                        (sum, course) => sum + course.units,
                        0,
                      )}{" "} */}
                      units • {timetable.entries.length} classes per week
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
