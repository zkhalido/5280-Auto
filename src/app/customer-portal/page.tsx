'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Home, Newspaper, ArrowLeft, ArrowRight } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { getBlogPostsCollection } from "@/lib/data";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const POSTS_PER_PAGE = 5;

export default function BlogPage() {
  const db = useFirestore();
  const blogPostsCollection = useMemoFirebase(() => db ? getBlogPostsCollection(db) : null, [db]);
  const { data: posts, isLoading } = useCollection<BlogPost>(blogPostsCollection);

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const sortedPosts = useMemo(() => {
    if (!posts) return [];
    return [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts]);
  
  const totalPages = Math.ceil(sortedPosts.length / POSTS_PER_PAGE);

  const paginatedPosts = useMemo(() => {
    return sortedPosts.slice(
      (currentPage - 1) * POSTS_PER_PAGE,
      currentPage * POSTS_PER_PAGE
    );
  }, [sortedPosts, currentPage]);

  const toggleExpand = (postId: string) => {
    setExpandedPostId(currentId => (currentId === postId ? null : postId));
  };
  
  return (
    <div className="dark flex flex-col items-center bg-background p-4 sm:p-8 min-h-screen text-foreground">
      <header className="w-full max-w-5xl flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Newspaper className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight">5280 Auto Blog</h1>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Home
          </Link>
        </Button>
      </header>

      <main className="w-full max-w-5xl space-y-12">
        {isLoading && Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent>
          </Card>
        ))}

        {!isLoading && paginatedPosts?.map(post => {
            const isExpanded = expandedPostId === post.id;
            // Simple check to see if the content is long enough to be clamped
            const needsTruncation = post.body.length > 300; 

            return (
              <Card key={post.id} className="overflow-hidden shadow-lg hover:shadow-primary/20 transition-shadow duration-300 flex flex-col">
                <CardHeader>
                  <CardTitle className="text-3xl font-bold">{post.title}</CardTitle>
                  <CardDescription>{format(new Date(post.createdAt), "MMMM d, yyyy")}</CardDescription>
                </CardHeader>
                <CardContent className="pt-6 flex-grow">
                  <p className={cn("whitespace-pre-wrap", !isExpanded && "line-clamp-3")}>{post.body}</p>
                </CardContent>
                {needsTruncation && (
                    <CardFooter>
                        <Button variant="link" onClick={() => toggleExpand(post.id)} className="p-0 text-primary">
                            {isExpanded ? 'Read less' : 'Read more'}
                        </Button>
                    </CardFooter>
                )}
              </Card>
            );
        })}

         {!isLoading && sortedPosts?.length === 0 && (
            <div className="text-center py-16">
                <h2 className="text-2xl font-semibold">No posts yet!</h2>
                <p className="text-muted-foreground mt-2">Check back soon for updates from the shop.</p>
            </div>
        )}

        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-8">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            <span className="text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
