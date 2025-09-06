"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md hover:border-primary">
        <CardContent className="flex flex-col items-center text-center p-8 space-y-6">
          <div className="relative">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-4xl font-bold text-primary">404</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <Search className="w-4 h-4 text-muted-foreground" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-balance">
              Page not found
            </h1>
            <p className="text-muted-foreground text-pretty">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button asChild className="flex-1 gap-2">
              <a href="/">
                <Home className="w-4 h-4" />
                Go Home
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 gap-2 bg-transparent cursor-pointer"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.location.href = document.referrer || "/";
                }
              }}
            >
              <span className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
