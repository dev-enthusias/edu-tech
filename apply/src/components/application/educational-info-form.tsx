"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { subjects, grades } from "@/lib/education-data";
import { validateEducationalInfoForm } from "@/functions/Application";
import type {
  ApplicationFormProps,
  InputApplicationData,
} from "@/types/Application";
import { toast } from "sonner";
import { DocumentUploadComponent } from "@/components/application/document-upload";
import { Plus, Trash2 } from "lucide-react";
import { Department } from "@/types/Department";
import { getOneDepartment } from "@/functions/Department";

export function EducationalInfoForm({
  applicationData,
  updateData,
  onNext,
  onPrevious,
}: ApplicationFormProps) {
  // const [jambError, setJambError] = useState("");
  const [department, setDepartment] = useState<Department>();

  useEffect(() => {
    if (!applicationData.program) return;
    getOneDepartment(applicationData.program).then((department) =>
      setDepartment(department),
    );
  }, [applicationData.program]);

  const handleNext = () => {
    if (!department) return;
    if (
      !applicationData.documents.find(
        (app) => app.description.toLowerCase() === "first degree",
      )
    )
      return toast.error(
        "First Degree Certificate not found. Label exactly: First Degree",
      );
    if (
      !applicationData.documents.find(
        (app) => app.description.toLowerCase() === "employment",
      )
    )
      return toast.error(
        "Proof of Work experience Certificate not found. Label exactly: Employment",
      );
    if (
      !applicationData.documents.find(
        (app) => app.description.toLowerCase() === "o-level",
      )
    )
      return toast.error("O'Level results not found. Label exactly: O-Level");

    try {
      if (validateEducationalInfoForm(applicationData))
        //   if (department.jambCutOff > Number(applicationData.jambScore)) {
        //     setJambError(
        //       `Your JAMB score doesnt meet the departmental cut off of ${department?.jambCutOff}`,
        //     );
        //   } else {
        onNext();
      //   }
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  // const validateJambScore = (score: string) => {
  //   const numScore = Number.parseInt(score);
  //   if (score && (isNaN(numScore) || numScore < 0 || numScore > 400)) {
  //     setJambError("JAMB score must be between 0 and 400");
  //     return false;
  //   }
  //   setJambError("");
  //   return true;
  // };

  // const handleJambScoreChange = (value: string) => {
  //   if (validateJambScore(value)) updateData({ jambScore: value });
  // };

  const updateSecondaryResult = (
    resultIndex: number,
    field: keyof InputApplicationData["secondaryResults"][number],
    value: any,
  ) => {
    const updatedResults = [...applicationData.secondaryResults];
    updatedResults[resultIndex] = {
      ...updatedResults[resultIndex],
      [field]: value,
    };
    updateData({ secondaryResults: updatedResults });
  };

  // const updateSubject = (
  //   resultIndex: number,
  //   subjectIndex: number,
  //   field: "subject" | "grade",
  //   value: string,
  // ) => {
  //   const updatedResults = [...applicationData.secondaryResults];
  //   const updatedSubjects = [...updatedResults[resultIndex].subjects];
  //   updatedSubjects[subjectIndex] = {
  //     ...updatedSubjects[subjectIndex],
  //     [field]: value,
  //   };
  //   updatedResults[resultIndex].subjects = updatedSubjects;
  //   updateData({ secondaryResults: updatedResults });
  // };

  const updateSubject = (
    resultIndex: number,
    subjectIndex: number,
    field: "subject" | "grade",
    value: string,
  ) => {
    // Quick duplicate check for subject field
    if (
      field === "subject" &&
      value.trim() &&
      applicationData.secondaryResults[resultIndex].subjects.some(
        (s, i) =>
          i !== subjectIndex && s.subject.toLowerCase() === value.toLowerCase(),
      )
    ) {
      return toast.error(`${value} has already been added`);
    }

    const updatedResults = [...applicationData.secondaryResults];
    const updatedSubjects = [...updatedResults[resultIndex].subjects];
    updatedSubjects[subjectIndex] = {
      ...updatedSubjects[subjectIndex],
      [field]: value,
    };
    updatedResults[resultIndex].subjects = updatedSubjects;
    updateData({ secondaryResults: updatedResults });
  };

  const addSecondaryResult = () => {
    if (applicationData.secondaryResults.length < 2) {
      const newResult: InputApplicationData["secondaryResults"][number] = {
        examType: "",
        examNumber: "",
        examYear: "",
        subjects: Array(9).fill({ subject: "", grade: "" }),
      };
      updateData({
        secondaryResults: [...applicationData.secondaryResults, newResult],
      });
    }
  };

  const removeSecondaryResult = (index: number) => {
    if (applicationData.secondaryResults.length > 1) {
      const updatedResults = applicationData.secondaryResults.filter(
        (_, i) => i !== index,
      );
      updateData({ secondaryResults: updatedResults });
    }
  };

  const updateDocuments = (documents: InputApplicationData["documents"]) => {
    updateData({ documents });
  };

  return (
    <div className="space-y-6">
      <div className="text-xl font-semibold">Educational Information</div>

      {/* JAMB Score Section */}
      {/* <Card>
        <CardHeader>
          <CardTitle className="text-lg">JAMB Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div>
            <Label htmlFor="jambScore">JAMB Score</Label>
            <Input
              id="jambScore"
              type="number"
              min="0"
              max="400"
              placeholder="Enter your JAMB score (0-400)"
              value={applicationData.jambScore}
              onChange={(e) => handleJambScoreChange(e.target.value)}
              className={jambError ? "border-red-500" : ""}
            />
            {jambError && (
              <p className="text-sm text-red-500 mt-1">{jambError}</p>
            )}
          </div>
        </CardContent>
      </Card> */}

      {/* Document Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Certificates/Documents Uploads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentUploadComponent
            documents={applicationData.documents}
            onDocumentsChange={updateDocuments}
          />
        </CardContent>
      </Card>

      {/* Secondary School Results Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Secondary School Results</CardTitle>
          {applicationData.secondaryResults.length < 2 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSecondaryResult}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Result Set
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {applicationData.secondaryResults.map((result, resultIndex) => (
            <div key={resultIndex} className="space-y-4 p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Result Set {resultIndex + 1}</h4>
                {applicationData.secondaryResults.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeSecondaryResult(resultIndex)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor={`examType-${resultIndex}`}>
                    Examination Type
                  </Label>
                  <Select
                    value={result.examType}
                    onValueChange={(value) =>
                      updateSecondaryResult(resultIndex, "examType", value)
                    }
                  >
                    <SelectTrigger
                      id={`examType-${resultIndex}`}
                      className="w-full"
                    >
                      <SelectValue placeholder="Select examination type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WAEC">WAEC</SelectItem>
                      <SelectItem value="NECO">NECO</SelectItem>
                      <SelectItem value="GCE">GCE</SelectItem>
                      <SelectItem value="NABTEB">NABTEB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor={`examNumber-${resultIndex}`}>
                    Examination Number
                  </Label>
                  <Input
                    id={`examNumber-${resultIndex}`}
                    placeholder="1234567890"
                    value={result.examNumber}
                    onChange={(e) =>
                      updateSecondaryResult(
                        resultIndex,
                        "examNumber",
                        e.target.value,
                      )
                    }
                  />
                </div>

                <div>
                  <Label htmlFor={`examYear-${resultIndex}`}>
                    Examination Year
                  </Label>
                  <Select
                    value={result.examYear}
                    onValueChange={(value) =>
                      updateSecondaryResult(resultIndex, "examYear", value)
                    }
                  >
                    <SelectTrigger
                      id={`examYear-${resultIndex}`}
                      className="w-full"
                    >
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from(
                        { length: 10 },
                        (_, i) => new Date().getFullYear() - i,
                      ).map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Subjects and Grades</Label>
                <div className="space-y-3 mt-2">
                  {result.subjects.map((subjectData, subjectIndex) => (
                    <div key={subjectIndex} className="grid grid-cols-2 gap-2">
                      <Select
                        value={subjectData.subject}
                        onValueChange={(value) =>
                          updateSubject(
                            resultIndex,
                            subjectIndex,
                            "subject",
                            value,
                          )
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={`Subject ${subjectIndex + 1}`}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.map((subject) => (
                            <SelectItem key={subject} value={subject}>
                              {subject}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={subjectData.grade}
                        onValueChange={(value) =>
                          updateSubject(
                            resultIndex,
                            subjectIndex,
                            "grade",
                            value,
                          )
                        }
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Grade" />
                        </SelectTrigger>
                        <SelectContent>
                          {grades.map((grade) => (
                            <SelectItem key={grade} value={grade}>
                              {grade}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={handleNext}>Next</Button>
      </div>
    </div>
  );
}
