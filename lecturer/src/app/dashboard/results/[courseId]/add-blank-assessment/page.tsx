"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getOneCourse } from "@/functions/Course";
import { getCourseAssessmentTypes } from "@/functions/GradeScheme";
import { getAllStudentByRegisteredCourse } from "@/functions/RegisterCourse";
import { addBlankAssessment } from "@/functions/StudentResult";
import { Course } from "@/types/Course";
import { AssessmentType } from "@/types/GradeScheme";
import { Student } from "@/types/Student";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function AddBlankAssessmentPage() {
  const { courseId } = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course>();
  const [students, setStudents] = useState<Student[]>([]);
  const [assessmentTypes, setAssessmentTypes] = useState<AssessmentType[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [selectedAssessmentType, setSelectedAssessmentType] =
    useState<string>("");
  const [assessmentName, setAssessmentName] = useState<string>("");
  const [score, setScore] = useState<number>(0);

  async function fetchData() {
    if (!courseId) return;
    try {
      await Promise.all([
        getOneCourse(courseId as string).then((course) => setCourse(course)),
        getCourseAssessmentTypes(courseId as string).then((assessmentTypes) =>
          setAssessmentTypes(assessmentTypes),
        ),
        getAllStudentByRegisteredCourse(courseId as string).then((students) =>
          setStudents(students),
        ),
      ]);
    } catch (error) {
      toast.error((error as Error).message);
      router.push(`/dashboard/results/${courseId}`);
    }
  }

  useEffect(() => {
    fetchData();
  }, [courseId]);

  async function handleAddBlankAssessment() {
    if (
      !courseId ||
      !selectedStudent ||
      !selectedAssessmentType ||
      !assessmentName ||
      typeof score !== "number"
    ) {
      return toast.error("Please fill all fields");
    }
    await addBlankAssessment(
      courseId as string,
      selectedStudent,
      selectedAssessmentType,
      assessmentName,
      score,
    )
      .then((message) => {
        toast.success(message);
        router.push(`/dashboard/results/${courseId}`);
      })
      .catch((error) => toast.error((error as Error).message));
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Card className="bg-white">
          <CardContent>
            <CardTitle>Add Blank Assessment</CardTitle>
            <CardDescription>
              Add a grade for an assessment that was not done on the portal.
            </CardDescription>
          </CardContent>
        </Card>
        <Card className="bg-white">
          <CardContent className="p-4">
            <div className="grid gap-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="student" className="text-left">
                  Student
                </Label>
                <Select onValueChange={setSelectedStudent}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student._id} value={student._id}>
                        {student.userId.fullName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="assessmentType" className="text-left">
                  Assessment Type
                </Label>
                <Select onValueChange={setSelectedAssessmentType}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select an assessment type" />
                  </SelectTrigger>
                  <SelectContent>
                    {assessmentTypes.map((assessmentType) => (
                      <SelectItem
                        key={assessmentType._id}
                        value={assessmentType._id}
                      >
                        {assessmentType.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="assessmentName" className="text-left">
                  Assessment Name
                </Label>
                <Input
                  id="assessmentName"
                  className="col-span-3"
                  value={assessmentName}
                  onChange={(e) => setAssessmentName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="score" className="text-left">
                  Score (%)
                </Label>
                <Input
                  id="score"
                  type="number"
                  className="col-span-3"
                  max={100}
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button onClick={handleAddBlankAssessment}>Add Assessment</Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
