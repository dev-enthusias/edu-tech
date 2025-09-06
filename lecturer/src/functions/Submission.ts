export async function getAllAssessmentSubmissions(assessmentId: string) {
  const response = await fetch(`/api/submission?assessmentId=${assessmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.submissions;
}

export async function getOneSubmission(submissionId: string) {
  const response = await fetch(`/api/submission?submissionId=${submissionId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.submission;
}

export async function getCourseSubmissions(courseId: string) {
  const response = await fetch(`/api/submission?courseId=${courseId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return { submissions: data.submissions, question: data.question };
}

export async function saveGrade(
  submissionId: string,
  grade: {
    questionId: string;
    isCorrect: boolean;
    score: number;
  }[],
) {
  const response = await fetch("/api/submission", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ submissionId, grade }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
