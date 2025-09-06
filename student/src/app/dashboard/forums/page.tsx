"use client";
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { toast } from "sonner";
import { Course } from "@/types/Course";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { getAllRegisteredCourse } from "@/functions/RegisterCourse";
import { Period } from "@/types/Period";
import { Session } from "@/types/Session";
import { getAllSessions } from "@/functions/Session";
import { getAllPeriods } from "@/functions/Period";
import Semester from "@/models/Semester";

export default function TeacherClassesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [semester, setSemester] = useState<Period>();
  const [session, setSession] = useState<Session>();

  useEffect(() => {
    getAllSessions().then((sessions) =>
      setSession(sessions.find((s: Session) => s.isActive)),
    );
    getAllPeriods().then((semesters) =>
      setSemester(semesters.find((s: Period) => s.isActive)),
    );
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!session?._id || !semester?._id) return;
      getAllRegisteredCourse()
        .then((registerCourses) => {
          const found = registerCourses.find(
            (r: any) =>
              r.session?._id === session?._id &&
              r.semester?._id === semester?._id,
          );
          if (!found) toast.error("No registered courses found");

          setCourses(
            found?.coursesStats?.map(
              (course: { _id: string; courseId: Course }) => course.courseId,
            ) || [],
          );
        })
        .catch((error) => toast.error((error as Error).message));
    }
    fetchData();
  }, [session, semester]);

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-2xl">My Class Forums</CardTitle>
        </CardHeader>
      </Card>

      {courses.map((course, i) => (
        <Link key={i} href={`/dashboard/forums/${course._id}`}>
          <Card
            key={i}
            className="border border-gray-200 bg-white hover:bg-white/50 mb-3"
          >
            <CardContent className="px-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-semibold text-gray-900">{course.name}</h4>
                  <p className="text-sm text-gray-600">{course.code}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    className="cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
