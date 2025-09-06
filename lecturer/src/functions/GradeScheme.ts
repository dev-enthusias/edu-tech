export async function getCourseAssessmentTypes(courseId: string) {
  const response = await fetch(
    `/api/grade-scheme/assessment-type?courseId=${courseId}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.gradeScheme.assessmentTypes;
}

export async function getAssessmentAssessmentType(
  assessmentId: string,
  assessmentTypeId: string,
) {
  const response = await fetch(
    `/api/grade-scheme/assessment-type?assessmentId=${assessmentId}&assessmentTypeId=${assessmentTypeId}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.gradeScheme.assessmentTypes;
}
