"use client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { getOneCampus } from "@/functions/Campus";
import { getOneDepartment } from "@/functions/Department";
import { getRegisterationFees } from "@/functions/Fee";
import { useUserStore } from "@/lib/userStore";
import { formatDate } from "@/lib/utils";
import { ReviewFormProps } from "@/types/Application";
import { Campus } from "@/types/Campus";
import { Department } from "@/types/Department";
import { Fee } from "@/types/Fee";
import { AlertCircle, CreditCard, FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import PaymentButton from "./payment-button";

export function ReviewForm({
  applicationData: applicationData,
  updateData,
  onPrevious,
  onSubmit,
}: ReviewFormProps) {
  const { user, loadUserFromCookie } = useUserStore();
  const [department, setDepartment] = useState<Department>();
  const [campus, setCampus] = useState<Campus>();
  const [isPaying, setIsPaying] = useState(false);
  const [registerationFees, setRegisterationFees] = useState<Fee[]>([]);

  useEffect(() => {
    if (!user) loadUserFromCookie();
  }, [user, loadUserFromCookie]);

  useEffect(() => {
    if (!applicationData.program) return;
    getOneDepartment(applicationData.program)
      .then((department) => setDepartment(department))
      .catch((error) => toast.error((error as Error).message));
  }, [applicationData.program]);

  useEffect(() => {
    if (!applicationData.campus) return;
    getOneCampus(applicationData.campus)
      .then((campus) => setCampus(campus))
      .catch((error) => toast.error((error as Error).message));
  }, [applicationData.campus]);

  useEffect(() => {
    getRegisterationFees()
      .then((fees) => setRegisterationFees(fees))
      .catch((error) => toast.error((error as Error).message));
  }, []);

  function handleTermsChange(checked: boolean) {
    updateData({ termsAccepted: checked });
  }

  const fees = registerationFees.map((fee) => fee) || [];
  if (
    applicationData.secondaryResults.length === 2 &&
    registerationFees.some((fee) => fee.label === "SSCE Verification")
  ) {
    const extraSSCEFee = registerationFees.find(
      (fee) => fee.label === "SSCE Verification",
    );
    if (extraSSCEFee) fees.push(extraSSCEFee);
  }

  return (
    <div className="space-y-6">
      <div className="text-xl font-semibold">Review Your Application</div>

      <div className="space-y-6">
        {!user ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Full name
                  </dt>
                  <dd>{user.fullName}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Email
                  </dt>
                  <dd>{user.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Phone Number
                  </dt>
                  <dd>{user.phone}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">
                    Photo
                  </dt>
                  <dd>
                    <Image
                      src={user.photo}
                      alt={user.fullName}
                      width={100}
                      height={100}
                      className="object-cover h-[100px] w-[100px] rounded-lg"
                    />
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Campus
                </dt>
                <dd>{campus?.campusName}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Program
                </dt>
                <dd>{department?.programTitle}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Date of Birth
                </dt>
                <dd>
                  {applicationData.dateOfBirth
                    ? formatDate(applicationData.dateOfBirth)
                    : "N/A"}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  State of Origin
                </dt>
                <dd>{applicationData.stateOfOrigin}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  LGA
                </dt>
                <dd>{applicationData.lga}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Contact Address
                </dt>
                <dd>{applicationData.contactAddress}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Next of Kin
                </dt>
                <dd>{applicationData.nextOfKin}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Next of Kin Phone
                </dt>
                <dd>{applicationData.nextOfKinPhone}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Educational Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* <div>
              <h4 className="font-medium mb-2">JAMB Score</h4>
              <p className="text-2xl font-bold text-primary">
                {applicationData.jambScore || "Not provided"}
              </p>
            </div>

            <Separator /> */}

            <div>
              <h4 className="font-medium mb-4">Secondary School Results</h4>
              {applicationData.secondaryResults.map((result, index) => (
                <div key={index} className="mb-6 p-4 border rounded-lg">
                  <h5 className="font-medium mb-3">Result Set {index + 1}</h5>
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
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                      {result.subjects
                        .filter((subject) => subject.subject && subject.grade)
                        .map((subject, subjectIndex) => (
                          <div
                            key={subjectIndex}
                            className="flex justify-between"
                          >
                            <span>{subject.subject}</span>
                            <span className="font-medium">{subject.grade}</span>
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
              {applicationData.documents.length > 0 ? (
                <div className="space-y-3">
                  {applicationData.documents.map((document, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <FileText className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="font-medium">{document.description}</p>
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
                <p className="text-muted-foreground">No documents uploaded</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 pt-4">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="terms"
            checked={applicationData.termsAccepted}
            onCheckedChange={handleTermsChange}
            className="border border-[#d9d9d9] shadow shadow-[#d9d9d9]"
          />
          <div className="grid gap-1.5 leading-none">
            <Label
              htmlFor="terms"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Accept Terms and Conditions
            </Label>
            <p className="text-sm text-muted-foreground">
              I confirm that all the information provided is accurate and
              complete. I understand that providing false information may result
              in the cancellation of my application.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>

        <Dialog>
          <DialogTrigger asChild>
            <Button disabled={!applicationData.termsAccepted}>
              Submit Application
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="flex flex-row text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-100">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold">
                  Payment Required
                </DialogTitle>
                <DialogDescription className="text-gray-600">
                  You must complete your payment before continuing with your
                  application.
                </DialogDescription>
              </div>
            </DialogHeader>

            <div className="my-6 text-center">
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 mt-3">
                {registerationFees.map((fee, i) => (
                  <div key={i}>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">
                        {applicationData.secondaryResults.length === 2 &&
                        fee.label === "SSCE Verification" ? (
                          <>{fee.label} x 2</>
                        ) : (
                          fee.label
                        )}
                      </dt>
                    </div>
                    <div>
                      <dt>
                        {applicationData.secondaryResults.length === 2 &&
                        fee.label === "SSCE Verification" ? (
                          <>₦{(fee.amount * 2).toLocaleString()}</>
                        ) : (
                          <>₦{fee.amount.toLocaleString()}</>
                        )}
                      </dt>
                    </div>
                  </div>
                ))}
              </dl>
              <div className="text-3xl font-bold text-gray-900 my-3">
                ₦
                {registerationFees
                  .reduce(
                    (total, fee) =>
                      total +
                      (fee.label === "SSCE Verification" &&
                      applicationData.secondaryResults.length === 2
                        ? fee.amount * 2
                        : fee.amount),
                    0,
                  )
                  .toLocaleString()}
                <p className="text-sm text-gray-500">
                  Application processing fee
                </p>
              </div>
            </div>

            <DialogFooter className="flex flex-col justify-between gap-4 sm:flex-row">
              <DialogClose className="border w-full rounded-md">
                Cancel
              </DialogClose>
              <Button
                onClick={() => {
                  setIsPaying(true);
                  onSubmit(fees);
                }}
                className="w-full sm:w-auto"
                disabled={isPaying}
              >
                <CreditCard className="mr-2 h-4 w-4" />
                {isPaying ? "Paying..." : "Pay Now"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
