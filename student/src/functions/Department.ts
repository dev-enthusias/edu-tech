export async function getDepartment() {
  const response = await fetch("/api/department");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.department;
}

export async function getDepartmentStats() {
  const response = await fetch("/api/department/stats");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return {
    message: data.message,
    countCourses: data.countCourses,
    countLecturers: data.countLecturers,
    department: data.department,
  };
}
