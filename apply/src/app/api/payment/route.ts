import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import { generateAdmissionLetter } from "@/lib/generateAdmissionLetter";
import { sendMail } from "@/lib/sendMail";
import DraftApplication from "@/models/DraftApplication";
import Department from "@/models/Department";
import Session from "@/models/Session";
import Student from "@/models/Student";
import Transaction from "@/models/Transaction";
import User from "@/models/User";
import { InputApplicationData } from "@/types/Application";
import { NextRequest, NextResponse } from "next/server";
import Application from "@/models/Application";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const currentUserId = getUserIdFromCookie(request);

    const { transactionId, amount, applicationId } = await request.json();
    if (!transactionId || !amount)
      throw new Error("Missing required parameters");
    const transaction = await Transaction.findOne({
      transactionId,
      amount,
      status: "Success",
    });
    if (!transaction)
      throw new Error("Cannot continue application due to failed transaction");

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");

    // Admission Application Paid
    const drftApp = await DraftApplication.findOne({
      transaction: transaction._id,
    });
    if (drftApp) {
      // Convert the Mongoose document to a plain object and remove MongoDB-specific fields
      const draftData = drftApp.toObject();
      delete draftData._id; // Remove the _id so a new one is generated
      delete draftData.__v; // Remove version key
      delete draftData.createdAt; // Remove timestamps if you want fresh ones
      delete draftData.updatedAt;

      // Create the application using the draft data
      const application = await Application.create(draftData);
      if (!application) throw new Error("Cannot create new application");

      const department = await Department.findById(application.program);
      if (!department) throw new Error("Cannot find department");

      // Delete the draft after successful creation
      await DraftApplication.findByIdAndDelete(drftApp._id);

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Your Application for ${department.programTitle} Has Been Received`,
        intro_text: `Thank you for applying to ${process.env.NEXT_PUBLIC_SCHOOL_NAME}!`,
        body_text: `
      <p>We’re pleased to confirm that we have received your application for the <strong>${department.programTitle}</strong> program.</p>
      <p>All of your information and supporting documents are now under review by our admissions team. We will evaluate your academic background, qualifications, and any additional materials you provided.</p>
      <p>You can expect an update on your application status through this mail and your portal anytime soon. We’ll notify you as soon as a decision has been made.</p>
      <p>If you have questions in the meantime, feel free to contact our support team at
        <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.
      </p>
      <p>Thank you for considering ${process.env.NEXT_PUBLIC_SCHOOL_NAME}. We look forward to the possibility of welcoming you!</p>
      <p>Best regards,<br/>The Admissions Office<br/>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
        unsubscribe_url: "https://z1lms.com/unsubscribe",
        name: user.fullName,
      });

      return NextResponse.json(
        { message: "Application Submitted for Processing" },
        { status: 201 },
      );
    }

    // Acceptance Fee Paid
    if (!applicationId) throw new Error("Cannot find application");

    const application = await Application.findOne({
      _id: applicationId,
      status: "Accepted",
    }).populate("campus");
    if (!application) throw new Error("Cannot find application");

    if (application.acceptanceFee.deadline < new Date()) {
      application.status = "Rejected";
      await application.save();

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Admission Deadline Missed`,
        intro_text: `Admission Fee Deadline Passed`,
        body_text: `
        <p>Unfortunately, the deadline for paying your acceptance fee for <strong>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</strong> has passed, and your admission has been revoked.</p>
        <p>If you believe this is in error or need further assistance, please contact us at <a href=\"mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}\">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
        <p>Regards,<br/>Admissions Office<br/>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
        unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
        name: user.fullName,
      });

      throw new Error("Acceptance deadline passed, application rejected");
    }

    user.role = "Student";
    await user.save();

    application.acceptanceFee.transaction = transaction._id;
    application.acceptanceFee.paidOn = new Date();
    await application.save();

    // const matricNo = `DE/${application.campus.shortCode}/${new Date().getFullYear()}/`;
    const department = await Department.findById(application.program).populate(
      "facultyId",
    );
    if (!department) throw new Error("Cannot find program title");

    const student = await Student.findOneAndUpdate(
      { userId: currentUserId },
      {
        userId: currentUserId,
        department: application.program._id,
        regNo: currentUserId,
      },
      { new: true, upsert: true },
    );
    if (!student) throw new Error("Cannot make this user a student");

    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("Cannot find active session");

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
      subject: `🎉 Congratulations, ${user.fullName}! Your Admission Is Confirmed`,
      intro_text: `Your Admission Has Been Confirmed`,
      body_text: `
          <p>We are delighted to inform you that your acceptance fee has been received and your admission to <strong>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</strong> has been fully confirmed!</p>
          <p>Welcome aboard — we can’t wait to see you thrive in our <strong>${department.programTitle}</strong> program.</p>
          <h4>Next Steps &amp; Portal Access</h4>
          <p>To get started, please log in to the official student portal:</p>
          <p><a href="${process.env.NEXT_PUBLIC_STUDENT_URL}" target="_blank">${process.env.NEXT_PUBLIC_STUDENT_URL}</a></p>
          <p>Your credentials are:</p>
          <ul>
            <li><strong>Registration No:</strong> ${student.regNo}</li>
            <li><strong>Password:</strong> &lt;Your Password&gt;</li>
          </ul>
          <p>If you have any questions or need assistance, our support team is here to help:</p>
          <p><a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a></p>
          <p>Once again, congratulations and welcome to <strong>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</strong>!</p>
          <p>Warm regards,<br/>
          The Admissions Office<br/>
          ${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>
        `,
      unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
      name: user.fullName,
      attachments: [
        {
          filename: `Admission_Letter_for_${user.fullName.replace(/ /g, "_")}.pdf`,
          content: Buffer.from(pdfBytes),
          contentType: "application/pdf",
        },
      ],
    });

    return NextResponse.json(
      { message: "Admission Acceptance Successful" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);
    const applicationId = request.nextUrl.searchParams.get("applicationId");
    if (applicationId) {
      const application = await DraftApplication.findOne({
        _id: applicationId,
        userId: currentUserId,
      })
        .populate("userId")
        .populate("program")
        .populate("campus")
        .populate("transaction");
      if (!application) throw new Error("Cannot find transaction");
      return NextResponse.json(
        { message: "Application found", application },
        { status: 200 },
      );
    }
    const applications = await DraftApplication.find({
      userId: currentUserId,
    })
      .populate("userId")
      .populate("program");

    return NextResponse.json(
      { message: "Applications found", applications },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const { applicationId, transaction: transactionId } = await request.json();
    if (!applicationId || !transactionId)
      throw new Error("Missing required parameter");

    const currentUserId = getUserIdFromCookie(request);

    const application =
      await DraftApplication.findById(applicationId).populate("campus");
    if (!application) throw new Error("Cannot find application");

    const user = await User.findById(currentUserId);
    if (!user) throw new Error("Cannot find user");

    if (application.acceptanceFee.deadline < new Date()) {
      application.status = "Rejected";
      await application.save();

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Admission Deadline Missed`,
        intro_text: `Admission Fee Deadline Passed`,
        body_text: `
        <p>Unfortunately, the deadline for paying your acceptance fee for <strong>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</strong> has passed, and your admission has been revoked.</p>
        <p>If you believe this is in error or need further assistance, please contact us at <a href=\"mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}\">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
        <p>Regards,<br/>Admissions Office<br/>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>`,
        unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
        name: user.fullName,
      });

      throw new Error("Acceptance deadline passed, application rejected");
    }

    user.role = "Student";
    await user.save();

    const transaction = await Transaction.findOne({ transactionId });
    if (!transaction) throw new Error("Cannot find transaction");

    application.acceptanceFee.transaction = transaction._id;
    application.acceptanceFee.paidOn = new Date();
    await application.save();

    // const matricNo = `DE/${application.campus.shortCode}/${new Date().getFullYear()}/`;
    const department = await Department.findById(application.program).populate(
      "facultyId",
    );
    if (!department) throw new Error("Cannot find program title");

    const student = await Student.findOneAndUpdate(
      { userId: currentUserId },
      {
        userId: currentUserId,
        department: application.program._id,
        regNo: currentUserId,
      },
      { new: true, upsert: true },
    );
    if (!student) throw new Error("Cannot make this user a student");

    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("Cannot find active session");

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
      subject: `🎉 Complete Your Registration
`,
      intro_text: `You have been invited to register on our platform.`,
      body_text: `
        <p>You have been invited to register on our platform. Below are the details to get you started: </p>
        <p><a href="${process.env.NEXT_PUBLIC_STUDENT_URL}" target="_blank">${process.env.NEXT_PUBLIC_STUDENT_URL}</a></p>
        <p>Your credentials are:</p>
        <ul>
          <li><strong>Registration No:</strong> ${student.regNo}</li>
          <li><strong>Password:</strong> &lt;Your phone number&gt;</li>
        </ul>

        <h4>To complete your registration, please follow these steps:</h4>
        <ul>
          <li>Click on the following link to access our registration page: <a href="${process.env.NEXT_PUBLIC_STUDENT_URL}" target="_blank">${process.env.NEXT_PUBLIC_STUDENT_URL}</a></li>
          <li>Enter the above registration number (phone number) and password to log in.</li>
          <li>Fill out the required information and complete your registration and change your password when you login.</li>
        </ul>

        <p>If you have any questions or need assistance, feel free to contact us at <a href="mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a></p>

        <p>Regards,<br/>Admissions Office<br/>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>
      `,
      unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
      name: user.fullName,
      // attachments: [
      //   {
      //     filename: `Admission_Letter_for_${user.fullName.replace(
      //       / /g,
      //       "_"
      //     )}.pdf`,
      //     content: Buffer.from(pdfBytes),
      //     contentType: "application/pdf",
      //   },
      // ],
    });

    return NextResponse.json(
      { message: "Admission Acceptance Successful" },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
