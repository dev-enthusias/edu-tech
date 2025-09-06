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
import { MessageCircle, Users, BookOpen, AlertCircleIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { getDepartmentStats } from "@/functions/Department";
import { toast } from "sonner";
import { Department } from "@/types/Department";
import { Course } from "@/types/Course";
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
import { getAllCourses } from "@/functions/Course";
import { getAllCourseMates } from "@/functions/Student";
import { RegisterCourse } from "@/types/RegisterCourse";
import {
  getAllRegisteredCourse,
  registerCourse,
} from "@/functions/RegisterCourse";
import { Session } from "@/types/Session";
import { getAllSessions } from "@/functions/Session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { DialogHeader, DialogFooter } from "@/components/ui/dialog";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { GradeScheme } from "@/types/GradeScheme";
import { getStudentGradeScheme } from "@/functions/GradeScheme";
import { Elective } from "@/types/Elective";
import { getAllElectives } from "@/functions/Elective";
import { useRouter } from "next/navigation";

export default function DepartmentPage() {
  const router = useRouter();
  const { user, loadUserFromCookie } = useUserStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [department, setDepartment] = useState<Department>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [semesters, setSemesters] = useState<Period[]>([]);
  const [registerCourses, setRegisterCourses] = useState<RegisterCourse[]>([]);
  const [countCourses, setCountCourses] = useState(0);
  const [countLecturers, setCountLecturers] = useState(0);
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedCourses, setSelectedCourses] = useState<Course[]>([]);
  const [gradeScheme, setGradeScheme] = useState<GradeScheme>();
  const [electives, setElectives] = useState<
    (Elective & { course: { departmentId: { name: string } } })[]
  >([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    async function fetchData() {
      await Promise.all([
        getDepartmentStats()
          .then(({ countCourses, countLecturers, department }) => {
            setCountCourses(countCourses);
            setCountLecturers(countLecturers);
            setDepartment(department);
          })
          .catch((error) => toast.error((error as Error).message)),
        getAllCourses()
          .then((courses) => setCourses(courses))
          .catch((error) => toast.error((error as Error).message)),
        getAllCourseMates()
          .then((students) => setStudents(students))
          .catch((error) => toast.error((error as Error).message)),
        getAllRegisteredCourse()
          .then((registerCourses) => setRegisterCourses(registerCourses))
          .catch((error) => toast.error((error as Error).message)),
        getStudentGradeScheme()
          .then((gradeScheme) => setGradeScheme(gradeScheme))
          .catch((error) => toast.error((error as Error).message)),
        getAllSessions()
          .then((sessions) => setSessions(sessions))
          .catch((error) => toast.error((error as Error).message)),
        getAllPeriods()
          .then((periods) => {
            setSemesters(periods);
            if (periods.length !== 0) setSelectedSemester(periods[0]._id);
          })
          .catch((error) => toast.error((error as Error).message)),
        getAllElectives()
          .then((electives) => setElectives(electives))
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, []);

  const totalUnits = selectedCourses.reduce(
    (sum, course) => sum + Number(course.units),
    0,
  );
  const minUnits = gradeScheme?.minCourseUnits ?? 0;
  const maxUnits = gradeScheme?.maxCourseUnits ?? 0;

  const canRegisterCourse = totalUnits >= minUnits && totalUnits <= maxUnits;

  const handleMessage = async (userId: string, name: string) => {
    // await createConversation([userId], name)
    //   .then(() => router.push(`/dashboard/message/${userId}`))
    //   .catch(() => toast.error("Cannot start conversation"));
    router.push(`/dashboard/message/${userId}`);
  };

  const currentSession = sessions.find((session) => session.isActive);

  async function handleRegisterCourses() {
    const courseIds = selectedCourses.map((c) => c._id);
    try {
      await registerCourse(totalUnits, courseIds).then((message) => {
        toast.success(message);
        setIsDialogOpen(false);
        getAllRegisteredCourse().then((registerCourses) =>
          setRegisterCourses(registerCourses),
        );
      });
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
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
            {Array.from({
              length: (department?.maxLevels || 100) / 100,
            }).map((_, i) => (
              <TabsTrigger
                key={i}
                value={`${(i + 1) * 100}`}
                className="text-sm font-medium"
              >
                {(i + 1) * 100} Level
              </TabsTrigger>
            ))}
          </TabsList>

          {Array.from({
            length: (department?.maxLevels || 100) / 100,
          }).map((_, i) => (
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
                        All courses{" "}
                        {Number(user?.level) > (i + 1) * 100 && "you"} offered
                        at the {(i + 1) * 100} level
                      </CardDescription>
                    </div>

                    <div>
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
                    {/* 1) If student hasn’t reached this level yet, show available courses */}
                    {Number(user?.level) < (i + 1) * 100 &&
                      courses
                        .filter(
                          (c) =>
                            Number(c.level) === (i + 1) * 100 &&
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
                                    <MessageCircle className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}

                    {/* 2) If the students is currently in this level, check if the student has registered Courses alread and display them if so, if not show a button to registere courses */}
                    {Number(user?.level) === (i + 1) * 100 &&
                      (() => {
                        const hasRegistered = registerCourses.find(
                          (rc) =>
                            rc.semester._id === selectedSemester &&
                            rc.session._id === currentSession?._id &&
                            rc.student._id === user?._id,
                        );

                        if (!hasRegistered)
                          return (
                            <Alert
                              variant="destructive"
                              className="bg-red-100/50"
                            >
                              <AlertCircleIcon />
                              <AlertTitle>No Course Registered</AlertTitle>
                              <AlertDescription className="py-3">
                                <Dialog
                                  open={isDialogOpen}
                                  onOpenChange={setIsDialogOpen}
                                >
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      className="border-red-500 bg-red-100/50 hover:text-white hover:bg-red-500"
                                    >
                                      Register your courses
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white">
                                    <DialogHeader>
                                      <DialogTitle>
                                        Register your courses
                                      </DialogTitle>
                                      <DialogDescription>
                                        Register your courses by selecting
                                        courses.
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                      <div className="grid gap-2">
                                        <Label>Select Course</Label>
                                        <div className="border rounded-md p-4 space-y-4">
                                          {courses
                                            .filter(
                                              (c) =>
                                                Number(c.level) ===
                                                  (i + 1) * 100 &&
                                                c.semesterId._id ===
                                                  selectedSemester &&
                                                c.departmentId ===
                                                  user?.department._id,
                                            )
                                            .map((course, j) => (
                                              <div
                                                key={j}
                                                className="flex items-center justify-between"
                                              >
                                                <div>
                                                  <p className="font-medium">
                                                    {course.name}
                                                  </p>
                                                  <p className="text-sm text-muted-foreground">
                                                    {course.units} Units
                                                  </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                  <p className="text-sm text-muted-foreground">
                                                    {selectedCourses.includes(
                                                      course,
                                                    )
                                                      ? "Registered"
                                                      : "Not Registered"}
                                                  </p>
                                                  <Switch
                                                    checked={selectedCourses.includes(
                                                      course,
                                                    )}
                                                    onCheckedChange={(
                                                      checked,
                                                    ) => {
                                                      if (checked) {
                                                        setSelectedCourses(
                                                          (cs) => [
                                                            ...cs,
                                                            course,
                                                          ],
                                                        );
                                                      } else {
                                                        setSelectedCourses(
                                                          (cs) =>
                                                            cs.filter(
                                                              (c) =>
                                                                c !== course,
                                                            ),
                                                        );
                                                      }
                                                    }}
                                                  />
                                                </div>
                                              </div>
                                            ))}
                                        </div>
                                      </div>
                                      {/*
                                        <div className="grid gap-2">
                                          <Label>Select Electives</Label>
                                          <div className="border rounded-md p-4 space-y-4">
                                            {electives.map((elective, j) => (
                                              <div
                                                key={j}
                                                className="flex items-center justify-between"
                                              >
                                                <div>
                                                  <p className="font-medium">
                                                    {elective.course.name}
                                                  </p>
                                                  <p className="text-sm text-muted-foreground">
                                                    {elective.course.units}{" "}
                                                    Units
                                                  </p>
                                                  <p className="text-sm text-muted-foreground">
                                                    {
                                                      elective.course
                                                        .departmentId.name
                                                    }{" "}
                                                    ({elective.course.code})
                                                  </p>
                                                </div>
                                                <Switch
                                                  checked={selectedCourses.includes(
                                                    elective.course,
                                                  )}
                                                  onCheckedChange={(
                                                    checked,
                                                  ) => {
                                                    if (checked) {
                                                      setSelectedCourses(
                                                        (cs) => [
                                                          ...cs,
                                                          elective.course,
                                                        ],
                                                      );
                                                    } else {
                                                      setSelectedCourses((cs) =>
                                                        cs.filter(
                                                          (c) =>
                                                            c !==
                                                            elective.course,
                                                        ),
                                                      );
                                                    }
                                                  }}
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        </div> */}

                                      {selectedCourses.length > 0 && (
                                        <div className="mt-2 p-4 bg-muted rounded-md">
                                          <p className="text-sm">
                                            Minimum Units Allowed: {minUnits}
                                          </p>
                                          <p className="font-medium">
                                            Total Units:{" "}
                                            {selectedCourses.reduce(
                                              (total, course) =>
                                                total + Number(course.units),
                                              0,
                                            )}
                                            /{maxUnits}
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                    <DialogFooter>
                                      <Button
                                        variant="outline"
                                        onClick={() => {
                                          setIsDialogOpen(false);
                                          setSelectedCourses([]);
                                        }}
                                      >
                                        Cancel
                                      </Button>
                                      <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button
                                            disabled={
                                              selectedCourses.length === 0 ||
                                              !canRegisterCourse
                                            }
                                          >
                                            Register Course
                                          </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent className="bg-white">
                                          <AlertDialogHeader>
                                            <AlertDialogTitle>
                                              Are you absolutely sure?
                                            </AlertDialogTitle>
                                            <AlertDialogDescription>
                                              This action cannot be undone. This
                                              will register only the courses you
                                              have selected and you will be
                                              graded on them.
                                            </AlertDialogDescription>
                                          </AlertDialogHeader>
                                          <AlertDialogFooter>
                                            <AlertDialogCancel>
                                              Cancel
                                            </AlertDialogCancel>
                                            <AlertDialogAction
                                              onClick={handleRegisterCourses}
                                            >
                                              Continue
                                            </AlertDialogAction>
                                          </AlertDialogFooter>
                                        </AlertDialogContent>
                                      </AlertDialog>
                                    </DialogFooter>
                                  </DialogContent>
                                </Dialog>
                              </AlertDescription>
                            </Alert>
                          );
                        else
                          return hasRegistered.coursesStats.map(
                            (courseStat, i) => (
                              <Card
                                key={i}
                                className="border border-gray-200 bg-white"
                              >
                                <CardContent className="px-4">
                                  <div className="flex justify-between items-start mb-3">
                                    <div>
                                      <h4 className="font-semibold text-gray-900">
                                        {courseStat.courseId.name}
                                      </h4>
                                      <p className="text-sm text-gray-600">
                                        {courseStat.courseId.code}
                                      </p>
                                    </div>
                                    <Badge variant="secondary">
                                      {courseStat.courseId.units} Credits Units
                                    </Badge>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-8 w-8">
                                        <AvatarImage
                                          src={
                                            courseStat.courseId.lecturer.userId
                                              .photo
                                          }
                                        />
                                        <AvatarFallback>
                                          {courseStat.courseId.lecturer.userId.fullName
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <p className="text-sm font-medium text-gray-900">
                                          {
                                            courseStat.courseId.lecturer.userId
                                              .fullName
                                          }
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
                                            courseStat.courseId.lecturer.userId
                                              ._id,
                                            courseStat.courseId.lecturer.userId
                                              .fullName,
                                          )
                                        }
                                      >
                                        <MessageCircle className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            ),
                          );
                      })()}

                    {/* 3) If the student has passed this level, display all registered courses from that level */}
                    {Number(user?.level) > (i + 1) * 100 &&
                      registerCourses
                        .find(
                          (rc) =>
                            rc.semester._id === selectedSemester &&
                            rc.session._id !== currentSession?._id &&
                            rc.student._id === user?._id,
                        )
                        ?.coursesStats.map(
                          (courseStat, j) =>
                            Number(courseStat.courseId.level) ===
                              (i + 1) * 100 && (
                              <Card
                                key={j}
                                className="border border-gray-200 bg-white"
                              >
                                <CardContent className="px-4">
                                  <div className="flex justify-between items-start mb-3">
                                    <div>
                                      <h4 className="font-semibold text-gray-900">
                                        {courseStat.courseId.name}
                                      </h4>
                                      <p className="text-sm text-gray-600">
                                        {courseStat.courseId.code}
                                      </p>
                                    </div>
                                    <Badge variant="secondary">
                                      {courseStat.courseId.units} Credit Units
                                    </Badge>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-8 w-8">
                                        <AvatarImage
                                          src={
                                            courseStat.courseId.lecturer.userId
                                              .photo
                                          }
                                        />
                                        <AvatarFallback>
                                          {courseStat.courseId.lecturer.userId.fullName
                                            .split(" ")
                                            .map((n) => n[0])
                                            .join("")}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <p className="text-sm font-medium text-gray-900">
                                          {
                                            courseStat.courseId.lecturer.userId
                                              .fullName
                                          }
                                        </p>
                                      </div>
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() =>
                                        handleMessage(
                                          courseStat.courseId.lecturer.userId
                                            ._id,
                                          courseStat.courseId.lecturer.userId
                                            .fullName,
                                        )
                                      }
                                    >
                                      <MessageCircle className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </CardContent>
                              </Card>
                            ),
                        )}
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-green-600" />
                      {(i + 1) * 100} Level Students
                    </CardTitle>
                    <CardDescription>
                      {Number(user?.level) === (i + 1) * 100 ? (
                        "Your coursemates"
                      ) : (
                        <>
                          Students currently enrolled at the {(i + 1) * 100}{" "}
                          level
                        </>
                      )}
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
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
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
          ))}
        </Tabs>
      </div>
    </div>
  );
}
