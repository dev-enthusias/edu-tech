import {
  InputCommunityComment,
  InputCommunityPost,
} from "@/types/CommunityPost";

export async function createCommunityPost(communityPost: InputCommunityPost) {
  const response = await fetch("/api/community", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(communityPost),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function getCommunityPosts() {
  const response = await fetch(`/api/community`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.communityPosts;
}

export async function getRandom3CommunityPosts() {
  const response = await fetch(`/api/community/random3`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.communityPosts;
}

export async function getCommunityPost(slug: string) {
  const response = await fetch(`/api/community?slug=${slug}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.communityPost;
}

export async function likeCommunityPost(slug: string) {
  const response = await fetch(`/api/community/like?slug=${slug}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}

export async function commentCommunityPosts(
  communityPost: InputCommunityComment,
) {
  const response = await fetch("/api/community", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(communityPost),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.communityPosts;
}
