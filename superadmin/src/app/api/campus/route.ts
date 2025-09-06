import { connect } from "@/lib/database";
import Campus from "@/models/Campus";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    await connect();
    const { campusName, shortCode, location } = await request.json();
    if (!campusName || !shortCode || !location)
      throw new Error("Missing required parameters");

    const campus = await Campus.create({ campusName, shortCode, location });
    if (!campus) throw new Error("Cannot add new campus");
    return NextResponse.json({ message: "New campus added" }, { status: 201 });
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

export async function PATCH(request: NextRequest) {
  try {
    await connect();
    const { campusId, campus } = await request.json();
    if (!campusId || !campus) {
      throw new Error("Missing required parameters");
    }
    const { campusName, shortCode, location } = campus;
    if (!campusName || !shortCode || !location) {
      throw new Error("Missing required campus parameters");
    }
    const updatedCampus = await Campus.findByIdAndUpdate(
      campusId,
      { campusName, shortCode, location },
      { new: true },
    );
    if (!updatedCampus) throw new Error("Cannot edit campus");
    return NextResponse.json({ message: "Campus updated" });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
