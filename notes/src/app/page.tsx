"use client";

import GenerateSlidesWithGemini from "@/components/slide-generator";
import SlidePreview from "@/components/slide-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { exportToPPTX } from "@/lib/export-pptx";
import type { Slide } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Rock_Salt } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { useState } from "react";

const rockSalt = Rock_Salt({
  weight: "400",
  subsets: ["latin"],
});

export default function HomePage() {
  const [topic, setTopic] = useState("");
  const [numberOfSlides, setNumberOfSlides] = useState(10);
  const [description, setDescription] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const validateInput = (): boolean => {
    if (!topic.trim()) {
      setInputError("Please enter a lecture topic");
      return false;
    }

    if (!description.trim()) {
      setInputError("Please enter a lecture description");
      return false;
    }

    if (numberOfSlides < 3 || numberOfSlides > 20) {
      setInputError("Number of slides must be at least 3 and at most 20");
      return false;
    }

    if (topic.trim().length < 3) {
      setInputError("Topic must be at least 3 characters");
      return false;
    }

    if (description.trim().length < 10) {
      setInputError("Description must be at least 10 characters");
      return false;
    }

    setInputError(null);
    return true;
  };

  const handleSlidesGenerated = (generatedSlides: Slide[]) => {
    setSlides(generatedSlides);
    setCurrentSlide(0);
  };

  const handleExport = async () => {
    if (slides.length === 0) return;
    await exportToPPTX(slides, topic);
  };

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  return (
    <>
      <main className="flex min-h-screen flex-col items-center p-4 md:p-24 bg-[url('/bg.png')] bg-cover bg-center">
        <Link
          href="/"
          className="flex justify-center my-3 bg-white p-5 rounded-2xl"
        >
          <Image
            src={process.env.NEXT_PUBLIC_SCHOOL_LOGO!}
            alt="School Logo"
            width={200}
            height={90}
          />
        </Link>

        <Card className="w-full max-w-3xl p-6 mb-8">
          <form className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-col flex-1 flex gap-y-3">
                  <div className="space-y-2">
                    <Label
                      htmlFor="topic"
                      className="text-small text-muted-foreground"
                    >
                      Topic
                    </Label>
                    <Input
                      id="topic"
                      placeholder="Enter lecture topic (e.g., History of Nigeria)"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="numberOfSlides"
                      className="text-small text-muted-foreground"
                    >
                      Number of Slides to prepare
                    </Label>
                    <Input
                      id="numberOfSlides"
                      type="number"
                      placeholder="Number of Slides"
                      value={numberOfSlides}
                      onChange={(e) =>
                        setNumberOfSlides(Number(e.target.value))
                      }
                      disabled={loading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="description"
                      className="text-small text-muted-foreground"
                    >
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Enter lecture description (e.g., Explain why Nigeria is regarded as the Giants of Africa)"
                      value={description}
                      className="min-h-[10rem]"
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setInputError(null);
                      }}
                      disabled={loading}
                    ></Textarea>
                  </div>
                </div>
              </div>
            </div>
          </form>

          {topic && topic.trim().length >= 3 && (
            <div className="mt-6 pt-6 border-t">
              <GenerateSlidesWithGemini
                topic={topic}
                description={description}
                numberOfSlides={numberOfSlides}
                onGenerateAction={handleSlidesGenerated}
              />
            </div>
          )}
        </Card>

        {slides.length > 0 && (
          <div className="w-full max-w-4xl">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm text-muted-foreground">
                Slide {currentSlide + 1} of {slides.length}
              </div>
              <Button
                onClick={handleExport}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export to PowerPoint
              </Button>
            </div>

            <div className="flex justify-center mb-4 gap-2 lg:hidden">
              <Button
                onClick={prevSlide}
                disabled={currentSlide === 0}
                variant="outline"
                size="icon"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Previous slide</span>
              </Button>
              <Button
                onClick={nextSlide}
                disabled={currentSlide === slides.length - 1}
                variant="outline"
                size="icon"
              >
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Next slide</span>
              </Button>
            </div>
            <div className="relative lg:aspect-[16/9] w-full bg-white rounded-lg shadow-lg min-h-[1000px] lg:min-h-auto border">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0"
                >
                  <SlidePreview slide={slides[currentSlide]} />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex justify-center mt-4 gap-2">
              <Button
                onClick={prevSlide}
                disabled={currentSlide === 0}
                variant="outline"
                size="icon"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="sr-only">Previous slide</span>
              </Button>
              <Button
                onClick={nextSlide}
                disabled={currentSlide === slides.length - 1}
                variant="outline"
                size="icon"
              >
                <ChevronRight className="h-4 w-4" />
                <span className="sr-only">Next slide</span>
              </Button>
            </div>
          </div>
        )}
      </main>
      <footer className="bg-gray-50 border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-center items-center">
            <div className="mb-4 md:mb-0">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()}{" "}
                {process.env.NEXT_PUBLIC_SCHOOL_NAME}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
