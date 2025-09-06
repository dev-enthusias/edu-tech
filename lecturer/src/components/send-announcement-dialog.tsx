"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUserStore } from "@/lib/userStore";
import { useEffect, useState } from "react";
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

// Types
interface ICourse {
  _id: string;
  name: string;
}

interface FormData {
  title: string;
  description: string;
  courseId: string;
}

interface FormErrors {
  title: string;
  description: string;
  courseId: string;
  general: string;
}

export default function SendAnnouncementDialog() {
  const { user, loadUserFromCookie } = useUserStore();
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCourses, setIsLoadingCourses] = useState(false);
  const [coursesError, setCoursesError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    courseId: "",
  });

  const [errors, setErrors] = useState<FormErrors>({
    title: "",
    description: "",
    courseId: "",
    general: "",
  });

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        title: "",
        description: "",
        courseId: "",
      });
      setErrors({
        title: "",
        description: "",
        courseId: "",
        general: "",
      });
    }
  }, [isOpen]);

  // Fetch courses when dialog opens
  useEffect(() => {
    if (isOpen && courses.length === 0) {
      fetchCourses();
    }
  }, [isOpen, courses.length]);

  const fetchCourses = async () => {
    setIsLoadingCourses(true);
    setCoursesError(null);

    try {
      const response = await fetch("/api/course?me=true");

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setCourses(result.courses || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
      const errorMessage = "Failed to load courses";
      setCoursesError(errorMessage);

      toast.error("Failed to load courses", {
        description:
          "Please try again or contact support if the problem persists.",
      });
    } finally {
      setIsLoadingCourses(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      title: "",
      description: "",
      courseId: "",
      general: "",
    };
    let isValid = true;

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
      isValid = false;
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
      isValid = false;
    } else if (formData.title.trim().length > 100) {
      newErrors.title = "Title must be less than 100 characters";
      isValid = false;
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
      isValid = false;
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
      isValid = false;
    } else if (formData.description.trim().length > 1000) {
      newErrors.description = "Description must be less than 1000 characters";
      isValid = false;
    }

    // Course validation
    if (!formData.courseId) {
      newErrors.courseId = "Course is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSelectChange = (value: string) => {
    handleInputChange("courseId", value);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors((prev) => ({ ...prev, general: "" }));

    try {
      const response = await fetch("/api/notification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          courseId: formData.courseId,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `HTTP error! status: ${response.status}`,
        );
      }

      const result = await response.json();

      // Success - show toast and close dialog
      toast.success("Announcement sent successfully!", {
        description:
          "Your announcement has been sent to all students in the selected course.",
      });

      setIsOpen(false);
    } catch (error) {
      console.error("Error sending announcement:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to send announcement. Please try again.";

      toast.error("Failed to send announcement", {
        description: errorMessage,
      });

      setErrors((prev) => ({
        ...prev,
        general: errorMessage,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const getSelectedCourseName = () => {
    const selectedCourse = courses.find(
      (course) => course._id === formData.courseId,
    );
    return selectedCourse?.name || "";
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>Send Announcement</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Send Announcement</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Title Field */}
          <div className="space-y-2">
            <label
              htmlFor="title"
              className="text-sm font-medium text-gray-700"
            >
              Title *
            </label>
            <Input
              id="title"
              placeholder="Enter announcement title"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className={
                errors.title ? "border-red-500 focus-visible:ring-red-500" : ""
              }
              maxLength={100}
            />
            {errors.title && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.title}
              </p>
            )}
            <p className="text-xs text-gray-500">
              {formData.title.length}/100 characters
            </p>
          </div>

          {/* Description Field */}
          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-sm font-medium text-gray-700"
            >
              Description *
            </label>
            <Textarea
              id="description"
              placeholder="Enter announcement description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className={
                errors.description
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }
              rows={4}
              maxLength={1000}
            />
            {errors.description && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.description}
              </p>
            )}
            <p className="text-xs text-gray-500">
              {formData.description.length}/1000 characters
            </p>
          </div>

          {/* Course Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Course *
            </label>

            {isLoadingCourses ? (
              <div className="flex items-center justify-center py-4 border rounded-md">
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                <span className="text-sm text-gray-500">
                  Loading courses...
                </span>
              </div>
            ) : coursesError ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <p className="text-sm text-red-600">{coursesError}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchCourses}
                  className="w-full bg-transparent"
                >
                  Retry Loading Courses
                </Button>
              </div>
            ) : courses.length === 0 ? (
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-700">
                  No courses found. You need to have at least one course to send
                  announcements.
                </p>
              </div>
            ) : (
              <Select
                onValueChange={handleSelectChange}
                value={formData.courseId}
              >
                <SelectTrigger
                  className={
                    errors.courseId ? "border-red-500 focus:ring-red-500" : ""
                  }
                >
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course._id} value={course._id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {errors.courseId && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                {errors.courseId}
              </p>
            )}
          </div>

          {/* General Error */}
          {errors.general && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {errors.general}
              </p>
            </div>
          )}

          {/* Selected Course Preview */}
          {formData.courseId && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
              <p className="text-sm text-blue-700">
                <strong>Selected Course:</strong> {getSelectedCourseName()}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-2 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading || courses.length === 0}
              className="gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Announcement"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
