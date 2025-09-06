"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, Calendar, User, BookOpen, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { useUserStore } from "@/lib/userStore";
import type { CommunityPost, InputCommunityPost } from "@/types/CommunityPost";
import {
  createCommunityPost,
  getCommunityPosts,
} from "@/functions/CommunityPost";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";
import {
  DialogHeader,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import ImageZoom from "@/components/image-zoom";
import Editor, { ContentEditableEvent } from "react-simple-wysiwyg";
import IKUploadImage from "@/components/imagekit/upload";

export default function CommunityPostPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const { user, loadUserFromCookie } = useUserStore();
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<InputCommunityPost>({
    title: "",
    category: "",
    summary: "",
    description: "",
    image: "",
  });

  const categories = [
    "Academic Departments",
    "Admissions and Enrollment",
    "Campus Life and Events",
    "Career Development and Placement",
    "Faculty and Staff",
    "Research and Innovation",
    "Education Disciplines",
    "Student Life",
    "Other",
  ];
  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    setIsLoading(true);
    getCommunityPosts()
      .then((posts) => setPosts(posts))
      .catch((error) => toast.error((error as Error).message))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(query.toLowerCase()) ||
      post.description.toLowerCase().includes(query.toLowerCase()) ||
      post.summary.toLowerCase().includes(query.toLowerCase()) ||
      post.category.toLowerCase().includes(query.toLowerCase()) ||
      post.author.fullName.toLowerCase().includes(query.toLowerCase()),
  );

  async function handleSubmit() {
    if (
      !formData.title ||
      !formData.category ||
      !formData.description ||
      !formData.summary ||
      !formData.image
    )
      return;
    setIsSubmitting(true);
    await createCommunityPost(formData)
      .then((message) => {
        toast.success(message);

        getCommunityPosts().then((posts) => setPosts(posts));
      })
      .catch((error) => toast.error((error as Error).message))
      .finally(() => setIsSubmitting(false));
  }

  const LoadingSkeleton = () => (
    <div className="space-y-8">
      {/* Featured Article Skeleton */}
      <div className="space-y-4">
        <Skeleton className="bg-muted h-8 w-48" />
        <Card className="overflow-hidden">
          <Skeleton className="bg-muted h-[300px] w-full" />
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Skeleton className="bg-muted h-6 w-20" />
              <Skeleton className="bg-muted h-4 w-24" />
            </div>
            <Skeleton className="bg-muted h-8 w-3/4" />
            <div className="space-y-2">
              <Skeleton className="bg-muted h-4 w-full" />
              <Skeleton className="bg-muted h-4 w-full" />
              <Skeleton className="bg-muted h-4 w-2/3" />
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Skeleton className="bg-muted h-8 w-8 rounded-full" />
                <Skeleton className="bg-muted h-4 w-24" />
              </div>
              <Skeleton className="bg-muted h-9 w-24" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Articles Skeleton */}
      <div className="space-y-4">
        <Skeleton className="bg-muted h-8 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="bg-muted h-[180px] w-full" />
              <CardContent className="p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <Skeleton className="bg-muted h-5 w-16" />
                  <Skeleton className="bg-muted h-3 w-20" />
                </div>
                <Skeleton className="bg-muted h-6 w-full" />
                <div className="space-y-2">
                  <Skeleton className="bg-muted h-3 w-full" />
                  <Skeleton className="bg-muted h-3 w-3/4" />
                </div>
                <div className="flex justify-between items-center">
                  <Skeleton className="bg-muted h-4 w-24" />
                  <Skeleton className="bg-muted h-4 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const EmptyState = () => (
    <div className="text-center py-16">
      <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
        <BookOpen className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-semibold mb-2">No articles found</h3>
      <p className="text-muted-foreground mb-6 max-w-md mx-auto">
        {query
          ? `No articles match your search for "${query}". Try adjusting your search terms.`
          : "Be the first to share your knowledge with the community!"}
      </p>
      {!query && (
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4" />
              Create First Post
            </Button>
          </DialogTrigger>
          <DialogContent
            className="bg-white max-h-[80vh] overflow-y-auto
                       w-full max-w-5xl"
          >
            <DialogHeader>
              <DialogTitle>Post Content</DialogTitle>
              <DialogDescription></DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-3">
              <div className="space-y-2">
                <Label htmlFor="image">
                  Featured Image <span className="text-red-500">*</span>
                </Label>
                <div className="flex items-center gap-4">
                  {formData.image ? (
                    <div className="mt-4 relative h-[200px] w-full rounded-md overflow-hidden border">
                      <ImageZoom imageUrl={formData.image} alt="Preview">
                        <Image
                          src={formData.image}
                          alt="Preview"
                          fill
                          className="object-cover hover:scale-105 transition-transform duration-200"
                        />
                      </ImageZoom>
                      <Button
                        variant="ghost"
                        onClick={() => setFormData({ ...formData, image: "" })}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center bg-muted/50 w-full">
                      <Upload className="h-8 w-8 text-foreground mb-2" />
                      <p className="text-sm text-muted-foreground mb-1">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">IMAGES</p>
                      <Label htmlFor="image" className="mt-2 cursor-pointer">
                        <IKUploadImage
                          variant="outline"
                          size="sm"
                          type="button"
                          accept="image/*"
                          buttonText="Select File"
                          setFilePath={(file) =>
                            setFormData({ ...formData, image: file.url })
                          }
                        />
                      </Label>
                    </div>
                  )}
                </div>
                {formData.image && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setFormData({ ...formData, image: "" })}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="Enter post title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">
                  Category <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                  required
                >
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">
                  Summary <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="excerpt"
                  name="excerpt"
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData({ ...formData, summary: e.target.value })
                  }
                  placeholder="Brief summary of the post (will be displayed in previews)"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">
                  Content <span className="text-red-500">*</span>
                </Label>

                {/* <Editor
                  id="content"
                  name="content"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Write your blog post content here..."
                  className="min-h-[200px]"
                /> */}
                <Textarea
                  id="content"
                  name="content"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Write your blog post content here..."
                  className="min-h-[200px]"
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  type="submit"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Publishing..." : "Publish Post"}
                </Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );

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

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <header className="mb-12">
          <div className="text-center mb-8">
            <p className="text-lg text-muted-foreground">
              Stay informed, share, and connect with others
            </p>
          </div>

          <div className="flex justify-between items-center gap-4">
            <div className="relative w-full max-w-md md:max-w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="search"
                placeholder="Search articles, authors, categories..."
                className="pl-10 bg-white shadow-sm border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="shadow-sm">
                  <Plus className="h-4 w-4" />
                  New Post
                </Button>
              </DialogTrigger>
              <DialogContent
                className="bg-white max-h-[80vh] overflow-y-auto
                           w-full max-w-5xl"
              >
                <DialogHeader>
                  <DialogTitle>Post Content</DialogTitle>
                  <DialogDescription></DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="image">
                      Featured Image <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex items-center gap-4">
                      {formData.image ? (
                        <div className="mt-4 relative h-[200px] w-full rounded-md overflow-hidden border">
                          <ImageZoom imageUrl={formData.image} alt="Preview">
                            <Image
                              src={formData.image}
                              alt="Preview"
                              fill
                              className="object-cover hover:scale-105 transition-transform duration-200"
                            />
                          </ImageZoom>
                          <Button
                            variant="ghost"
                            onClick={() =>
                              setFormData({ ...formData, image: "" })
                            }
                          >
                            Remove
                          </Button>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center bg-muted/50 w-full">
                          <Upload className="h-8 w-8 text-foreground mb-2" />
                          <p className="text-sm text-muted-foreground mb-1">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground">
                            IMAGES
                          </p>
                          <Label
                            htmlFor="image"
                            className="mt-2 cursor-pointer"
                          >
                            <IKUploadImage
                              variant="outline"
                              size="sm"
                              type="button"
                              accept="image/*"
                              buttonText="Select File"
                              setFilePath={(file) =>
                                setFormData({ ...formData, image: file.url })
                              }
                            />
                          </Label>
                        </div>
                      )}
                    </div>
                    {formData.image && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setFormData({ ...formData, image: "" })}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      Title <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      placeholder="Enter post title"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value })
                      }
                      required
                    >
                      <SelectTrigger id="category" className="w-full">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="excerpt">
                      Summary <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="excerpt"
                      name="excerpt"
                      value={formData.summary}
                      onChange={(e) =>
                        setFormData({ ...formData, summary: e.target.value })
                      }
                      placeholder="Brief summary of the post (will be displayed in previews)"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="content">
                      Content <span className="text-red-500">*</span>
                    </Label>

                    {/* <Editor
                      id="content"
                      name="content"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      placeholder="Write your blog post content here..."
                      className="min-h-[200px]"
                    /> */}
                    <Textarea
                      id="content"
                      name="content"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      placeholder="Write your blog post content here..."
                      className="min-h-[200px]"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button
                      type="submit"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Publishing..." : "Publish Post"}
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {isLoading ? (
          <LoadingSkeleton />
        ) : filteredPosts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-12">
            <section>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-1 h-8 bg-blue-600 rounded-full"></div>
                <h2 className="text-3xl font-bold text-gray-900">
                  Featured Article
                </h2>
              </div>

              <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white pt-0">
                <div className="relative h-[400px] w-full group">
                  <Image
                    src={filteredPosts[0].image || "/placeholder.svg"}
                    alt={filteredPosts[0].title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <Badge
                      variant="secondary"
                      className={`${getCategoryColor(filteredPosts[0].category)} mb-3`}
                    >
                      {filteredPosts[0].category}
                    </Badge>
                    <h3 className="text-3xl font-bold text-white mb-2 line-clamp-2">
                      {filteredPosts[0].title}
                    </h3>
                  </div>
                </div>

                <CardContent className="p-8">
                  <p className="text-muted-foreground mb-6 text-lg leading-relaxed line-clamp-3">
                    {filteredPosts[0].summary}
                  </p>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      {filteredPosts[0].author.photo ? (
                        <Image
                          src={
                            filteredPosts[0].author.photo || "/placeholder.svg"
                          }
                          alt={filteredPosts[0].author.fullName}
                          width={40}
                          height={40}
                          className="object-cover rounded-full"
                        />
                      ) : (
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="text-sm font-semibold">
                            {filteredPosts[0].author.fullName
                              .split(" ")
                              .slice(0, 2)
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900">
                          {filteredPosts[0].author.fullName}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(filteredPosts[0].createdAt)}
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/dashboard/community/${filteredPosts[0].slug}`}
                    >
                      <Button>Read Article</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Recent Articles */}
            {filteredPosts.length > 1 && (
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-1 h-8 bg-green-600 rounded-full"></div>
                  <h2 className="text-3xl font-bold text-gray-900">
                    Recent Articles
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredPosts.slice(1).map((article) => (
                    <Card
                      key={article._id}
                      className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white group pt-0"
                    >
                      <div className="relative h-[200px] w-full overflow-hidden">
                        <Image
                          src={article.image || "/placeholder.svg"}
                          alt={article.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <Badge
                            variant="secondary"
                            className={getCategoryColor(article.category)}
                          >
                            {article.category}
                          </Badge>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {formatDate(article.createdAt)}
                          </div>
                        </div>

                        <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          <Link href={`/dashboard/community/${article.slug}`}>
                            {article.title}
                          </Link>
                        </h3>

                        <p className="text-muted-foreground mb-4 line-clamp-3 text-sm leading-relaxed">
                          {article.summary}
                        </p>

                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            {article.author.photo ? (
                              <Image
                                src={article.author.photo}
                                alt={article.author.fullName}
                                width={40}
                                height={40}
                                className="object-cover rounded-full"
                              />
                            ) : (
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="text-sm font-semibold">
                                  {article.author.fullName
                                    .split(" ")
                                    .slice(0, 2)
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                            )}
                            {article.author.fullName}
                          </div>
                          <Link href={`/dashboard/community/${article.slug}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-0"
                            >
                              Read more →
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
