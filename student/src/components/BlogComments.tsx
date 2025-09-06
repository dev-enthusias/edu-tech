"use client";

import type React from "react";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { User } from "@/types/User";
import Image from "next/image";

type Comment = {
  _id: string;
  author: User;
  comment: string;
  createdAt: Date | string;
};

interface BlogCommentsProps {
  comments: Comment[];
  slug: string;
  userId: string;
  commentFunction: (slug: string, comment: string, author: string) => void;
}

export function BlogComments({
  comments,
  slug,
  userId,
  commentFunction,
}: BlogCommentsProps) {
  const [newComment, setNewComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newComment.trim()) return;

    setIsSubmitting(true);

    commentFunction(slug, newComment, userId);
    setNewComment("");
    setIsSubmitting(false);
  };

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold mb-6">Comments ({comments.length})</h2>

      <form onSubmit={handleSubmitComment} className="mb-8">
        <Textarea
          placeholder="Share your thoughts..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="mb-4 min-h-[80px]"
        />
        <Button type="submit" disabled={!newComment.trim() || isSubmitting}>
          {isSubmitting ? "Posting..." : "Post Comment"}
        </Button>
      </form>

      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            Be the first to comment on this article!
          </p>
        ) : (
          comments.toReversed().map((comment, i) => (
            <Card key={i} className="bg-white">
              <CardContent>
                <div className="flex gap-4">
                  {comment.author.photo ? (
                    <Image
                      src={comment.author.photo}
                      alt={comment.author.fullName}
                      width={30}
                      height={30}
                      className="object-cover rounded-full ring-4 ring-white shadow-lg"
                    />
                  ) : (
                    <Avatar className="h-10 w-10 ring-4 ring-white shadow-lg">
                      <AvatarFallback className="text-lg font-bold">
                        {comment.author.fullName
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{comment.author.fullName}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-gray-700">{comment.comment}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </section>
  );
}
