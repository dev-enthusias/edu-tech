import { InputSubmission } from "@/types/Submission";

export async function getAllAssessments() {
  const response = await fetch("/api/assessment");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.assessments;
}

export async function getOneAssessment(assessmentId: string) {
  const response = await fetch(`/api/assessment?assessmentId=${assessmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.assessment;
}

export async function submitAssessment(
  assessmentId: string,
  answers: InputSubmission["answers"],
) {
  const response = await fetch("/api/assessment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ assessmentId, answers }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
