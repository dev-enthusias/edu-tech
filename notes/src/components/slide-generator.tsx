"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import type { Slide } from "@/lib/types";
import { toast } from "sonner";

interface GeneratorProps {
  topic: string;
  description: string;
  numberOfSlides: number;
  onGenerateAction: (slides: Slide[]) => void;
}

export default function GenerateSlidesWithGemini({
  topic,
  description,
  numberOfSlides,
  onGenerateAction,
}: GeneratorProps) {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          description,
          numberOfSlides,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      onGenerateAction(data.slides);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Card className="p-4">
      <p className="text-sm">
        Click below to generate a full lecture slide deck :
        <strong> "{topic}"</strong>
      </p>

      <Button onClick={handleGenerate} disabled={loading} className="w-full">
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          "Generate Lecture Slides"
        )}
      </Button>
    </Card>
  );
}
