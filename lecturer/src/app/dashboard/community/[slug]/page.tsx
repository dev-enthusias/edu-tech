"use client";
import Image from "next/image";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Eye,
  BookOpen,
  AlertCircle,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useUserStore } from "@/lib/userStore";
import { toast } from "sonner";
import {
  commentCommunityPosts,
  getCommunityPost,
  getRandom3CommunityPosts,
  likeCommunityPost,
} from "@/functions/CommunityPost";
import Link from "next/link";
import { CommunityPost } from "@/types/CommunityPost";
import { formatDate } from "@/lib/utils";
import { LikeButton } from "@/components/LikeButton";
import { ShareButtons } from "@/components/ShareButtons";
import { BlogComments } from "@/components/BlogComments";
import { RelatedPosts } from "@/components/RelatedPosts";

export default function CommunityPostPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [relatedPosts, setRelatedPosts] = useState<CommunityPost[]>([]);
  const [post, setPost] = useState<CommunityPost>();
  const [isLoading, setIsLoading] = useState(true);
  const { user, loadUserFromCookie } = useUserStore();

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  async function fetchData() {
    if (typeof slug !== "string") return;
    setIsLoading(true);
    await Promise.all([
      getCommunityPost(slug)
        .then((post) => setPost(post))
        .catch((error) => {
          toast.error((error as Error).message);
          router.push("/dashboard/community");
        })
        .finally(() => setIsLoading(false)),
      getRandom3CommunityPosts().then((posts) => setRelatedPosts(posts)),
    ]);
  }

  useEffect(() => {
    fetchData();
  }, [slug]);

  async function likePost(slug: string) {
    await likeCommunityPost(slug)
      .then(() => getCommunityPost(slug).then((post) => setPost(post)))
      .catch((error) => toast.error((error as Error).message));
  }

  async function commentPost(slug: string, comment: string) {
    await commentCommunityPosts({ slug, comment })
      .then(() => getCommunityPost(slug).then((post) => setPost(post)))
      .catch((error) => toast.error((error as Error).message));
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      "Academic Departments": "bg-blue-100 text-blue-800 hover:bg-blue-100",
      "Admissions and Enrollment":
        "bg-green-100 text-green-800 hover:bg-green-100",
      "Campus Life and Events":
        "bg-purple-100 text-purple-800 hover:bg-purple-100",
      "Career Development and Placement":
        "bg-orange-100 text-orange-800 hover:bg-orange-100",
      "Faculty and Staff": "bg-indigo-100 text-indigo-800 hover:bg-indigo-100",
      "Research and Innovation": "bg-teal-100 text-teal-800 hover:bg-teal-100",
      "Education Disciplines": "bg-cyan-100 text-cyan-800 hover:bg-cyan-100",
      "Student Life": "bg-rose-100 text-rose-800 hover:bg-rose-100",
    };
    return (
      colors[category as keyof typeof colors] ||
      "bg-gray-100 text-gray-800 hover:bg-gray-100"
    );
  };

  const getReadingTime = (content: string) => {
    const wordsPerMinute = 200;
    const wordCount = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / wordsPerMinute);
    return readingTime;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="bg-muted h-6 w-40 mb-8" />

          <div className="space-y-8">
            <Card className="overflow-hidden">
              <Skeleton className="bg-muted h-[400px] w-full" />
              <CardContent className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <Skeleton className="bg-muted h-6 w-32" />
                  <Skeleton className="bg-muted h-4 w-24" />
                </div>
                <Skeleton className="bg-muted h-12 w-3/4" />
                <div className="flex items-center gap-3">
                  <Skeleton className="bg-muted h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="bg-muted h-4 w-32" />
                    <Skeleton className="bg-muted h-3 w-24" />
                  </div>
                </div>
                <div className="space-y-3">
                  <Skeleton className="bg-muted h-4 w-full" />
                  <Skeleton className="bg-muted h-4 w-full" />
                  <Skeleton className="bg-muted h-4 w-3/4" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-16">
            <div className="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-12 h-12 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Article Not Found</h1>
            <p className="text-muted-foreground mb-6">
              The article you're looking for doesn't exist or has been removed.
            </p>
            <Button variant="outline" asChild>
              <Link href="/dashboard/community">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
            asChild
          >
            <Link href="/dashboard/community">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Community
            </Link>
          </Button>
        </div>

        {/* Main Article */}
        <article className="mb-12">
          <Card className="overflow-hidden shadow-xl bg-white py-0">
            {/* Hero Image */}
            <div className="relative h-[500px] w-full">
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Article Meta Overlay */}
              <div className="absolute bottom-8 left-8 right-8">
                <Badge
                  variant="secondary"
                  className={`${getCategoryColor(post?.category)} mb-4 text-sm font-medium`}
                >
                  {post.category}
                </Badge>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                  {post.title}
                </h1>
              </div>
            </div>

            <CardContent className="p-8 md:p-12">
              {/* Author & Meta Info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-8 border-b">
                <div className="flex items-center gap-4">
                  {post.author.photo ? (
                    <Image
                      src={post.author.photo || "/placeholder.svg"}
                      alt={post.author.fullName}
                      width={56}
                      height={56}
                      className="object-cover rounded-full ring-4 ring-white shadow-lg"
                    />
                  ) : (
                    <Avatar className="h-14 w-14 ring-4 ring-white shadow-lg">
                      <AvatarFallback className="text-lg font-bold">
                        {post.author.fullName
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div>
                    <p className="font-semibold text-lg text-gray-900">
                      {post.author.fullName}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(post.createdAt)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {getReadingTime(post.description)} min read
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {post.likes.length} likes
                  </div>
                </div>
              </div>

              {/* TL;DR Section */}
              {post.summary && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-6 mb-8 rounded-r-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                    <h2 className="text-lg font-semibold text-blue-900">
                      TL;DR
                    </h2>
                  </div>
                  <p className="text-blue-800 leading-relaxed">
                    {post.summary}
                  </p>
                </div>
              )}

              <div
                className="prose prose-lg prose-gray max-w-none mb-8 leading-relaxed"
                style={{
                  fontSize: "1.125rem",
                  lineHeight: "1.75",
                }}
                dangerouslySetInnerHTML={{ __html: post.description }}
              />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t">
                <LikeButton
                  initialLikes={post.likes}
                  slug={post.slug}
                  userId={user?.userId._id || ""}
                  likeFunction={likePost}
                />
                <ShareButtons title={post.title} />
              </div>
            </CardContent>
          </Card>
        </article>

        <Separator className="my-12" />

        <Card className="mb-12 shadow-lg bg-white py-0">
          <CardContent className="p-8">
            <BlogComments
              comments={post.comments}
              slug={post.slug}
              userId={user?.userId._id || ""}
              commentFunction={commentPost}
            />
          </CardContent>
        </Card>

        <Separator className="my-12" />

        {/* Related Posts */}
        {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}
      </div>
    </div>
  );
}
