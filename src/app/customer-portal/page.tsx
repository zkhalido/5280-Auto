'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Home, Newspaper } from "lucide-react";
import type { BlogPost } from "@/lib/types";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { getBlogPostsCollection } from "@/lib/data";
import { useMemo } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlogPage() {
  const db = useFirestore();
  const blogPostsCollection = useMemoFirebase(() => db ? getBlogPostsCollection(db) : null, [db]);
  const { data: posts, isLoading } = useCollection<BlogPost>(blogPostsCollection);

  const sortedPosts = useMemo(() => {
    if (!posts) return [];
    return [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts]);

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
            <Skeleton className="h-64 w-full" />
            <CardContent className="pt-6">
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent>
          </Card>
        ))}

        {!isLoading && sortedPosts?.map(post => (
          <Card key={post.id} className="overflow-hidden shadow-lg hover:shadow-primary/20 transition-shadow duration-300">
            <CardHeader>
              <CardTitle className="text-3xl font-bold">{post.title}</CardTitle>
              <CardDescription>{format(new Date(post.createdAt), "MMMM d, yyyy")}</CardDescription>
            </CardHeader>
            {post.imageUrl && (
              <div className="relative w-full aspect-video">
                  <Image
                      src={post.imageUrl}
                      alt={post.title}
                      fill
                      className="object-cover"
                  />
              </div>
            )}
            <CardContent className="pt-6">
              <p>{post.body}</p>
            </CardContent>
          </Card>
        ))}
         {!isLoading && sortedPosts?.length === 0 && (
            <div className="text-center py-16">
                <h2 className="text-2xl font-semibold">No posts yet!</h2>
                <p className="text-muted-foreground mt-2">Check back soon for updates from the shop.</p>
            </div>
        )}
      </main>
    </div>
  );
}
