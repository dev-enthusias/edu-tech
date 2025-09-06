"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, FileText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { InputApplicationData } from "@/types/Application";
import IKUploadImage from "../imagekit/upload";
import Link from "next/link";
import PaymentButton from "./payment-button";

interface DocumentUploadComponentProps {
  documents: InputApplicationData["documents"];
  onDocumentsChange: (documents: InputApplicationData["documents"]) => void;
}

export function DocumentUploadComponent({
  documents,
  onDocumentsChange,
}: DocumentUploadComponentProps) {
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);

  const handleDescriptionChange = (index: number, description: string) => {
    const updatedDocuments = [...documents];
    updatedDocuments[index] = {
      ...updatedDocuments[index],
      description,
    };
    onDocumentsChange(updatedDocuments);
  };

  const addDocument = () => {
    const newDocument: InputApplicationData["documents"][number] = {
      url: "",
      fileType: "",
      description: "",
    };
    onDocumentsChange([...documents, newDocument]);
  };

  const removeDocument = (index: number) => {
    const updatedDocuments = documents.filter((_, i) => i !== index);
    onDocumentsChange(updatedDocuments);
  };

  const handleFileUpload = async (
    file: Partial<InputApplicationData["documents"][number]>,
    index: number
  ) => {
    setUploadingIndex(index);
    try {
      const updatedDocuments = [...documents];
      updatedDocuments[index] = {
        ...updatedDocuments[index],
        url: file.url!,
        fileType: file.fileType!,
      };
      onDocumentsChange(updatedDocuments);
      toast.success("Document uploaded successfully");
    } catch (error) {
      toast.error("Failed to upload document");
    } finally {
      setUploadingIndex(null);
    }
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm">
            The following Certificates and/or Documents are required * and must
            be added with the following labels, others although not listed are a
            plus
          </p>

          <ul className="list-disc ml-4 text-sm">
            <li>
              <span className="font-bold">First Degree:</span> First Degree or
              its equivalent with a minimum of a Second-Class grade in a
              relevant discipline.
            </li>
            <li>
              <span className="font-bold">Employment:</span> Proof of work
              experience
            </li>
            <li>
              <span className="font-bold">O-Level</span>: O’level results (WAEC,
              NECO, or equivalent).
            </li>
          </ul>
        </div>

        <Button type="button" variant="outline" size="sm" onClick={addDocument}>
          <Upload className="h-4 w-4 mr-2" />
          Add Document
        </Button>
      </div>

      {documents.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-8">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              No documents uploaded yet. Click "Add Document" to get started.
            </p>
          </CardContent>
        </Card>
      )}

      {documents.map((document, index) => (
        <Card key={index} className="p-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Document {index + 1}</h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeDocument(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            <div>
              <Label htmlFor={`description-${index}`}>
                Document Description/Label
              </Label>
              <Input
                id={`description-${index}`}
                placeholder="e.g., WAEC Result 2023, Birth Certificate, etc."
                value={document.description}
                onChange={(e) => handleDescriptionChange(index, e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor={`file-${index}`}>Upload File</Label>
              <div className="mt-2 flex flex-col">
                {!document.url ? (
                  <IKUploadImage
                    variant={"outline"}
                    setFilePath={(file) => handleFileUpload(file, index)}
                    buttonText="Upload Documents"
                    className={`m-3`}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  />
                ) : (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm text-green-800">
                      <Link
                        href={document.url}
                        className="no-underline hover:underline"
                        target="_blank"
                      >
                        ✓ Document {index + 1} uploaded successfully
                      </Link>
                    </p>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB)
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
