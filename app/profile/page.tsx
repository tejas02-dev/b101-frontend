"use client";

import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import Post, { Post as PostType } from '@/components/Post';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import api from '@/lib/apis';
import { 
  Eye,
  BarChart3,
  Plus,
  Briefcase,
  MapPin,
  Settings,
  UserPlus,
  Check,
  Upload,
  Save,
  ThumbsUp,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Image as ImageIcon,
  Video,
  X,
  ArrowLeft,
  Search
} from 'lucide-react';

interface ProfileData {
  id: string;
  username: string;
  email: string;
  profilePicture: string | null;
  bio: string | null;
  userCategory: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: {
    id: string;
    name: string;
  } | null;
}

interface Category {
  id: string;
  name: string;
  [key: string]: any;
}

interface SuggestedConnection {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  company?: string;
  mutualConnections?: number;
  requestSent?: boolean;
}

// UserPost type is now exported from Post component, using PostType alias

// Function to fetch profile data
async function getProfileData(): Promise<ProfileData | null> {
  try {
    const response = await api.get('/profile/me');
    return response.data.data || null;
  } catch (error: any) {
    console.error('Error fetching profile data:', error);
    return null;
  }
}

// Function to fetch user posts
async function getUserPosts(): Promise<PostType[]> {
  try {
    const response = await api.get('/posts/me');
    return response.data.data || [];
  } catch (error: any) {
    console.error('Error fetching user posts:', error);
    return [];
  }
}

// Function to fetch categories
async function getCategories(): Promise<Category[]> {
  try {
    const response = await api.get('/categories/');
    if (Array.isArray(response.data.data)) {
      return response.data.data;
    } else if (Array.isArray(response.data)) {
      return response.data;
    }
    return [];
  } catch (error: any) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

// Function placeholder for fetching suggested connections
async function getSuggestedConnections(): Promise<SuggestedConnection[]> {
  // TODO: Implement API call to fetch suggested connections
  // const response = await api.get('/connections/suggested');
  // return response.data.data;
  
  // Return dummy data for now
  return [
    {
      id: '1',
      name: 'John Doe',
      title: 'Senior Frontend Developer',
      company: 'Tech Corp',
      mutualConnections: 5,
      requestSent: false,
    },
    {
      id: '2',
      name: 'Jane Smith',
      title: 'Product Designer',
      company: 'Design Studio',
      mutualConnections: 3,
      requestSent: false,
    },
    {
      id: '3',
      name: 'Mike Johnson',
      title: 'Backend Engineer',
      company: 'Startup Inc',
      mutualConnections: 2,
      requestSent: true,
    },
    {
      id: '4',
      name: 'Sarah Williams',
      title: 'DevOps Specialist',
      company: 'Cloud Services',
      mutualConnections: 4,
      requestSent: false,
    },
  ];
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, loading, subscriptionLimits } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [suggestedConnections, setSuggestedConnections] = useState<SuggestedConnection[]>([]);
  const [loadingConnections, setLoadingConnections] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [userPosts, setUserPosts] = useState<PostType[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  
  // Form states
  const [pictureFile, setPictureFile] = useState<File | null>(null);
  const [picturePreview, setPicturePreview] = useState<string | null>(null);
  const [pictureUploading, setPictureUploading] = useState(false);
  const [bio, setBio] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [profileUpdating, setProfileUpdating] = useState(false);
  const [pictureDialogOpen, setPictureDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [createPostDialogOpen, setCreatePostDialogOpen] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [postImage, setPostImage] = useState<File | null>(null);
  const [postVideo, setPostVideo] = useState<File | null>(null);
  const [postImagePreview, setPostImagePreview] = useState<string | null>(null);
  const [postVideoPreview, setPostVideoPreview] = useState<string | null>(null);
  const [postVisibility, setPostVisibility] = useState<string>('public');
  const [postCreating, setPostCreating] = useState(false);
  const [videoValidationError, setVideoValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, loading, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (isAuthenticated && user) {
        setProfileLoading(true);
        const data = await getProfileData();
        if (data) {
          setProfileData(data);
          setBio(data.bio || '');
          // Set category ID from userCategory (which is now an ID)
          setSelectedCategoryId(data.userCategory || '');
        }
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, user]);

  useEffect(() => {
    const fetchCategories = async () => {
      if (isAuthenticated) {
        const data = await getCategories();
        setCategories(data);
      }
    };

    fetchCategories();
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchConnections = async () => {
      if (isAuthenticated) {
        setLoadingConnections(true);
        const connections = await getSuggestedConnections();
        setSuggestedConnections(connections);
        setLoadingConnections(false);
      }
    };

    fetchConnections();
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchPosts = async () => {
      if (isAuthenticated) {
        setPostsLoading(true);
        const posts = await getUserPosts();
        setUserPosts(posts);
        setPostsLoading(false);
      }
    };

    fetchPosts();
  }, [isAuthenticated]);

  const handleSendConnectionRequest = async (connectionId: string) => {
    // TODO: Implement API call to send connection request
    // await api.post(`/connections/request/${connectionId}`);
    
    // Update local state
    setSuggestedConnections(prev =>
      prev.map(conn =>
        conn.id === connectionId
          ? { ...conn, requestSent: true }
          : conn
      )
    );
  };

  const handleCancelConnectionRequest = async (connectionId: string) => {
    // TODO: Implement API call to cancel connection request
    // await api.delete(`/connections/request/${connectionId}`);
    
    // Update local state
    setSuggestedConnections(prev =>
      prev.map(conn =>
        conn.id === connectionId
          ? { ...conn, requestSent: false }
          : conn
      )
    );
  };

  const handleCreatePostDialogClose = (open: boolean) => {
    setCreatePostDialogOpen(open);
    if (!open) {
      // Reset form state when dialog is closed
      setPostContent('');
      setPostImage(null);
      setPostVideo(null);
      setPostImagePreview(null);
      setPostVideoPreview(null);
      setVideoValidationError(null);
      setPostVisibility('public');
      const input = document.getElementById('post-media') as HTMLInputElement;
      if (input) input.value = '';
    }
  };

  const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPictureFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPicturePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePictureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pictureFile) return;

    setPictureUploading(true);
    try {
      const formData = new FormData();
      formData.append('picture', pictureFile);

      await api.put('/profile/me/picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Refresh profile data
      const data = await getProfileData();
      if (data) {
        setProfileData(data);
      }

      // Reset form and close dialog
      setPictureFile(null);
      setPicturePreview(null);
      setPictureDialogOpen(false);
    } catch (error: any) {
      console.error('Error updating profile picture:', error);
      alert(error.response?.data?.message || 'Failed to update profile picture');
    } finally {
      setPictureUploading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setProfileUpdating(true);
    try {
      const updateData: { bio?: string; userCategory?: string } = {};
      
      // Only include fields that have changed
      if (bio !== (profileData?.bio || '')) {
        updateData.bio = bio;
      }
      // Compare with current category ID (userCategory is now an ID)
      if (selectedCategoryId !== (profileData?.userCategory || '')) {
        updateData.userCategory = selectedCategoryId || undefined;
      }

      // Only make request if there are changes
      if (Object.keys(updateData).length > 0) {
        await api.put('/profile/me', updateData);

        // Refresh profile data and close dialog
        const data = await getProfileData();
        if (data) {
          setProfileData(data);
          setBio(data.bio || '');
          // Set category ID from userCategory (which is now an ID)
          setSelectedCategoryId(data.userCategory || '');
        }
        setProfileDialogOpen(false);
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      alert(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileUpdating(false);
    }
  };

  if (loading || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = profileData?.username || user.username;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/20 to-purple-50/20 dark:from-gray-900 dark:via-indigo-950/20 dark:to-purple-950/20 flex flex-col">
      {/* Top Navbar - Mobile */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50 lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4">
          {/* Back Arrow */}
          <Link href="/feed">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search..."
              className="pl-9 h-9"
            />
          </div>

          {/* Settings Icon */}
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Settings className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Desktop Navbar */}
      <header className="hidden lg:block sticky top-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/feed">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Feed
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Settings className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Profile Information */}
          <div className="lg:col-span-8 space-y-6">
            {/* Profile Header */}
            <Card className="overflow-hidden py-0">
              <CardContent className="p-0">
                {/* Profile Banner */}
                <div className="relative">
                  <div className="h-32 sm:h-40 lg:h-48 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500"></div>
                  <div className="absolute -bottom-12 sm:-bottom-14 lg:-bottom-16 left-4 sm:left-6">
                    <Avatar className="h-24 w-24 sm:h-28 sm:w-28 lg:h-32 lg:w-32 border-4 border-white dark:border-gray-900 shadow-xl">
                      <AvatarImage src={profileData?.profilePicture || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-xl sm:text-2xl font-semibold">
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
                
                <div className="pt-16 sm:pt-18 lg:pt-20 px-4 sm:px-6 pb-4 sm:pb-6">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h1 className="text-2xl sm:text-3xl font-bold mb-2">{displayName}</h1>
                      
                      {profileData?.bio && (
                        <p className="text-gray-600 dark:text-gray-400 mb-3 text-sm sm:text-base">{profileData.bio}</p>
                      )}
                      
                      {profileData?.category?.name && (
                        <div className="inline-block px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm rounded-full border border-indigo-200 dark:border-indigo-800 mb-3">
                          {profileData.category.name}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                      <Button variant="outline" onClick={() => setPictureDialogOpen(true)} size="sm" className="text-xs sm:text-sm">
                        <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                        <span className="hidden sm:inline">Update Picture</span>
                        <span className="sm:hidden">Picture</span>
                      </Button>
                      <Button variant="default" onClick={() => setProfileDialogOpen(true)} size="sm" className="text-xs sm:text-sm">
                        <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                        <span className="hidden sm:inline">Edit Profile</span>
                        <span className="sm:hidden">Edit</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* User Posts Section */}
            <Card className="py-0 gap-0">
              <CardHeader className="px-4 sm:px-6 py-4">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base sm:text-lg">Posts</CardTitle>
                  <Button onClick={() => setCreatePostDialogOpen(true)} size="sm" className="text-xs sm:text-sm">
                    <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
                    <span className="hidden sm:inline">Create Post</span>
                    <span className="sm:hidden">Create</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="px-4 sm:px-6 pb-4 space-y-4">
                {postsLoading ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                    Loading posts...
                  </div>
                ) : userPosts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
                    No posts yet. Create your first post!
                  </div>
                ) : (
                  userPosts.map((post) => (
                    <Post 
                      key={post.id} 
                      post={post}
                      onPostUpdate={(updatedPost) => {
                        // Update the post in the list when it's modified (e.g., after like)
                        setUserPosts(prev => 
                          prev.map(p => p.id === updatedPost.id ? updatedPost : p)
                        );
                      }}
                    />
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Suggested Connections */}
          
          {/* Profile Picture Dialog */}
          <Dialog open={pictureDialogOpen} onOpenChange={setPictureDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Profile Picture</DialogTitle>
              </DialogHeader>
              <form onSubmit={handlePictureSubmit} className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={picturePreview || profileData?.profilePicture || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                      {getInitials(displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Label htmlFor="picture">Choose a new picture</Label>
                    <Input
                      id="picture"
                      type="file"
                      accept="image/*"
                      onChange={handlePictureChange}
                      className="mt-1"
                    />
                  </div>
                </div>
                {pictureFile && (
                  <Button type="submit" disabled={pictureUploading} className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    {pictureUploading ? 'Uploading...' : 'Upload Picture'}
                  </Button>
                )}
              </form>
            </DialogContent>
          </Dialog>

          {/* Create Post Dialog */}
          <Dialog open={createPostDialogOpen} onOpenChange={handleCreatePostDialogClose}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Post</DialogTitle>
              </DialogHeader>
              <form onSubmit={async (e) => {
                e.preventDefault();
                setPostCreating(true);
                try {
                  let mediaUrl: string | null = null;
                  let mediaType: 'image' | 'video' | null = null;

                  // If there's media, upload it to S3 first
                  if (postImage || postVideo) {
                    const file = postImage || postVideo;
                    if (file) {
                      // Determine file type
                      const isImage = file.type.startsWith('image/');
                      const fileType = isImage ? 'image' : 'video';
                      
                      // Get file extension
                      const fileName = file.name;
                      const fileExtension = fileName.split('.').pop() || '';
                      
                      // Get presigned URL
                      const presignedResponse = await api.post('/posts/presigned-url', {
                        fileType,
                        fileExtension,
                      });
                      
                      const { presignedUrl, fileUrl } = presignedResponse.data.data;
                      
                      // Upload file to S3 using presigned URL
                      // Don't include headers - the presigned URL already includes all necessary headers
                      const uploadResponse = await fetch(presignedUrl, {
                        method: 'PUT',
                        body: file,
                      });
                      
                      // Check if upload was successful
                      if (!uploadResponse.ok) {
                        const errorText = await uploadResponse.text();
                        console.error('S3 upload error:', errorText);
                        throw new Error(`Failed to upload file to S3: ${uploadResponse.status} ${uploadResponse.statusText}`);
                      }
                      
                      mediaUrl = fileUrl;
                      mediaType = fileType;
                    }
                  }

                  // Create the post
                  const postData: {
                    content?: string;
                    media?: {
                      url: string;
                      type: 'image' | 'video';
                    };
                    postVisibility: string;
                  } = {
                    postVisibility: postVisibility,
                  };

                  if (postContent.trim()) {
                    postData.content = postContent.trim();
                  }

                  if (mediaUrl && mediaType) {
                    postData.media = {
                      url: mediaUrl,
                      type: mediaType,
                    };
                  }

                  await api.post('/posts', postData);
                  
                  // Refresh posts after creating a new one
                  const posts = await getUserPosts();
                  setUserPosts(posts);
                  
                  setCreatePostDialogOpen(false);
                  // Reset form
                  setPostContent('');
                  setPostImage(null);
                  setPostVideo(null);
                  setPostImagePreview(null);
                  setPostVideoPreview(null);
                  setVideoValidationError(null);
                  setPostVisibility('public');
                } catch (error: any) {
                  console.error('Error creating post:', error);
                  // TODO: Show error message to user
                } finally {
                  setPostCreating(false);
                }
              }} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="post-content">What do you want to talk about?</Label>
                  <Textarea
                    id="post-content"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="What do you want to talk about?"
                    rows={6}
                    className="resize-none max-h-64 overflow-y-auto"
                  />
                </div>

                {/* Image Preview */}
                {postImagePreview && (
                  <div className="relative">
                    <img
                      src={postImagePreview}
                      alt="Post preview"
                      className="w-full rounded-lg max-h-64 object-cover"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setPostImage(null);
                        setPostImagePreview(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Video Preview */}
                {postVideoPreview && (
                  <div className="relative">
                    <video
                      src={postVideoPreview}
                      controls
                      className="w-full rounded-lg max-h-64"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setPostVideo(null);
                        setPostVideoPreview(null);
                        setVideoValidationError(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Video Validation Error */}
                {videoValidationError && (
                  <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-3">
                    {videoValidationError}
                  </div>
                )}

                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Input
                      id="post-media"
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const isImage = file.type.startsWith('image/');
                          const isVideo = file.type.startsWith('video/');
                          
                          if (isImage) {
                            setPostVideo(null);
                            setPostVideoPreview(null);
                            setPostImage(file);
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setPostImagePreview(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          } else if (isVideo) {
                            setPostImage(null);
                            setPostImagePreview(null);
                            setPostVideoPreview(null);
                            setVideoValidationError(null);
                            
                            // Validate video file
                            const fileSize = file.size; // in bytes
                            const maxVideoSize = subscriptionLimits.maxVideoSize; // in MB
                            const fileSizeMB = fileSize / (1024 * 1024); // Convert bytes to MB
                            
                            // Create video element to get duration
                            const video = document.createElement('video');
                            video.preload = 'metadata';
                            video.onloadedmetadata = () => {
                              window.URL.revokeObjectURL(video.src);
                              const duration = video.duration; // in seconds
                              const maxVideoLength = subscriptionLimits.maxVideoLength;
                              
                              let error: string | null = null;
                              
                              if (maxVideoSize && fileSizeMB > maxVideoSize) {
                                error = `Video file size (${fileSizeMB.toFixed(2)} MB) exceeds the maximum allowed size (${maxVideoSize} MB)`;
                              } else if (maxVideoLength && duration > maxVideoLength) {
                                const maxLengthMin = Math.floor(maxVideoLength / 60);
                                const maxLengthSec = Math.floor(maxVideoLength % 60);
                                const durationMin = Math.floor(duration / 60);
                                const durationSec = Math.floor(duration % 60);
                                error = `Video duration (${durationMin}:${durationSec.toString().padStart(2, '0')}) exceeds the maximum allowed duration (${maxLengthMin}:${maxLengthSec.toString().padStart(2, '0')})`;
                              }
                              
                              setVideoValidationError(error);
                              
                              if (!error) {
                                setPostVideo(file);
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setPostVideoPreview(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              } else {
                                setPostVideo(null);
                                // Clear the file input
                                e.target.value = '';
                              }
                            };
                            video.onerror = () => {
                              setVideoValidationError('Failed to load video. Please try another file.');
                              setPostVideo(null);
                              e.target.value = '';
                            };
                            video.src = URL.createObjectURL(file);
                          }
                        }
                      }}
                    />
                    <Label htmlFor="post-media" className="cursor-pointer">
                      <Button type="button" variant="outline" size="sm" asChild>
                        <span>
                          <ImageIcon className="h-4 w-4 mr-2" />
                          Upload Media
                        </span>
                      </Button>
                    </Label>
                  </div>

                  <div className="flex-1"></div>

                  <div className="flex items-center gap-2">
                    <Label htmlFor="post-visibility">Visibility:</Label>
                    <Select value={postVisibility} onValueChange={setPostVisibility}>
                      <SelectTrigger id="post-visibility" className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="connections">Connections Only</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setCreatePostDialogOpen(false);
                      setPostContent('');
                      setPostImage(null);
                      setPostVideo(null);
                      setPostImagePreview(null);
                      setPostVideoPreview(null);
                      setVideoValidationError(null);
                      setPostVisibility('public');
                    }}
                    disabled={postCreating}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={postCreating || (!postContent.trim() && !postImage && !postVideo) || !!videoValidationError}
                  >
                    {postCreating ? 'Posting...' : 'Post'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Profile Data Dialog */}
          <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Profile Information</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    value={profileData?.username || ''}
                    disabled
                    className="bg-gray-100 dark:bg-gray-800"
                  />
                  <p className="text-xs text-gray-500">Username cannot be changed</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select value={selectedCategoryId || undefined} onValueChange={(value) => setSelectedCategoryId(value)}>
                    <SelectTrigger id="category" className="w-full">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent position="popper" style={{ maxHeight: '192px' }}>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button type="submit" disabled={profileUpdating} className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  {profileUpdating ? 'Updating...' : 'Update Profile'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <Card className="py-0">
                <CardHeader className="px-4 sm:px-6 py-4">
                  <CardTitle className="text-base sm:text-lg">People you may know</CardTitle>
                </CardHeader>
                <CardContent className="px-4 sm:px-6 pb-4 space-y-4">
                {loadingConnections ? (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    Loading connections...
                  </div>
                ) : suggestedConnections.length > 0 ? (
                  suggestedConnections.map((connection) => (
                    <div
                      key={connection.id}
                      className="p-4 border rounded-lg hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <Avatar className="h-12 w-12">
                          <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                            {getInitials(connection.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm truncate">{connection.name}</h3>
                          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            {connection.title}
                          </p>
                          {connection.company && (
                            <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
                              {connection.company}
                            </p>
                          )}
                          {connection.mutualConnections && connection.mutualConnections > 0 && (
                            <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                              {connection.mutualConnections} mutual connection{connection.mutualConnections !== 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {connection.requestSent ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => handleCancelConnectionRequest(connection.id)}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Request Sent
                        </Button>
                      ) : (
                        <Button
                          variant="default"
                          size="sm"
                          className="w-full"
                          onClick={() => handleSendConnectionRequest(connection.id)}
                        >
                          <UserPlus className="h-4 w-4 mr-2" />
                          Connect
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm">
                    No suggestions available
                  </div>
                )}
                
                <Button variant="ghost" className="w-full text-xs sm:text-sm" size="sm">
                  See all suggestions
                </Button>
                </CardContent>
              </Card>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
