export async function getStudentGradeScheme() {
  const response = await fetch("/api/grade-scheme");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.gradeScheme;
}

export async function getAssessmentScheme() {
  const response = await fetch("/api/grade-scheme");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.gradeScheme.assessmentType;
}
