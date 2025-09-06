import { connect } from "@/lib/database";
import User from "@/models/User";
import Student from "@/models/Student";
import { NextRequest, NextResponse } from "next/server";
import { sendMail } from "@/lib/sendMail";
import Fee from "@/models/Fee";
import Transaction from "@/models/Transaction";

interface ExistingStudents {
  SN: number;
  Surname: string;
  Othername: string;
  Email: string;
  Phone: string;
  Program: string;
  Matric: string;
}

interface ProcessingResult {
  successful: ExistingStudents[];
  failed: Array<{
    student: ExistingStudents;
    reason: string;
  }>;
  noEmail: ExistingStudents[];
}

export async function POST(req: NextRequest) {
  await connect();

  try {
    const { studentArray } = (await req.json()) as {
      studentArray: ExistingStudents[];
    };

    // Validate request body
    if (
      !studentArray ||
      !Array.isArray(studentArray) ||
      studentArray.length === 0
    ) {
      return NextResponse.json(
        { message: "Student array is required and must not be empty" },
        { status: 400 }
      );
    }

    const result: ProcessingResult = {
      successful: [],
      failed: [],
      noEmail: [],
    };

    // Separate students with and without emails
    const studentsWithEmail = studentArray.filter((student) => {
      if (!student.Email?.trim()) {
        result.noEmail.push(student);
        return false;
      }
      return true;
    });

    // Process each student with email
    for (const student of studentsWithEmail) {
      try {
        const fullName = `${student.Surname} ${student.Othername}`.trim();
        const email = student.Email.trim();
        const phone = student.Phone?.trim();
        const matricNo = student.Matric?.trim();
        const department = student.Program?.trim();

        // Validate required fields
        if (!fullName || !email || !phone || !matricNo || !department) {
          result.failed.push({
            student,
            reason:
              "Missing required fields (name, email, phone, matric, or program)",
          });
          continue;
        }

        // Check if user already exists
        const existingUser = await User.findOne({
          $or: [{ email }, { phone }],
        });

        if (existingUser) {
          result.failed.push({
            student,
            reason: "User with this email or phone already exists",
          });
          continue;
        }

        // Check if student with matric number already exists
        const existingStudent = await Student.findOne({ matricNo });
        if (existingStudent) {
          result.failed.push({
            student,
            reason: "Student with this matric number already exists",
          });
          continue;
        }

        const fees = await Fee.find({ department: department });

        if (fees.length <= 0) {
          throw new Error("No fee found for the specified department");
        }
        // Create new user
        const newUser = await User.create({
          fullName,
          email,
          phone,
          password: phone, // Using phone as password
          role: "User",
          // verified: true,
        });

        // Create student record
        await Student.create({
          userId: newUser._id,
          department,
          matricNo: matricNo || " ",
          regNo: matricNo, // Using matricNo as regNo, adjust if needed
          level: 100, // Default level
          cgpa: 5.0, // Default CGPA
        });

        // create rransaction based on fee

        await Transaction.create({
          fees: fees.map((f) => f._id),
          userId: newUser._id,
          status: "Success",
          amount: fees.reduce((t, f) => t + Number(f.amount), 0),
        });

        // Send welcome email
        await sendMail({
          to: email,
          logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
          subject: `Invitation to Register on the Business School Platform`,
          intro_text: ` `,
          body_text: `
          <p>Dear ${newUser.fullName}</p>
          <p>You have been invited to register on the Rivers State University Business School Platform</p>
          <p>Please find your registration details below:</p>
          <p><a href="https://bsportal.rsu.edu.ng/${newUser.email}">Registration Link</a></p>
          <p>To complete your registration, kindly follow these steps:
          <ol>
            <li>Click on the link above to access the registration page.</li>
            <li>Fill in the required information and complete your registration.</li>
            <li>Upon first login, please change your password for security purposes.</li>
          </ol>
          <p>If you have any questions or require assistance, do not hesitate to contact us at <b>info@bs.rsu.edu.ng</b></p>
          <p>Best Regards, <br/><b>Admissions Office</b><br/> Rivers State University Business School</p>`,
          unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
          name: fullName,
        });

        result.successful.push(student);
      } catch (error) {
        console.error(`Error processing student ${student.Matric}:`, error);
        result.failed.push({
          student,
          reason: "Internal processing error",
        });
      }
    }

    // Return comprehensive results
    return NextResponse.json(
      {
        message: "Bulk student processing completed",
        summary: {
          total: studentArray.length,
          successful: result.successful.length,
          failed: result.failed.length,
          noEmail: result.noEmail.length,
        },
        details: {
          successful: result.successful.map((s) => ({
            matric: s.Matric,
            name: `${s.Surname} ${s.Othername}`,
          })),
          failed: result.failed.map((f) => ({
            matric: f.student.Matric,
            name: `${f.student.Surname} ${f.student.Othername}`,
            reason: f.reason,
          })),
          noEmail: result.noEmail.map((s) => ({
            matric: s.Matric,
            name: `${s.Surname} ${s.Othername}`,
          })),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Bulk student onboarding error:", error);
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

    const student = await Student.findOne({ userId: user._id });
    if (!student) throw new Error("Cannot find student");

    return NextResponse.json({
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      matricNo: student.matricNo,
      department: student.department,
    });
  } catch (error) {
    console.error("student fetch error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
