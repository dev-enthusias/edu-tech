"use client";

import { Button } from "@/components/ui/button";
import { Share2, Twitter, Facebook, Linkedin, Copy } from "lucide-react";
import { useState } from "react";

interface ShareButtonsProps {
  title: string;
}

export function ShareButtons({ title }: ShareButtonsProps) {
  const [isSharing, setIsSharing] = useState(false);

  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?text=${encodeURIComponent(title)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?text=${encodeURIComponent(title)}`,
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      setIsSharing(true);
      try {
        await navigator.share({
          title,
          url: currentUrl,
        });
      } catch (error) {
        // User cancelled sharing
      } finally {
        setIsSharing(false);
      }
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground mr-2">Share:</span>

      {typeof navigator.share === "function" ? (
        <Button
          variant="outline"
          size="sm"
          onClick={handleNativeShare}
          disabled={isSharing}
        >
          <Share2 className="h-4 w-4 mr-1" />
          Share
        </Button>
      ) : (
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(shareLinks.twitter, "_blank")}
          >
            <Twitter className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(shareLinks.facebook, "_blank")}
          >
            <Facebook className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(shareLinks.linkedin, "_blank")}
          >
            <Linkedin className="h-4 w-4" />
          </Button>
        </>
      )}
    </div>
  );
}
