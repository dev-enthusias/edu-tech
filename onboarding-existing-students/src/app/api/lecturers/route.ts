import { connect } from "@/lib/database";
import User from "@/models/User";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/sendMail";
import Fee from "@/models/Fee";
import Transaction from "@/models/Transaction";
import Lecturer from "@/models/Lecturer";

interface ExistingLecturer {
  SN: number;
  Surname: string;
  Othername: string;
  Email: string;
  Phone: string;
  Program: string;
}

interface ProcessingResult {
  successful: ExistingLecturer[];
  failed: Array<{
    lecturer: ExistingLecturer;
    reason: string;
  }>;
  noEmail: ExistingLecturer[];
}

export async function POST(req: NextRequest) {
  await connect();

  try {
    const { lecturerArray } = (await req.json()) as {
      lecturerArray: ExistingLecturer[];
    };

    // Validate request body
    if (
      !lecturerArray ||
      !Array.isArray(lecturerArray) ||
      lecturerArray.length === 0
    ) {
      return NextResponse.json(
        { message: "Lecturer array is required and must not be empty" },
        { status: 400 }
      );
    }

    const result: ProcessingResult = {
      successful: [],
      failed: [],
      noEmail: [],
    };

    // get lecturers with emails
    const lecturerWithEmail = lecturerArray.filter((lecturer) => {
      console.log(lecturer);
      if (!lecturer.Email?.trim()) {
        result.noEmail.push(lecturer);
        return false;
      }
      return true;
    });

    // Process each lecturer with email
    for (const lecturer of lecturerWithEmail) {
      try {
        const fullName = `${lecturer.Surname} ${lecturer.Othername}`.trim();
        const email = lecturer.Email.trim();
        const phone = lecturer.Phone?.trim();
        const department = lecturer.Program?.trim();

        // Validate required fields
        if (!fullName || !email || !phone || !department) {
          result.failed.push({
            lecturer,
            reason: "Missing required fields (name, email, phone, or program)",
          });
          continue;
        }

        // Check if user already exists
        const existingUser = await User.findOne({
          $or: [{ email }, { phone }],
        });

        if (existingUser) {
          result.failed.push({
            lecturer,
            reason: "User with this email or phone already exists",
          });
          continue;
        }

        // Create new user
        const newUser = await User.create({
          fullName,
          email,
          phone,
          password: phone, // Using phone as password
          role: "Lecturer",
          // verified: true,
        });

        // Create student record
        await Lecturer.create({
          userId: newUser._id,
          department,
        });

        // Send welcome email
        await sendMail({
          to: email,
          logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
          subject: `Invitation to Onboard on the Business School Platform`,
          intro_text: ` `,
          body_text: `
          <p>Dear ${newUser.fullName}</p>
          <p>You have been invited to register on the Rivers State University Business School Platform</p>
          <p>Please find your onboarding details below:</p>
          <p><a href="https://bsportal.rsu.edu.ng/lecturer/${newUser.email}">Onboarding Link</a></p>
          <p>To complete your onboarding process, kindly follow these steps:
          <ol>
            <li>Click on the link above to access the onboarding page.</li>
            <li>Fill in the required information and complete your registration.</li>
            <li>Upon first login, please change your password for security purposes.</li>
          </ol>
          <p>If you have any questions or require assistance, do not hesitate to contact us at <b>info@bs.rsu.edu.ng</b></p>
          <p>Best Regards, <br/><b>Academic Office</b><br/> Rivers State University Business School</p>`,
          unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
          name: fullName,
        });

        result.successful.push(lecturer);
      } catch (error) {
        console.error(`Error processing lecturer:`, error);
        result.failed.push({
          lecturer,
          reason: "Internal processing error",
        });
      }
    }

    // Return comprehensive results
    return NextResponse.json(
      {
        message: "Bulk lecturer processing completed",
        summary: {
          total: lecturerArray.length,
          successful: result.successful.length,
          failed: result.failed.length,
          noEmail: result.noEmail.length,
        },
        details: {
          successful: result.successful.map((s) => ({
            email: s.Email,
            name: `${s.Surname} ${s.Othername}`,
          })),
          failed: result.failed.map((f) => ({
            email: f.lecturer.Email,
            name: `${f.lecturer.Surname} ${f.lecturer.Othername}`,
            reason: f.reason,
          })),
          noEmail: result.noEmail.map((s) => ({
            name: `${s.Surname} ${s.Othername}`,
          })),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Bulk lecuturer onboarding error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connect();
    const email = request.nextUrl.searchParams.get("email");
    if (!email) throw new Error("Cannot find registered email");

    const user = await User.findOne({ email });
    if (!user) throw new Error("Cannot find user");

    const lecturer = await Lecturer.findOne({ userId: user._id });
    if (!lecturer) throw new Error("Cannot find lecturer");

    return NextResponse.json({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      department: lecturer.department,
    });
  } catch (error) {
    console.error("lecturer fetch error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
