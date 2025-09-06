"use client";
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { toast } from "sonner";
import { Course } from "@/types/Course";
import { getLecturerCourses } from "@/functions/Course";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function TeacherClassesPage() {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    getLecturerCourses()
      .then((courses) => setCourses(courses))
      .catch((error) => toast.error((error as Error).message));
  }, []);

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
