export async function getAllStudentByRegisteredCourse(courseId: string) {
  const response = await fetch(
    `/api/register-course/student?courseId=${courseId}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.students;
}
