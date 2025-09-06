import { InputAssessment } from "@/types/Assessment";
import { InputQuestion } from "@/types/Question";

export async function createNewAssessment(
  assessment: InputAssessment,
  questions: InputQuestion["questions"],
) {
  const response = await fetch("/api/assessment", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      assessment,
      question: { assessmentId: "", questions },
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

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

export async function editAssessment(
  assessmentId: string,
  editAssessment: InputAssessment,
  questionId: string,
  questions: InputQuestion["questions"],
) {
  const response = await fetch("/api/assessment", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      assessmentId,
      assessment: editAssessment,
      questionId,
      question: { assessmentId: "", questions },
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function publishAssessment(assessmentId: string) {
  const response = await fetch("/api/assessment", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      assessmentId,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
