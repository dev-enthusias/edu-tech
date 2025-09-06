"use client";
import React, { useState, useEffect } from "react";
import { useUserStore } from "@/lib/userStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Pin, Plus, ThumbsUp, ThumbsDown } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { ForumPost } from "@/types/ForumPost";
import {
  createForumPost,
  getForumPosts,
  likeForumPost,
  pinForumPost,
} from "@/functions/ForumPost";
import { getOneCourse } from "@/functions/Course";
import { Course } from "@/types/Course";
import { formatDate } from "@/lib/utils";
import Image from "next/image";
import {
  Dialog,
  DialogClose,
  DialogHeader,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ForumPage() {
  const { courseId } = useParams();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { user, loadUserFromCookie } = useUserStore();
  const [course, setCourse] = useState<Course>();
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [pinnedForumPosts, setPinnedForumPosts] = useState<ForumPost[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    async function fetchData() {
      if (typeof courseId !== "string") return;
      await Promise.all([
        fetchPosts(),
        getOneCourse(courseId)
          .then((course) => setCourse(course))
          .catch((error) => toast.error((error as Error).message)),
      ]);
    }
    fetchData();
  }, [courseId]);

  async function fetchPosts() {
    if (typeof courseId !== "string") return;
    await getForumPosts(courseId)
      .then((forumPosts) => {
        const pinnedPosts = forumPosts.filter((post: ForumPost) => post.pinned);
        const regularPosts = forumPosts.filter(
          (post: ForumPost) => !post.pinned,
        );
        setPinnedForumPosts(pinnedPosts);
        setForumPosts(regularPosts);
      })
      .catch((error) => toast.error((error as Error).message));
  }

  async function likePost(postId: string, voteType: "up" | "down") {
    if (!postId || !voteType) return;
    await likeForumPost(postId, voteType)
      .then(fetchPosts)
      .catch((error) => toast.error((error as Error).message));
  }

  async function pinPost(postId: string) {
    if (!postId) return;
    await pinForumPost(postId)
      .then(fetchPosts)
      .catch((error) => toast.error((error as Error).message));
  }

  const filteredPosts =
    forumPosts.filter(
      (post) =>
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.fullName.toLowerCase().includes(searchQuery.toLowerCase()),
    ) || [];

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || typeof courseId !== "string") return;
    if (!title.trim()) return toast.error("Please enter a title");
    if (!content.trim()) return toast.error("Please enter some content");
    setIsPosting(true);
    try {
      createForumPost({
        title,
        content,
        author: user.userId._id,
        course: courseId,
      }).then((message) => {
        toast.success(message);
        setTitle("");
        setContent("");
        fetchPosts();
      });
    } catch (error) {
      toast.error("Error creating post");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-2xl">{course?.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4 md:flex-row md:space-x-4 md:space-y-0">
            <div className="flex-grow">
              <Input
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus />
                  Post
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white">
                <DialogHeader>
                  <DialogTitle>
                    Share somthing related to {course?.name}
                  </DialogTitle>
                  <DialogDescription></DialogDescription>
                </DialogHeader>

                <form onSubmit={createPost} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter your post title"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="content">Content</Label>

                    <Textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your post content here..."
                      className="min-h-[200px]"
                    />
                  </div>

                  <div className="flex justify-end">
                    <DialogClose asChild>
                      <Button type="submit" disabled={isPosting}>
                        {isPosting ? "Posting..." : "Create Post"}
                      </Button>
                    </DialogClose>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {pinnedForumPosts.map((post) => (
          <Card key={post._id} className="bg-white">
            <CardContent className="flex items-start space-x-4 rounded-xl">
              <div className="flex flex-col items-center space-y-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => likePost(post._id, "up")}
                >
                  <ThumbsUp className="h-5 w-5" />
                </Button>
                <span>
                  {post.votes.reduce(
                    (total, vote) => total + (vote.type === "up" ? 1 : -1),
                    0,
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => likePost(post._id, "down")}
                >
                  <ThumbsDown className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-grow">
                <div className="flex items-center space-x-2">
                  {post.author.photo ? (
                    <Image
                      src={post.author.photo}
                      alt={post.author.fullName}
                      width={30}
                      height={30}
                      className="object-cover rounded-circle"
                    />
                  ) : (
                    <Avatar className="h-[30px] w-[30px]">
                      <AvatarFallback className="text-4xl font-bold">
                        {post.author.fullName
                          .split(" ")
                          .splice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <span className="text-sm text-muted-foreground">
                    Posted by {post.author.fullName},{" "}
                    {formatDate(post.createdAt)}
                  </span>
                  {post.pinned && (
                    <Pin className="h-6 w-6 text-primary md:h-6 md:w-6 lg:h-4 lg:w-4" />
                  )}
                </div>
                <h3 className="text-lg font-semibold mt-2">{post.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground line-clamp-10">
                  {post.content.split("\n").map((line, idx) => (
                    <React.Fragment key={idx}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                </p>
                <div className="flex items-center space-x-4 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => pinPost(post._id)}
                  >
                    {post.pinned ? "Unpin" : "Pin"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredPosts
          .slice()
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .map((post) => (
            <Card key={post._id} className="bg-white">
              <CardContent className="flex items-start space-x-4 bg-white rounded-xl">
                <div className="flex flex-col items-center space-y-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => likePost(post._id, "up")}
                  >
                    <ThumbsUp className="h-5 w-5" />
                  </Button>
                  <span>
                    {post.votes.reduce(
                      (total, vote) => total + (vote.type === "up" ? 1 : -1),
                      0,
                    )}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => likePost(post._id, "down")}
                  >
                    <ThumbsDown className="h-5 w-5" />
                  </Button>
                </div>
                <div className="flex-grow">
                  <div className="flex items-center space-x-2">
                    {post.author.photo ? (
                      <Image
                        src={post.author.photo}
                        alt={post.author.fullName}
                        width={30}
                        height={30}
                        className="object-cover rounded-circle"
                      />
                    ) : (
                      <Avatar className="h-[30px] w-[30px]">
                        <AvatarFallback className="text-4xl font-bold">
                          {post.author.fullName
                            .split(" ")
                            .splice(0, 2)
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <span className="text-sm text-muted-foreground">
                      Posted by {post.author.fullName},{" "}
                      {formatDate(post.createdAt)}
                    </span>
                    {post.pinned && (
                      <Pin className="h-6 w-6 text-primary md:h-6 md:w-6 lg:h-4 lg:w-4" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mt-2">{post.title}</h3>

                  <p className="mt-2 text-sm text-muted-foreground line-clamp-10">
                    {post.content.split("\n").map((line, idx) => (
                      <React.Fragment key={idx}>
                        {line}
                        <br />
                      </React.Fragment>
                    ))}
                  </p>
                  <div className="flex items-center space-x-4 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => pinPost(post._id)}
                    >
                      {post.pinned == true ? "Unpin" : "Pin"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
