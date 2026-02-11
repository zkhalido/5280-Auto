'use client';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { addBlogPost, deleteBlogPost, getBlogPostsCollection } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Trash2, XCircle } from 'lucide-react';
import type { BlogPost } from '@/lib/types';
import Image from 'next/image';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function BlogManagerPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const blogPostsCollection = useMemoFirebase(() => db ? getBlogPostsCollection(db) : null, [db]);
  const { data: posts, isLoading: postsLoading } = useCollection<BlogPost>(blogPostsCollection);

  const sortedPosts = useMemo(() => {
    if (!posts) return [];
    return [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [posts]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const clearImage = () => {
      setImagePreview(null);
      // Also clear the file input value
      const fileInput = document.getElementById('imageFile') as HTMLInputElement;
      if (fileInput) {
          fileInput.value = '';
      }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !body || !db) {
      toast({
        variant: "destructive",
        title: "Missing Fields",
        description: "Please fill out title and body to create a blog post.",
      });
      return;
    }
    setIsLoading(true);
    
    const postData: Omit<BlogPost, 'id' | 'createdAt'> = {
        title,
        body,
    };
    if (imagePreview) {
        postData.imageUrl = imagePreview;
    }

    try {
      addBlogPost(db, postData);
      toast({
        title: "Blog Post Created",
        description: "Your new blog post has been published.",
      });
      // Reset form
      setTitle('');
      setBody('');
      clearImage();
    } catch (error) {
      console.error("Error creating blog post:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not create the blog post. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (post: BlogPost) => {
    if (!db) return;
    deleteBlogPost(db, post.id);
    toast({
      title: "Post Deleted",
      description: `"${post.title}" has been deleted.`,
    });
  };

  return (
    <>
      <div className="flex-1 space-y-8 p-4 md:p-8 pt-6">
        <div>
            <h2 className="text-3xl font-bold tracking-tight">Blog Manager</h2>
            <p className="text-muted-foreground">Create, view, and delete blog posts.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Create New Blog Post</CardTitle>
            <CardDescription>Fill out the form below to publish a new article to the public blog.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Post Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="A catchy title for your post"
                  required
                />
              </div>
               <div className="space-y-2">
                <Label htmlFor="imageFile">Post Image (Optional)</Label>
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                {imagePreview && (
                    <div className="mt-4 relative w-48 h-32">
                        <Image src={imagePreview} alt="Image preview" fill className="rounded-md object-cover" />
                        <Button variant="destructive" size="icon" className="absolute -top-2 -right-2 h-6 w-6 rounded-full" onClick={clearImage}>
                            <XCircle className="h-4 w-4" />
                        </Button>
                    </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="body">Post Body</Label>
                <Textarea
                  id="body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your blog content here. It supports markdown."
                  required
                  rows={10}
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Publish Post
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Existing Posts</CardTitle>
                <CardDescription>Manage your published blog posts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {postsLoading && <p>Loading posts...</p>}
                {!postsLoading && sortedPosts.length === 0 && <p className="text-muted-foreground">No posts found.</p>}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {sortedPosts.map(post => (
                    <Card key={post.id} className="flex flex-col">
                        {post.imageUrl && (
                            <div className="relative w-full aspect-video">
                                <Image src={post.imageUrl} alt={post.title} fill className="object-cover rounded-t-lg" />
                            </div>
                        )}
                        <CardHeader>
                            <CardTitle className="truncate">{post.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                           <p className="text-sm text-muted-foreground line-clamp-3">{post.body}</p>
                        </CardContent>
                        <CardFooter>
                             <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button variant="destructive" className="w-full">
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete the blog post titled &quot;{post.title}&quot;.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(post)}>Delete</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardFooter>
                    </Card>
                ))}
                </div>
            </CardContent>
        </Card>

      </div>
    </>
  );
}
