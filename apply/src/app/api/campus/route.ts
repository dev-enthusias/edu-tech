import { connect } from "@/lib/database";
import Campus from "@/models/Campus";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const campusId = request.nextUrl.searchParams.get("campusId");

    if (campusId) {
      const campus = await Campus.findById(campusId);
      if (!campus) throw new Error("Campus not found");
      return NextResponse.json({ message: "Campus found", campus });
    }

    const campuses = await Campus.find();
    return NextResponse.json({ message: "Campuses found", campuses });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
