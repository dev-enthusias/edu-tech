"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getOneApplication, payAcceptanceFee } from "@/functions/Application";
import { getAcceptanceFee } from "@/functions/Fee";
import { formatDate } from "@/lib/utils";
import type { Application } from "@/types/Application";
import type { Department } from "@/types/Department";
import type { Fee } from "@/types/Fee";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  CreditCard,
  Download,
  FileText,
  Info,
  Loader2,
  Printer,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ApplicationReview() {
  const params = useParams();
  const router = useRouter();
  const [application, setApplication] = useState<Application>();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptanceFee, setAcceptanceFee] = useState<Fee>();

  useEffect(() => {
    fetchApplication();
  }, [params.applicationId]);

  useEffect(() => {
    if (application?.status !== "Accepted") return;
    getAcceptanceFee()
      .then((fee) => setAcceptanceFee(fee))
      .catch((error) => toast.error((error as Error).message));
  }, [application?.status]);

  async function fetchApplication() {
    if (typeof params.applicationId !== "string") return;
    await getOneApplication(params.applicationId)
      .then((application) => setApplication(application))
      .catch((error) => {
        router.push("/me/applications");
        toast.error((error as Error).message);
      });
  }

  async function handleDownloadProvisonalAdmissionLetter() {
    if (!application) return;
    try {
      const res = await fetch(
        "/api/application/pdf/provisional-admission-letter",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ applicationId: application._id }),
        },
      );
      if (!res.ok) throw new Error("Failed to generate letter");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Provisional_Admission_Letter_${application.userId.fullName.replace(/ /g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      // console.error(err);
      // alert("Could not download letter. Please try again.");
      toast.error((error as Error).message);
    }
  }

  async function handleDownloadAdmissionLetter() {
    if (!application) return;
    try {
      const res = await fetch("/api/application/pdf/admission-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: application._id }),
      });
      if (!res.ok) throw new Error("Failed to generate letter");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Admission_Letter_${application.userId.fullName.replace(/ /g, "_")}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      // console.error(err);
      // alert("Could not download letter. Please try again.");
      toast.error((error as Error).message);
    }
  }

  async function handlePayAcceptance() {
    if (!acceptanceFee || typeof params.applicationId !== "string") return;
    setIsLoading(true);
    await payAcceptanceFee(params.applicationId, acceptanceFee)
      .then((data) => {
        // toast.success(data.message);
        // router.push(`/me/payments/${data.transaction}/${data.amount}`);
      })
      .catch((error) => toast.error((error as Error).message))
      // .finally(() => setIsLoading(false))
      .finally(() => fetchApplication());
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            Pending
          </Badge>
        );
      case "Accepted":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Admitted
          </Badge>
        );
      case "Rejected":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            Rejected
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "Pending":
        return (
          <Badge
            variant="outline"
            className="bg-yellow-50 text-yellow-700 border-yellow-200"
          >
            Pending
          </Badge>
        );
      case "Success":
        return (
          <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            Success
          </Badge>
        );
      case "Failed":
        return (
          <Badge
            variant="outline"
            className="bg-red-50 text-red-700 border-red-200"
          >
            Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-6 px-4 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link href="/me/applications">
            <Button className="bg-white" variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
      <div className="flex flex-col lg:flex-row items-start gap-6">
        <Card
          className={`bg-white w-full ${application?.status === "Accepted" ? "lg:w-3/5" : "max-w-4xl mx-auto"}`}
        >
          <CardContent>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="text-xl font-semibold">Review Application</div>
                {application && getStatusBadge(application.status)}
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium">Basic Information</h3>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Full name
                      </dt>
                      <dd>{application?.userId.fullName}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Email
                      </dt>
                      <dd>{application?.userId.email}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Phone Number
                      </dt>
                      <dd>{application?.userId.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Photo
                      </dt>
                      <dd>
                        {application && (
                          <Image
                            src={application.userId.photo || "/placeholder.svg"}
                            alt={application.userId.fullName}
                            width={100}
                            height={100}
                            className="object-cover h-20 w-20 sm:h-[100px] sm:w-[100px] rounded-lg mt-1"
                          />
                        )}
                      </dd>
                    </div>
                  </dl>
                  <Separator className="my-2" />
                  <h3 className="text-lg font-medium">Personal Information</h3>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Campus
                      </dt>
                      <dd>{application?.campus.campusName}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Program
                      </dt>
                      <dd>{application?.program.programTitle}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Date of Birth
                      </dt>
                      <dd>
                        {application?.dateOfBirth
                          ? formatDate(application?.dateOfBirth)
                          : "N/A"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        State of Origin
                      </dt>
                      <dd>{application?.stateOfOrigin}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        LGA
                      </dt>
                      <dd>{application?.lga}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Contact Address
                      </dt>
                      <dd>{application?.contactAddress}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Next of Kin
                      </dt>
                      <dd>{application?.nextOfKin}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        Next of Kin Phone
                      </dt>
                      <dd>{application?.nextOfKinPhone}</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-lg font-medium">
                    Educational Information
                  </h3>
                  <Separator className="my-2" />

                  {/* <div>
                    <h4 className="font-medium mb-2">JAMB Score</h4>
                    <p className="text-2xl font-bold text-primary">
                      {application?.jambScore || "Not provided"}
                    </p>
                  </div>

                  <Separator />  */}

                  <div>
                    <h4 className="font-medium mb-4">
                      Secondary School Results
                    </h4>
                    {application?.secondaryResults.map((result, index) => (
                      <div key={index} className="mb-6 p-4 border rounded-lg">
                        <h5 className="font-medium mb-3">
                          Result Set {index + 1}
                        </h5>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3 mb-4">
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">
                              Examination Type
                            </dt>
                            <dd>{result.examType}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">
                              Examination Number
                            </dt>
                            <dd>{result.examNumber}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">
                              Examination Year
                            </dt>
                            <dd>{result.examYear}</dd>
                          </div>
                        </dl>

                        <div>
                          <h6 className="text-sm font-medium text-muted-foreground mb-2">
                            Subjects and Grades
                          </h6>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                            {result.subjects
                              .filter(
                                (subject) => subject.subject && subject.grade,
                              )
                              .map((subject, subjectIndex) => (
                                <div
                                  key={subjectIndex}
                                  className="flex justify-between"
                                >
                                  <span>{subject.subject}</span>
                                  <span className="font-medium">
                                    {subject.grade}
                                  </span>
                                </div>
                              ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-medium mb-4">Uploaded Documents</h4>
                    {application && application.documents.length > 0 ? (
                      <div className="space-y-3">
                        {application.documents.map((document, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-3 border rounded-lg"
                          >
                            <FileText className="h-5 w-5 text-muted-foreground" />
                            <div className="flex-1">
                              <p className="font-medium">
                                {document.description}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Document {index + 1}
                              </p>
                            </div>
                            {document.url && (
                              <Link
                                href={document.url}
                                target="_blank"
                                className="text-primary hover:underline text-sm"
                              >
                                View
                              </Link>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">
                        No documents uploaded
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm">
                  Payment Status:{" "}
                  {application &&
                    getPaymentStatusBadge(application.transaction.status)}
                </p>
              </div>

              <div className="space-y-4 pt-4">
                <p className="text-sm">
                  Application submitted on:{" "}
                  {application && formatDate(application.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex justify-center mt-6 print:hidden">
              <Button
                variant={"ghost"}
                onClick={() => typeof window !== "undefined" && window.print()}
              >
                <Printer className="mr-2 h-4 w-4" />
                Print Application
              </Button>
            </div>
          </CardContent>
        </Card>
        {application && application.status === "Accepted" && (
          <Card className="shadow-lg w-full lg:w-2/5">
            <CardContent className="p-4 sm:p-6 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-green-800">
                    Congratulations! 🎉
                  </h3>
                  <p className="text-sm text-green-600">
                    Your application has been accepted
                  </p>
                </div>
              </div>

              <Button
                size="lg"
                variant="outline"
                className="w-full border-green-200 hover:bg-green-50 hover:border-green-300 transition-all duration-200 group py-6 sm:py-9"
                onClick={handleDownloadProvisonalAdmissionLetter}
              >
                <div className="flex items-center justify-between w-full py-2">
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <Download className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                        Download Provisional Admission Letter
                      </h4>
                      <p className="text-xs text-gray-600 hidden sm:block">
                        Get your provisional admission letter
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0" />
                </div>
              </Button>

              {application.acceptanceFee?.transaction ? (
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-green-200 hover:bg-green-50 hover:border-green-300 transition-all duration-200 group py-6 sm:py-9"
                  onClick={handleDownloadAdmissionLetter}
                >
                  <div className="flex items-center justify-between w-full py-2">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <Download className="h-4 w-4 text-green-600" />
                      </div>
                      <div className="text-left">
                        <h4 className="font-semibold text-gray-900 text-xs sm:text-sm truncate">
                          Download Admission Letter
                        </h4>
                        <p className="text-xs text-gray-600 hidden sm:block">
                          Get your admission letter
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all duration-200 flex-shrink-0" />
                  </div>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full shadow-md hover:shadow-lg transition-all duration-200 group py-6 sm:py-9"
                  onClick={handlePayAcceptance}
                  disabled={isLoading}
                >
                  <div className="flex items-center justify-between w-full py-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="flex-shrink-0 w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-primary" />
                      </div>
                      <div className="text-left min-w-0">
                        <h4 className="font-semibold text-white text-xs sm:text-sm truncate">
                          Pay {acceptanceFee?.label}
                        </h4>
                        <p className="text-xs text-blue-100 hidden sm:block">
                          Complete your admission process
                        </p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <span className="text-sm sm:text-lg font-bold text-white">
                        ₦{acceptanceFee?.amount.toLocaleString()}
                      </span>
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 text-blue-200 inline-block ml-2 animate-spin" />
                      ) : (
                        <ArrowRight className="h-4 w-4 text-blue-200 group-hover:translate-x-1 transition-transform duration-200 inline-block ml-2" />
                      )}
                    </div>
                  </div>
                </Button>
              )}

              {/* Additional Info */}
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-700">
                    <p className="font-medium mb-1">Next Steps:</p>
                    <ul className="space-y-1 text-blue-600">
                      <li>• Download and print your admission letter</li>
                      <li>• Pay the acceptance fee to secure your spot</li>
                      <li>• Check your email for further instructions</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
