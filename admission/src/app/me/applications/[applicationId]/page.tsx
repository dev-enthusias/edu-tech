"use client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getOneApplication, reviewApplication } from "@/functions/Application";
import { getAllDepartments } from "@/functions/Department";
import { formatDate } from "@/lib/utils";
import { Application } from "@/types/Application";
import { Department } from "@/types/Department";
import { ArrowLeft, Check, FileText, Printer, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ApplicationReview() {
  const params = useParams();
  const router = useRouter();
  const [isAccepting, setIsAccepting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [application, setApplication] = useState<Application>();
  const [departments, setDepartments] = useState<Department[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        if (typeof params.applicationId !== "string") return;
        await Promise.all([
          getOneApplication(params.applicationId)
            .then((application) => setApplication(application))
            .catch(() => router.push("/me/applications")),
          getAllDepartments().then((departments) =>
            setDepartments(departments),
          ),
        ]);
      } catch (error) {
        toast.error((error as Error).message);
      }
    }
    fetchData();
  }, [params.applicationId]);

  async function handleReview(
    applicationId: string,
    status: "Pending" | "Accepted" | "Rejected",
  ) {
    await reviewApplication(applicationId, status)
      .then((message) => toast.success(message))
      .catch((error) => toast.error((error as Error).message));
    await getOneApplication(applicationId)
      .then((application) => setApplication(application))
      .catch((error) => {
        toast.error((error as Error).message);
        router.push("/me/applications");
      });
    setIsAccepting(false);
    setIsRejecting(false);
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

  return (
    <div className="container mx-auto py-2 px-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center">
          <Link href="/me/applications">
            <Button className="bg-white" variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
      <Card className="mt-2 max-w-3xl mx-auto bg-white">
        <CardContent>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="text-xl font-semibold">Review Application</div>
              {application && getStatusBadge(application.status)}
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium">Basic Information</h3>

                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 mt-3">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">
                      Full name
                    </dt>
                    <dd>{application?.userId?.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">
                      Email
                    </dt>
                    <dd>{application?.userId?.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">
                      Phone Number
                    </dt>
                    <dd>{application?.userId?.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">
                      Photo
                    </dt>
                    <dd>
                      {application && (
                        <Image
                          src={application.userId?.photo}
                          alt={application.userId?.fullName}
                          width={100}
                          height={100}
                          className="object-cover h-[100px] w-[100px] rounded-lg"
                        />
                      )}
                    </dd>
                  </div>
                </dl>
                <Separator className="my-2" />
                <h3 className="text-lg font-medium">Personal Information</h3>

                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 mt-3">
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
                        ? formatDate(application.dateOfBirth)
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
                <h3 className="text-lg font-medium">Educational Information</h3>
                <Separator className="my-2" />

                {/* <div>
                  <h4 className="font-medium mb-2">JAMB Score</h4>
                  <p className="text-2xl font-bold text-primary">
                    {application?.jambScore || "Not provided"}
                  </p>
                </div>

                <Separator /> */}

                <div>
                  <h4 className="font-medium mt-4 mb-2">
                    Secondary School Results
                  </h4>
                  {application?.secondaryResults.map((result, index) => (
                    <div key={index} className="mb-6 p-4 border rounded-lg">
                      <h5 className="font-medium mb-3">
                        Result Set {index + 1}
                      </h5>
                      <dl className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-2 mb-4">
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
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1">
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

            <div className="space-y-4 pt-4">
              <p className="text-sm">
                Application submitted on:{" "}
                {application && formatDate(application.createdAt)}
              </p>
            </div>
            {application && application.status === "Pending" && (
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      className="bg-red-500"
                      disabled={isAccepting || isRejecting}
                    >
                      <X />{" "}
                      {isRejecting ? "Rejecting..." : "Reject Application"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will REJECT this
                        application and the applicant will be notified of the
                        decision.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button
                          onClick={() => {
                            setIsRejecting(true);
                            handleReview(application._id, "Rejected");
                          }}
                          variant="destructive"
                          className="bg-red-500"
                          disabled={isAccepting || isRejecting}
                        >
                          <X />{" "}
                          {isRejecting ? "Rejecting..." : "Reject Application"}
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="bg-green-500 hover:bg-green-600"
                      disabled={isAccepting || isRejecting}
                    >
                      <Check />{" "}
                      {isAccepting ? "Accepting..." : "Accept Application"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Are you absolutely sure?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will ACCEPT this
                        application and the applicant will be notified of the
                        decision.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button
                          onClick={() => {
                            setIsAccepting(true);
                            handleReview(application._id, "Accepted");
                          }}
                          className="bg-green-500 hover:bg-green-600"
                          disabled={isAccepting || isRejecting}
                        >
                          <Check />{" "}
                          {isAccepting ? "Accepting..." : "Accept Application"}
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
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
    </div>
  );
}
