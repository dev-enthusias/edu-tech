"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, RefreshCw, Wifi } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md hover:border-primary">
        <CardContent className="flex flex-col items-center text-center p-8 space-y-6">
          <div className="relative">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 bg-muted rounded-full flex items-center justify-center">
              <Wifi className="w-3 h-3 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-balance">
              Something went wrong
            </h1>
            <p className="text-muted-foreground text-pretty">
              This might be a network issue. Please check your connection and
              try again.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button
              onClick={handleRefresh}
              className="flex-1 gap-2 cursor-pointer"
              variant="default"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Page
            </Button>
            <Button
              onClick={reset}
              variant="outline"
              className="flex-1 bg-transparent cursor-pointer"
            >
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
