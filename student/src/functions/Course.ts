export async function getAllCourses() {
  const response = await fetch("/api/course");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.courses;
}

export async function getOneCourse(courseId: string) {
  const response = await fetch(`/api/course?courseId=${courseId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.course;
}
