import { InputBook, InputVideo } from "@/types/Resource";

export async function addNewBook(book: InputBook) {
  const response = await fetch("/api/book", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllBooks() {
  const response = await fetch("/api/book");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.books;
}

export async function addNewVideo(video: InputVideo) {
  const response = await fetch("/api/video", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(video),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getAllVideos() {
  const response = await fetch("/api/video");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.videos;
}
