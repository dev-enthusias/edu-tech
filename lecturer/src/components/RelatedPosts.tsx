import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, User, ArrowRight } from "lucide-react";
import type { CommunityPost } from "@/types/CommunityPost";
import Image from "next/image";
import { formatDate } from "@/lib/utils";

interface RelatedPostsProps {
  posts: CommunityPost[];
}

export function RelatedPosts({ posts }: RelatedPostsProps) {
  const getCategoryColor = (category: string) => {
    const colors = {
      "Academic Departments": "bg-blue-100 text-blue-800 hover:bg-blue-100",
      Technology: "bg-purple-100 text-purple-800 hover:bg-purple-100",
      Education: "bg-green-100 text-green-800 hover:bg-green-100",
      Science: "bg-indigo-100 text-indigo-800 hover:bg-indigo-100",
      Health: "bg-red-100 text-red-800 hover:bg-red-100",
      Business: "bg-orange-100 text-orange-800 hover:bg-orange-100",
    };
    return (
      colors[category as keyof typeof colors] ||
      "bg-gray-100 text-gray-800 hover:bg-gray-100"
    );
  };

  return (
    <section className="space-y-8">
      <div className="text-center">
        <p className="text-muted-foreground">
          Discover more insights from the community
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <Card
            key={post._id}
            className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white group py-0"
          >
            <div className="relative h-[200px] w-full overflow-hidden">
              <Image
                src={post.image}
                alt={post.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Badge
                  variant="secondary"
                  className={getCategoryColor(post.category)}
                >
                  {post.category}
                </Badge>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  {formatDate(post.createdAt)}
                </div>
              </div>

              <h3 className="text-xl font-bold mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors">
                <Link href={`/dashboard/community/${post.slug}`}>
                  {post.title}
                </Link>
              </h3>

              <p className="text-muted-foreground mb-4 line-clamp-3 text-sm leading-relaxed">
                {post.summary}
              </p>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <User className="h-3 w-3" />
                  {post.author.fullName}
                </div>
                <Link href={`/dashboard/community/${post.slug}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-0 group"
                  >
                    Read more
                    <ArrowRight className="h-3 w-3 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
