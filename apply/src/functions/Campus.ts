export async function getAllCampuses() {
  const response = await fetch("/api/campus");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.campuses;
}

export async function getOneCampus(campusId: string) {
  const response = await fetch(`/api/campus?campusId=${campusId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.campus;
}
