"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAllCoursesByDepartment } from "@/functions/Course";
import { getAllPeriods } from "@/functions/Period";
import { useUserStore } from "@/lib/userStore";
import { Course } from "@/types/Course";
import { Period } from "@/types/Period";
import { ArrowRight, BookOpen, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ResultsPage() {
  const { user, loadUserFromCookie } = useUserStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<Period[]>([]);
  const [selectedSemester, setSelectedSemester] = useState("");

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    async function fetchData() {
      if (typeof user?.department._id !== "string") return;
      await Promise.all([
        getAllCoursesByDepartment(user.department._id)
          .then((courses) => setCourses(courses))
          .catch((error) => toast.error((error as Error).message)),
        getAllPeriods()
          .then((periods) => {
            setSemesters(periods);
            if (periods.length !== 0) setSelectedSemester(periods[0]._id);
          })
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, [user?.department._id]);

  return (
    <div className="container mx-auto py-6 px-4">
      <Card className="border-0 shadow-lg bg-white/90 backdrop-blur-sm">
        <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
          <div className="md:flex-1">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              Your Courses
            </CardTitle>
            <CardDescription>All your assigned courses</CardDescription>
          </div>

          <div>
            <Select
              value={selectedSemester}
              onValueChange={(semester) => setSelectedSemester(semester)}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Semester" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                {semesters.map((semester, i) => (
                  <SelectItem key={i} value={semester._id}>
                    {semester.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {courses
            .filter((c) => c.semesterId._id === selectedSemester)
            .map((course, i) => (
              <Card key={i} className="border border-gray-200 bg-white">
                <CardContent className="px-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {course.name}
                      </h4>
                      <p className="text-sm text-gray-600">{course.code}</p>
                      <Badge variant="default">
                        {course.units} Credits Units
                      </Badge>
                    </div>
                    <Button size="icon" variant="outline" asChild>
                      <Link href={`/dashboard/results/${course._id}`}>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
