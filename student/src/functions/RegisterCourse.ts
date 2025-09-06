export async function registerCourse(
  totalCourseUnits: number,
  courses: string[],
) {
  const response = await fetch("/api/register-course", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      totalCourseUnits,
      coursesStats: courses.map((c) => ({
        courseId: c,
      })),
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllRegisteredCourse() {
  const response = await fetch("/api/register-course");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.registerCourses;
}

export async function getAllCurrentSemesterSessionCourses() {
  const response = await fetch("/api/register-course/courses");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.courses;
}
