import { InputCampus } from "@/types/Campus";

export async function addCampus(campus: InputCampus) {
  const response = await fetch("/api/campus", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(campus),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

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

export async function editCampus(campusId: string, campus: InputCampus) {
  const response = await fetch("/api/campus", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ campusId, campus }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
