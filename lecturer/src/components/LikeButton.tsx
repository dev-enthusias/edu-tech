"use client";

import { Button } from "@/components/ui/button";
import { User } from "@/types/User";
import { Heart } from "lucide-react";
import { useState } from "react";

interface LikeButtonProps {
  initialLikes: string[];
  slug: string;
  userId: string;
  likeFunction: (slug: string, userId: string) => Promise<void>;
}

export function LikeButton({
  initialLikes,
  slug,
  userId,
  likeFunction,
}: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [isLiking, setIsLiking] = useState(false);

  console.log("likes", likes, "userId", userId);
  const isLiked = likes.includes(userId);

  const handleLike = async () => {
    if (!userId || isLiking) return;

    setIsLiking(true);
    try {
      await likeFunction(slug, userId);
      if (isLiked) {
        setLikes(likes.filter((id) => id !== userId));
      } else {
        setLikes([...likes, userId]);
      }
    } catch (error) {
      // Revert on error - the parent component handles error display
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <Button
      variant={isLiked ? "default" : "outline"}
      onClick={handleLike}
      disabled={!userId || isLiking}
      className={`gap-2 ${isLiked ? "bg-red-500 hover:bg-red-600 text-white" : "hover:bg-red-50 hover:text-red-600 hover:border-red-200"}`}
    >
      <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
      {likes.length} {likes.length === 1 ? "Like" : "Likes"}
    </Button>
  );
}
