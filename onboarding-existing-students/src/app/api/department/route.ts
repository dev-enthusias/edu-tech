import { connect } from "@/lib/database";
import Department from "@/models/Department";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const departmentId = request.nextUrl.searchParams.get("departmentId");
    if (departmentId) {
      const department = await Department.findById(departmentId);
      if (!department) throw new Error("Cannot find department");
      return NextResponse.json({ message: "Department found", department });
    }
    const departments = await Department.find();
    return NextResponse.json({ message: "Departments found", departments });
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
