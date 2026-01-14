"use client";

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal, 
  ThumbsUp, 
  MessageCircle, 
  Share2, 
  Eye 
} from 'lucide-react';
import api from '@/lib/apis';

interface PostMedia {
  id: string;
  url: string;
  type: 'image' | 'video';
}

interface PostStats {
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
}

export interface Post {
  id: string;
  authorId: string;
  content: string | null;
  postVisibility: string;
  createdAt: string;
  updatedAt: string;
  media?: PostMedia | null;
  stats: PostStats;
  isLikedByMe?: boolean;
}

interface PostProps {
  post: Post;
  onLike?: (postId: string) => void; // Optional callback for parent to handle after like
  onComment?: (postId: string) => void; // Optional callback for parent to handle after comment
  onShare?: (postId: string) => void; // Optional callback for parent to handle after share
  onPostUpdate?: (updatedPost: Post) => void; // Optional callback to update post data after actions
}

export default function Post({ post, onLike, onComment, onShare, onPostUpdate }: PostProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [localPost, setLocalPost] = useState<Post>(post);

  // Update local post when prop changes
  useEffect(() => {
    setLocalPost(post);
  }, [post]);

  const MAX_LENGTH = 300;
  const shouldTruncate = localPost.content && localPost.content.length > MAX_LENGTH;
  const displayContent = isExpanded || !shouldTruncate 
    ? localPost.content 
    : localPost.content?.substring(0, MAX_LENGTH) + '...';

  const handleLike = async () => {
    if (isLiking) return;
    
    setIsLiking(true);
    try {
      const response = await api.post(`/posts/${localPost.id}/like`);
      
      // Use the likesCount from the API response
      const likesCount = response.data.data.likesCount;
      
      // Toggle isLikedByMe since the API toggles like/unlike
      const updatedPost: Post = {
        ...localPost,
        isLikedByMe: !localPost.isLikedByMe,
        stats: {
          ...localPost.stats,
          likesCount: likesCount,
        },
      };
      setLocalPost(updatedPost);
      onPostUpdate?.(updatedPost);
      onLike?.(localPost.id);
    } catch (error) {
      console.error('Error liking post:', error);
      // TODO: Show error message to user
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = () => {
    // TODO: Open comment dialog or navigate to comment section
    onComment?.(localPost.id);
  };

  const handleShare = () => {
    // TODO: Implement share functionality (copy link, open share dialog, etc.)
    onShare?.(localPost.id);
  };

  return (
    <Card className="py-0">
      <CardContent className="px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <span>{formatDistanceToNow(new Date(localPost.createdAt), { addSuffix: true })}</span>
          </div>
          <MoreHorizontal className="h-4 w-4 text-gray-400" />
        </div>
        
        {localPost.content && (
          <div className="mb-3">
            <p className="text-sm whitespace-pre-wrap break-words">{displayContent}</p>
            {shouldTruncate && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline mt-1"
              >
                {isExpanded ? 'See less' : 'See more'}
              </button>
            )}
          </div>
        )}
        
        {localPost.media && (
          <div className="mb-3">
            {localPost.media.type === 'image' ? (
              <img
                src={localPost.media.url}
                alt="Post media"
                className="w-full rounded-lg"
              />
            ) : (
              <video
                src={localPost.media.url}
                controls
                className="w-full rounded-lg"
              />
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-b py-2 mb-3">
          <div className="flex items-center gap-1">
            <ThumbsUp className={`h-3.5 w-3.5 ${localPost.isLikedByMe ? 'fill-blue-600 dark:fill-blue-400' : ''}`} />
            <span>{localPost.stats.likesCount} Likes</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{localPost.stats.commentsCount} Comments</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            <span>{localPost.stats.viewsCount} Views</span>
          </div>
        </div>
        
        <div className="flex justify-around">
          <Button 
            variant="ghost" 
            className={`gap-2 ${localPost.isLikedByMe ? 'text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400'}`}
            size="sm"
            onClick={handleLike}
            disabled={isLiking}
          >
            <ThumbsUp className={`h-4 w-4 ${localPost.isLikedByMe ? 'fill-blue-600 dark:fill-blue-400' : ''}`} />
            {isLiking ? 'Liking...' : 'Like'}
          </Button>
          <Button 
            variant="ghost" 
            className="gap-2 text-gray-600 dark:text-gray-400" 
            size="sm"
            onClick={handleComment}
          >
            <MessageCircle className="h-4 w-4" />
            Comment
          </Button>
          <Button 
            variant="ghost" 
            className="gap-2 text-gray-600 dark:text-gray-400" 
            size="sm"
            onClick={handleShare}
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
