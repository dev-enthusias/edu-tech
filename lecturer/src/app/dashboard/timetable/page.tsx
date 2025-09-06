"use client";

import { addDays, format } from "date-fns";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  RadioTower,
  Copy,
} from "lucide-react";
import {
  DayOfWeek,
  TimeSlot,
  Timetable,
  TimetableEntry,
} from "@/types/Timetable";
import { Course } from "@/types/Course";
import { Period } from "@/types/Period";
import { Lecturer } from "@/types/Lecturer";
import { toast } from "sonner";
import Link from "next/link";
import { useUserStore } from "@/lib/userStore";
import { getTimetable } from "@/functions/Timetable";

interface WeekDate {
  date: Date;
  dayName: DayOfWeek;
  dayNumber: number;
  month: string;
}

interface LevelTimetable {
  level: number;
  timetable: Timetable | null;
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

export default function LecturerTimetableView() {
  const [currentWeek, setCurrentWeek] = useState<Date>(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDay());
  const { user, loadUserFromCookie } = useUserStore();
  const [timetables, setTimetables] = useState<LevelTimetable[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("");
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

  const getCurrentTimetable = (): Timetable | null => {
    const levelTimetable = timetables.find(
      (t) => t.level.toString() === selectedLevel,
    );
    return levelTimetable?.timetable || null;
  };

  const getCourseForSlot = (
    day: DayOfWeek,
    timeSlot: TimeSlot,
  ): TimetableEntry | null => {
    const currentTimetable = getCurrentTimetable();
    if (!currentTimetable) return null;

    return (
      currentTimetable?.entries.find(
        (entry) =>
          entry.day === day &&
          entry.timeSlot === timeSlot &&
          entry.course.lecturer._id === user?._id,
      ) || null
    );
  };

  useEffect(() => {
    setLoading(true);
    getTimetable()
      .then((timetables) => {
        setTimetables(timetables);
        const firstAvailableLevel = timetables.find(
          (t: { level: number; timetable: Timetable }) => t.timetable !== null,
        );
        if (firstAvailableLevel) {
          setSelectedLevel(firstAvailableLevel.level.toString());
        } else if (timetables.length > 0) {
          setSelectedLevel(timetables[0].level.toString());
        }
      })
      .catch((error) => toast.error((error as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const formatTimeSlot = (timeSlot: TimeSlot) => {
    return timeSlot.replace(":00", "");
  };

  const currentDayData = weekDates[selectedDay];

  const getUniqueCourses = (): Course[] => {
    const currentTimetable = getCurrentTimetable();
    if (!currentTimetable) return [];

    const uniqueCourseIds = new Set<string>();
    const uniqueCourses: Course[] = [];

    currentTimetable.entries.forEach((entry) => {
      if (
        !uniqueCourseIds.has(entry.course._id) &&
        entry.course.lecturer._id === user?._id
      ) {
        uniqueCourseIds.add(entry.course._id);
        uniqueCourses.push(entry.course);
      }
    });
    return uniqueCourses;
  };

  const uniqueCourses = getUniqueCourses();

  async function startLiveClass(subjectId: string, subjectName: string) {
    if (!user) return;
    setLoadingLiveClass(true);
    try {
      const res = await fetch(`/api/live/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          meetingName: `${subjectName} Lesson`,
          meetingID: subjectId,
          moderatorPW: user._id,
          attendeePW: `${subjectId}`,
          fullName: `Lecturer: ${user.userId.fullName}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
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
    const currentTimetable = getCurrentTimetable();
    if (!currentTimetable) return;

    const dayString = format(weekDays[dayIndex], "EEEE") as DayOfWeek;
    const timeSlot = `${hour.toString().padStart(2, "0")}:00`;
    const timetableEntry = currentTimetable.entries.find((entry) => {
      return (
        entry.day === dayString &&
        convertTime(entry.timeSlot) === timeSlot &&
        entry.course.lecturer._id === user?._id
      );
    });
    return timetableEntry;
  }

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

  function checkOngoingOr10MinutesToStartClass() {
    const currentDayIndex = new Date().getDay();
    const currentHour = new Date().getHours();
    const currentMinutes = new Date().getMinutes();
    if (currentMinutes >= 50) {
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
            <User className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold">
              My Teaching Schedule
            </h1>
          </div>
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>{user?.userId.fullName}</span>
            <span>•</span>
            <span>{user?.department.name}</span>
          </div>
        </div>

        {(() => {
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
                    onClick={() =>
                      startLiveClass(
                        ongoingClass.course._id,
                        ongoingClass.course.name,
                      )
                    }
                    disabled={loadingLiveClass}
                  >
                    <RadioTower className="h-4 w-4" />
                    {loadingLiveClass ? "Starting..." : "Start Live Class"}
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
              <span className="hidden md:inline">Teaching Schedule</span>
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
          ) : timetables.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No teaching schedule available for this semester.
              </p>
            </div>
          ) : (
            <Tabs
              value={selectedLevel}
              onValueChange={setSelectedLevel}
              className="space-y-4"
            >
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-6 bg-white mb-10 md:mb-1">
                {timetables.map((levelTimetable) => (
                  <TabsTrigger
                    key={levelTimetable.level}
                    value={levelTimetable.level.toString()}
                    className={
                      levelTimetable.timetable === null ? "opacity-60" : ""
                    }
                  >
                    Level {levelTimetable.level}
                    {levelTimetable.timetable === null && (
                      <span className="ml-1 text-xs text-muted-foreground">
                        •
                      </span>
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>

              {timetables.map((levelTimetable) => (
                <TabsContent
                  key={levelTimetable.level}
                  value={levelTimetable.level.toString()}
                >
                  {levelTimetable.timetable === null ? (
                    <div className="text-center py-12">
                      <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <Calendar className="h-12 w-12 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        No Timetable Set
                      </h3>
                      <p className="text-gray-500 mb-4">
                        The timetable for Level {levelTimetable.level} has not
                        been created yet.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Please contact the admin to set up the timetable for
                        this level.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Mobile: Day Selector */}
                      <div className="lg:hidden">
                        <div className="flex overflow-x-auto gap-2 pb-2">
                          {weekDates.map((weekDate, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedDay(i)}
                              className={`flex-shrink-0 text-center p-3 rounded-lg border transition-colors min-w-[80px] ${
                                selectedDay === i
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : "bg-white border-gray-200 hover:bg-gray-50"
                              }`}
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

                      {/* Desktop: Week Header */}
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

                      {/* Mobile: Single Day View */}
                      <div className="lg:hidden space-y-3">
                        <div className="text-center mb-4">
                          <h2 className="text-xl font-semibold">
                            {currentDayData.dayName}, {currentDayData.month}{" "}
                            {currentDayData.dayNumber}
                          </h2>
                          <Badge variant="secondary">
                            Level {levelTimetable.level}
                          </Badge>
                        </div>

                        {TIME_SLOTS.map(convertTo12HourFormat).map(
                          (timeSlot) => {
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
                                  <div className="text-sm font-medium">
                                    {formatTimeSlot(timeSlot)}
                                  </div>
                                </div>
                                <div className="flex-1">
                                  {entry ? (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                      <div className="font-medium text-blue-900">
                                        {entry.course.name}
                                      </div>
                                      <div className="text-sm text-blue-600 mt-1">
                                        {entry.course.code} •{" "}
                                        {entry.course.units} units
                                      </div>
                                      <div className="text-xs text-blue-500 mt-1">
                                        Level {entry.course.level}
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
                          },
                        )}
                      </div>

                      {/* Desktop: Timetable Grid */}
                      <div className="hidden lg:block overflow-x-auto">
                        <div className="min-w-full">
                          {TIME_SLOTS.map(convertTo12HourFormat).map(
                            (timeSlot) => (
                              <div
                                key={timeSlot}
                                className="grid grid-cols-8 gap-2 border-b border-gray-100 py-2"
                              >
                                <div className="flex items-center justify-center font-medium text-sm bg-gray-50 rounded p-2">
                                  {formatTimeSlot(timeSlot)}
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
                                            {entry.course.code} •{" "}
                                            {entry.course.units} units
                                          </div>
                                          <div className="text-xs text-blue-500 mt-1">
                                            Level {entry.course.level}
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
                            ),
                          )}
                        </div>
                      </div>

                      {/* Course Summary for Current Level */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-medium mb-3">
                          My Courses - Level {levelTimetable.level}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {uniqueCourses.map((course) => {
                            const courseCount =
                              levelTimetable.timetable?.entries.filter(
                                (entry) =>
                                  entry.course._id === course._id &&
                                  entry.course.lecturer._id === user?._id,
                              ).length;
                            return (
                              <div
                                key={course._id}
                                className="bg-white p-3 rounded-lg border"
                              >
                                <div className="font-medium text-sm">
                                  {course.name}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">
                                  {course.code} • {course.units} units •{" "}
                                  {courseCount}{" "}
                                  {courseCount === 1 ? "class" : "classes"}/week
                                </div>
                                <div className="text-xs text-blue-600 mt-1">
                                  Level {course.level}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {uniqueCourses.length > 0 && (
                          <div className="mt-3 pt-3 border-t">
                            <div className="text-sm text-muted-foreground">
                              Total:{" "}
                              {uniqueCourses.reduce(
                                (sum, course) =>
                                  sum + Number.parseInt(course.units),
                                0,
                              )}{" "}
                              units •{" "}
                              {
                                levelTimetable.timetable.entries.filter(
                                  (entry) =>
                                    entry.course.lecturer._id === user?._id,
                                ).length
                              }{" "}
                              classes per week
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
