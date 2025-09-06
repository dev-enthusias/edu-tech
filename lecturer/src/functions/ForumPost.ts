import { InputForumPost } from "@/types/ForumPost";

export async function createForumPost(forum: InputForumPost) {
  const response = await fetch("/api/forum", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(forum),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getForumPosts(courseId: string) {
  const response = await fetch(`/api/forum?courseId=${courseId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.forumPosts;
}

export async function likeForumPost(postId: string, voteType: "up" | "down") {
  const response = await fetch("/api/forum", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      postId,
      like: true,
      voteType,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function pinForumPost(postId: string) {
  const response = await fetch("/api/forum", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      postId,
      pin: true,
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
