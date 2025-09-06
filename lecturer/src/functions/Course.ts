export async function getAllCoursesByDepartment(departmentId: string) {
  const response = await fetch(`/api/course?departmentId=${departmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.courses;
}

export async function getLecturerCourses() {
  const response = await fetch("/api/course?me=true");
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
