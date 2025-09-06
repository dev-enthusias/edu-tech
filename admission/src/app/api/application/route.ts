import { connect } from "@/lib/database";
import { generateAdmissionLetter } from "@/lib/pdf";
import { sendMail } from "@/lib/sendMail";
import Application from "@/models/Application";
import Department from "@/models/Department";
import Session from "@/models/Session";
import Student from "@/models/Student";
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

const GRADE_WEIGHT: Record<string, number> = {
  A1: 11,
  B2: 9,
  B3: 8,
  C4: 5,
  C5: 4,
  C6: 3,
  D7: 2,
  E8: 1,
  F9: 0,
};

function avgSetScore(subjects: { grade: string }[]): number {
  return subjects.reduce((sum, s) => sum + GRADE_WEIGHT[s.grade], 0);
}

function computeScore(app: any): number {
  // const jamb = Number(app.jambScore) || 0;
  const sets = app.secondaryResults || [];
  if (sets.length === 0) return 0;

  const sumOfSetAvgs = sets
    .map((r: any) => avgSetScore(r.subjects))
    .reduce((a: number, b: number) => a + b, 0);

  const avgAcrossSets = sumOfSetAvgs / sets.length;
  return avgAcrossSets;
}

export async function GET(request: NextRequest) {
  try {
    await connect();
    const applicationId = request.nextUrl.searchParams.get("applicationId");
    if (applicationId) {
      const application = await Application.findOne({
        _id: applicationId,
      })
        .populate("userId")
        .populate("program")
        .populate("campus")
        .populate("transaction");
      if (!application) throw new Error("Cannot find transaction");
      if (application.transaction.status !== "Success")
        throw new Error("Admission Processing fee has not been paid");
      return NextResponse.json(
        { message: "Application found", application },
        { status: 200 },
      );
    }

    const applications = await Application.find()
      .populate("userId")
      .populate("program")
      .populate({
        path: "transaction",
        match: { status: "Success" },
      });

    const filtered = applications.filter((app) => !!app.transaction);

    filtered.sort((a, b) => computeScore(b) - computeScore(a));

    return NextResponse.json(
      {
        message: "Applications found",
        applications: filtered,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { applicationId, status } = await request.json();
    if (!applicationId || !status)
      throw new Error("Missing required parameters");

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 45);

    const application = await Application.findByIdAndUpdate(
      applicationId,
      { status, acceptanceFee: { deadline } },
      { new: true },
    ).populate("userId");
    if (!application) throw new Error("Cannot find application");
    const department = await Department.findById(application.program).populate(
      "facultyId",
    );
    if (!department) throw new Error("Cannot find program title");

    if (status === "Accepted") {
      const user = await User.findById(application.userId._id);
      if (!user) throw new Error("Cannot find user");
      const activeSession = await Session.findOne({ isActive: true });
      if (!activeSession) throw new Error("Cannot find active Session");

      const pdfBytes = await generateAdmissionLetter(
        user.fullName,
        user.photo,
        activeSession.name,
        "First Degree",
        department.name,
        department.facultyId.name,
        department.programTitle,
        `${(Number(department.maxLevels) || 100) / 100} YEARS`,
        `Dr. Jane Foster`,
      );

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Your Provisional Admission Offer to ${department.programTitle}`,
        intro_text: `We are pleased to inform you that, after careful consideration, you have been offered provisional admission to ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!`,
        body_text: `
        <p>We are delighted to inform you that you have been offered provisional admission to ${process.env.NEXT_PUBLIC_SCHOOL_NAME} to study a <b>First Degree programme in ${department.programTitle}</b> with the following details:</p>
        <ul>
        <li><b>Faculty:</b> ${department.facultyId.name}</li>
        <li><b>Department:</b> ${department.name}</li>
        <li><b>Degree:</b> ${department.programTitle}</li>
        <li><b>Duration of Programme:</b> ${(Number(department.maxLevels) || 100) / 100} YEARS</li>
        </ul>
        <p>Your provisional admission offer is subject to the following conditions:</p>
        <ol>
        <li>To confirm and accept this offer, you must pay an acceptance fee on your portal.</li>
        <li>This letter is NOT transferable or assignable to any other person.</li>
        <li>Failure to pay the acceptance fee by the 45-day deadline (${deadline.toDateString()} ${deadline.toLocaleTimeString()}) will result in the withdrawal of your admission offer.</li>
        <li>On reporting for registration, you must present all original certificates for verification.</li>
        <li>Any falsification of documents will lead to immediate cancellation of admission.</li>
        </ol>
        <p>If you have any questions or need assistance, feel free to contact our support team at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
        <p>We look forward to having you at ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!</p>
        <p>Sincerely,<br/>
        The Admissions Office<br/>
        ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>
        `,
        unsubscribe_url: "https://z1lms.com/unsubscribe",
        name: user.fullName,
        attachments: [
          {
            filename: `Provisional_Admission_Letter_for_${user.fullName.replace(/ /g, "_")}.pdf`,
            content: Buffer.from(pdfBytes),
            contentType: "application/pdf",
          },
        ],
      });
    } else {
      const user = await User.findById(application.userId._id);
      if (!user) throw new Error("Cannot find user");
      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Update on Your Application for ${department.programTitle}`,
        intro_text: `Thank you for your interest in ${process.env.NEXT_PUBLIC_SCHOOL_NAME}. We regret to inform you that we are unable to offer you admission at this time.`,
        body_text: `
        <p>First, let us say how much we appreciate the time and effort you invested in your application to ${process.env.NEXT_PUBLIC_SCHOOL_NAME}. The Admissions Committee carefully reviewed every submission this cycle, and competition was exceptionally strong.</p>
        <p>After thorough deliberation, we are sorry to say that we are unable to extend an offer of admission for the ${department.programTitle} program this year. We know this news will be disappointing, but please know that this decision reflects only the extraordinary competitiveness of this year’s applicant pool, not on your personal achievements or potential.</p>
        <p>We encourage you to consider reapplying next year, exploring other programs we offer, or seeking other avenues to continue your academic journey. If you’d like feedback on your application or advice on strengthening your profile, our Admissions Office is here to help.</p>
        <p>If you have any questions or need assistance, please don’t hesitate to reach out: <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
        <p>We wish you every success in your future endeavors and thank you again for considering ${process.env.NEXT_PUBLIC_SCHOOL_NAME}.</p>
        ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
        unsubscribe_url: `https://z1lms.com/unsubscribe`,
        name: user.fullName,
      });
    }

    return NextResponse.json({ message: `Application ${status}` });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
