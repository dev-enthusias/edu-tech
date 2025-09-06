export async function getAssessmentQuestions(assessmentId: string) {
  const response = await fetch(`/api/question?assessmentId=${assessmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.questions;
}
