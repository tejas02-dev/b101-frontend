"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/lib/apis';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Briefcase, 
  Eye, 
  BarChart3, 
  Bookmark, 
  Users, 
  Calendar,
  Video,
  Image as ImageIcon,
  FileText,
  MoreHorizontal,
  ThumbsUp,
  MessageCircle,
  Share2,
  Plus,
  Sparkles,
  ChevronDown,
  Filter,
  Search,
  Settings,
  Bell,
  Home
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
  category: string | null;
}

interface FeedPost {
  id: string;
  author: {
    name: string;
    title: string;
    avatar?: string;
  };
  content: string;
  timeAgo: string;
  likes?: number;
  comments?: number;
  image?: string;
  category?: string;
}

// Function to fetch profile data
async function getProfileData(): Promise<ProfileData | null> {
  try {
    const response = await api.get('/profile/me');
    return response.data.data || null;
  } catch (error: any) {
    console.error('Error fetching profile data:', error);
    // Return null on error - component will use fallback dummy data
    return null;
  }
}

interface Category {
  id: string;
  name: string;
  [key: string]: any; // Allow for additional fields
}

// Function to fetch categories
async function getCategories(): Promise<Category[]> {
  try {
    const response = await api.get('/categories/');
    // Handle different response structures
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

export default function FeedPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, loading, isPro } = useAuth();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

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
        }
        setProfileLoading(false);
      }
    };

    fetchProfile();
  }, [isAuthenticated, user]);

  useEffect(() => {
    const fetchCategories = async () => {
      if (isAuthenticated) {
        setCategoriesLoading(true);
        const data = await getCategories();
        setCategories(data);
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, [isAuthenticated]);

  if (loading || profileLoading || categoriesLoading) {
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

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  // Dummy feed posts data
  const feedPosts: FeedPost[] = [
    {
      id: '1',
      author: {
        name: 'Akif Khan',
        title: 'Sr. Backend Lead | Node.js Expert | MERN Stack | Cloud-Native Developer',
      },
      content: 'Your app doesn\'t scale because of features. It scales because of structure. ...more',
      timeAgo: '2d',
      likes: 245,
      comments: 12,
      category: 'Tech',
    },
  ];

  const displayName = profileData?.username || user.username;

  // Sidebar content (used in both Sheet and desktop sidebar)
  const sidebarContent = (
    <div className="space-y-3">
      {/* Profile Overview Card - More Compact */}
      <Link href="/profile" onClick={() => setSheetOpen(false)} className="block">
        <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow hover:border-indigo-300 dark:hover:border-indigo-700 py-0">
          <CardContent className="p-0">
            {/* Profile Banner */}
            <div className="relative">
              <div className="h-16 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500"></div>
              <div className="absolute -bottom-8 left-3">
                <Avatar className="h-16 w-16 border-[3px] border-white dark:border-gray-900 shadow-md">
                  <AvatarImage src={profileData?.profilePicture || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-base font-semibold">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
            
            <div className="pt-10 px-3 pb-3">
              <h2 className="font-bold text-base">{displayName}</h2>
              
              {profileData?.bio && (
                <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                  {profileData.bio}
                </div>
              )}
            </div>

            <div className="border-t px-3 py-2">
              <Button variant="ghost" className="w-full justify-start text-xs h-7" size="sm">
                <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
                Analytics
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>

      {/* Go Pro Card - Only show for free plan users */}
      {!isPro && (
        <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white border-0 py-0">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-semibold text-xs">Go Pro</h3>
            </div>
            <p className="text-xs text-indigo-100 mb-2 line-clamp-2">
              Unlock advanced features
            </p>
            <Button variant="secondary" className="w-full bg-white text-indigo-600 hover:bg-gray-100 h-7 text-xs" size="sm">
              Upgrade
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50/20 to-purple-50/20 dark:from-gray-900 dark:via-indigo-950/20 dark:to-purple-950/20 flex flex-col">
      {/* Top Navbar - Mobile */}
      <header className="sticky top-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50 lg:hidden">
        <div className="flex h-14 items-center gap-3 px-4">
          {/* Avatar - Opens Sheet */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={profileData?.profilePicture || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-semibold">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <div className="p-4">
                {sidebarContent}
              </div>
            </SheetContent>
          </Sheet>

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

      {/* Desktop Navbar - Keep existing for desktop */}
      <header className="hidden lg:block sticky top-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <Link href="/feed">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
              </Link>
              <Link href="/feed">
                <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  B101
                </h1>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-4 lg:py-6 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Sidebar - Desktop Only */}
            <aside className="hidden lg:block lg:col-span-3">
              <div className="lg:sticky lg:top-20 space-y-3">
                {sidebarContent}
              </div>
            </aside>

            {/* Main Feed Content */}
            <main className="lg:col-span-9 space-y-4 pb-20 lg:pb-4">
              {/* Category Filter */}
              <div className="flex items-center justify-between">
                <Popover open={categoriesOpen} onOpenChange={setCategoriesOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <Filter className="h-4 w-4" />
                      Categories
                      {selectedCategories.length > 0 && (
                        <span className="ml-1 px-1.5 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-xs">
                          {selectedCategories.length}
                        </span>
                      )}
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64" align="start">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm mb-3">Select Categories</h4>
                      {categories.map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={category.id}
                            checked={selectedCategories.includes(category.name)}
                            onCheckedChange={() => toggleCategory(category.name)}
                          />
                          <label
                            htmlFor={category.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                          >
                            {category.name}
                          </label>
                        </div>
                      ))}
                      {selectedCategories.length > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full mt-3"
                          onClick={() => setSelectedCategories([])}
                        >
                          Clear all
                        </Button>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>

                <div className="text-sm text-gray-500 dark:text-gray-500">
                  {selectedCategories.length === 0 
                    ? 'Showing all posts' 
                    : `Showing ${selectedCategories.length} categor${selectedCategories.length === 1 ? 'y' : 'ies'}`
                  }
                </div>
              </div>

              {/* Create Post */}
              <Card className="border-2 border-indigo-100 dark:border-indigo-900/50 shadow-sm py-0">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={profileData?.profilePicture || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {getInitials(displayName)}
                      </AvatarFallback>
                    </Avatar>
                    <button className="flex-1 text-left px-4 py-3 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-all text-gray-500 dark:text-gray-400 font-medium">
                      Share your thoughts...
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button variant="ghost" className="flex-col h-auto py-3 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl" size="sm">
                      <Video className="h-5 w-5 text-red-600 dark:text-red-400 mb-1" />
                      <span className="text-xs font-medium">Video</span>
                    </Button>
                    <Button variant="ghost" className="flex-col h-auto py-3 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-xl" size="sm">
                      <ImageIcon className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mb-1" />
                      <span className="text-xs font-medium">Photo</span>
                    </Button>
                    <Button variant="ghost" className="flex-col h-auto py-3 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-xl" size="sm">
                      <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400 mb-1" />
                      <span className="text-xs font-medium">Article</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Feed Posts */}
              {feedPosts.map((post) => (
                <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow border-2 border-transparent hover:border-indigo-200 dark:hover:border-indigo-800 py-0">
                  <CardContent className="p-0">
                    <div className="p-4 pb-3">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3 flex-1">
                          <Avatar className="h-12 w-12 ring-2 ring-indigo-100 dark:ring-indigo-900">
                            <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-600 text-white">
                              {getInitials(post.author.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-sm">{post.author.name}</h3>
                              <span className="text-xs text-gray-500 dark:text-gray-500">•</span>
                              <span className="text-xs text-gray-500 dark:text-gray-500">{post.timeAgo}</span>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 line-clamp-1">
                              {post.author.title}
                            </p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </div>

                      <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed mb-4">
                        {post.content}
                      </p>

                      {post.image && (
                        <div className="mb-4 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                          <img src={post.image} alt="Post content" className="w-full" />
                        </div>
                      )}
                    </div>

                    <div className="px-4 pb-4">
                      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                        <Button variant="ghost" size="sm" className="flex-1 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-gray-700 dark:text-gray-300 rounded-xl font-medium">
                          <ThumbsUp className="h-4 w-4 mr-2" />
                          <span className="text-xs">{post.likes || 'Like'}</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-gray-700 dark:text-gray-300 rounded-xl font-medium">
                          <MessageCircle className="h-4 w-4 mr-2" />
                          <span className="text-xs">{post.comments || 'Comment'}</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="flex-1 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-gray-700 dark:text-gray-300 rounded-xl font-medium">
                          <Share2 className="h-4 w-4 mr-2" />
                          <span className="text-xs">Share</span>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Empty State */}
              {feedPosts.length === 0 && (
                <Card className="py-0">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-400 dark:text-gray-600" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">
                      Your feed is empty. Start connecting!
                    </p>
                  </CardContent>
                </Card>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar - Mobile Only */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 backdrop-blur-lg bg-white/80 dark:bg-gray-900/80 border-t border-gray-200/50 dark:border-gray-800/50">
        <div className="flex items-center justify-around h-16 px-2">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl">
            <Home className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl">
            <Users className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30">
            <Plus className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-xl">
            <Bell className="h-5 w-5" />
          </Button>
        </div>
      </nav>
    </div>
  );
}
