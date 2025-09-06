"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageCircle, Users, BookOpen, Mail } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getDepartmentStats } from "@/functions/Department";
import { toast } from "sonner";
import { Department } from "@/types/Department";
import { Course } from "@/types/Course";
import { getAllCoursesByDepartment } from "@/functions/Course";
import { getAllStudentByDepartment } from "@/functions/Student";
import { Student } from "@/types/Student";
import { Period } from "@/types/Period";
import { getAllPeriods } from "@/functions/Period";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useUserStore } from "@/lib/userStore";

export default function DepartmentPage() {
  const router = useRouter();
  const { user, loadUserFromCookie } = useUserStore();
  const [department, setDepartment] = useState<Department>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [semesters, setSemesters] = useState<Period[]>([]);
  const [countCourses, setCountCourses] = useState(0);
  const [countStudents, setCountStudents] = useState(0);
  const [countLecturers, setCountLecturers] = useState(0);
  const [selectedSemester, setSelectedSemester] = useState("");
  const [filterMyCourses, setFilterMyCourses] = useState(false);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    async function fetchData() {
      if (!user?.department._id) return;
      await Promise.all([
        getDepartmentStats(user.department._id)
          .then(
            ({ countCourses, countStudents, countLecturers, department }) => {
              setCountCourses(countCourses);
              setCountStudents(countStudents);
              setCountLecturers(countLecturers);
              setDepartment(department);
            },
          )
          .catch((error) => toast.error((error as Error).message)),
        getAllCoursesByDepartment(user.department._id)
          .then((courses) => setCourses(courses))
          .catch((error) => toast.error((error as Error).message)),
        getAllStudentByDepartment(user.department._id)
          .then((students) => setStudents(students))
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

  const handleMessage = async (userId: string, name: string) => {
    router.push(`/dashboard/message/${userId}`);
  };

  return (
    <div className="md:p-6 lg:p-8">
      <div className="space-y-8">
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <CardTitle className="text-3xl font-bold text-gray-900">
                  {department?.name}
                </CardTitle>
                <CardDescription className="text-lg text-gray-600 max-w-2xl">
                  {department?.programTitle}
                </CardDescription>
                <CardDescription className="text-gray-600">
                  {department?.maxLevels || 100 / 100} Levels (100 -{" "}
                  {department?.maxLevels})
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {countStudents}
                  </div>
                  <div className="text-sm text-gray-600">Students</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {countCourses}
                  </div>
                  <div className="text-sm text-gray-600">Courses</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {countLecturers}
                  </div>
                  <div className="text-sm text-gray-600">Lecturers</div>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Tabs defaultValue="100" className="space-y-6">
          <TabsList
            className={`grid w-full grid-cols-${(department?.maxLevels || 100) / 100} bg-white/80 backdrop-blur-sm`}
          >
            {Array.from({ length: (department?.maxLevels || 100) / 100 }).map(
              (_, i) => (
                <TabsTrigger
                  key={i}
                  value={`${(i + 1) * 100}`}
                  className="text-sm font-medium"
                >
                  {(i + 1) * 100} Level
                </TabsTrigger>
              ),
            )}
          </TabsList>

          {Array.from({ length: (department?.maxLevels || 100) / 100 }).map(
            (_, i) => (
              <TabsContent
                key={i}
                value={`${(i + 1) * 100}`}
                className="space-y-6"
              >
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                    <CardHeader className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
                      <div className="md:flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-blue-600" />
                          {(i + 1) * 100} Level Courses
                        </CardTitle>
                        <CardDescription>
                          All courses offered at the {(i + 1) * 100} level
                        </CardDescription>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Switch
                            checked={filterMyCourses}
                            onCheckedChange={() =>
                              setFilterMyCourses(!filterMyCourses)
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <span className="text-sm text-gray-600">
                            {filterMyCourses ? "My Courses" : "All Courses"}
                          </span>
                        </div>
                        <Select
                          value={selectedSemester}
                          onValueChange={(semester) =>
                            setSelectedSemester(semester)
                          }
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
                        .filter((c) =>
                          filterMyCourses
                            ? Number(c.level) === (i + 1) * 100 &&
                              c.semesterId._id === selectedSemester &&
                              c.lecturer._id === user?._id
                            : Number(c.level) === (i + 1) * 100 &&
                              c.semesterId._id === selectedSemester,
                        )
                        .map((course, i) => (
                          <Card
                            key={i}
                            className="border border-gray-200 bg-white"
                          >
                            <CardContent className="px-4">
                              <div className="flex justify-between items-start mb-3">
                                <div>
                                  <h4 className="font-semibold text-gray-900">
                                    {course.name}
                                  </h4>
                                  <p className="text-sm text-gray-600">
                                    {course.code}
                                  </p>
                                </div>
                                <Badge variant="secondary">
                                  {course.units} Credits Units
                                </Badge>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage
                                      src={course.lecturer.userId.photo}
                                    />
                                    <AvatarFallback>
                                      {course.lecturer.userId.fullName
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      {course.lecturer.userId.fullName}
                                    </p>
                                    <p className="text-xs text-gray-500"></p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleMessage(
                                        course.lecturer.userId._id,
                                        course.lecturer.userId.fullName,
                                      )
                                    }
                                  >
                                    <Mail className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </CardContent>
                  </Card>

                  <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-green-600" />
                        {(i + 1) * 100} Level Students
                      </CardTitle>
                      <CardDescription>
                        Students currently enrolled at the {(i + 1) * 100} level
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {students
                          .filter((s) => Number(s.level) === (i + 1) * 100)
                          .map((student, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={student.userId.photo} />
                                  <AvatarFallback>
                                    {student.userId.fullName
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {student.userId.fullName}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {student.userId.email}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  GPA: {Number(student.cgpa).toFixed(2)}
                                </Badge>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    handleMessage(
                                      student.userId._id,
                                      student.userId.fullName,
                                    )
                                  }
                                  className="h-8 w-8 p-0"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            ),
          )}
        </Tabs>
      </div>
    </div>
  );
}
