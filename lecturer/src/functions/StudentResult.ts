import { InputStudentResult } from "@/types/StudentResult";

export async function publishStudentsResults(
  results: InputStudentResult[],
  course: string,
) {
  const response = await fetch("/api/result", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ results, course }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getResultsByCourseId(courseId: string) {
  const response = await fetch(`/api/result?courseId=${courseId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.results;
}

export async function addBlankAssessment(
  courseId: string,
  studentId: string,
  assessmentType: string,
  assessmentName: string,
  score: number,
) {
  const response = await fetch("/api/result/add-blank-assessment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      courseId,
      studentId,
      assessmentType,
      assessmentName,
      score,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
