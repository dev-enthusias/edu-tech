import { NextRequest, NextResponse } from "next/server";
import { generateProvisionalAdmissionLetter } from "@/lib/generateProvisionalAdmissionLetter";
import { connect } from "@/lib/database";
import Application from "@/models/Application";
import User from "@/models/User";
import Department from "@/models/Department";
import Session from "@/models/Session";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { applicationId } = await request.json();

    const application =
      await Application.findById(applicationId).populate("userId");
    if (!application) throw new Error("Cannot find application");
    const department = await Department.findById(application.program).populate(
      "facultyId",
    );
    if (!department) throw new Error("Cannot find program title");

    const user = await User.findById(application.userId);
    if (!user) throw new Error("User not found");

    const activeSession = await Session.findOne({ isActive: true });
    if (!activeSession) throw new Error("Cannot find active Session");
    const pdfBytes = await generateProvisionalAdmissionLetter(
      user.fullName,
      user.photo,
      activeSession.name,
      "First Degree",
      department.name,
      department.facultyId.name,
      department.programTitle,
      `${(Number(department.maxLevels) || 100) / 100} YEARS`,
      "Dr. Jane Foster",
    );

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="Provisional_Admission_Letter_${user.fullName.replace(
          / /g,
          "_",
        )}.pdf"`,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
