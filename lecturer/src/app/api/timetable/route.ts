import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Timetable from "@/models/Timetable";
import { getUserIdFromCookie } from "@/functions/User";
import Lecturer from "@/models/Lecturer";
import Semester from "@/models/Semester";
import Course from "@/models/Course";

export async function GET(request: NextRequest) {
  try {
    await connect();

    const currentUserId = getUserIdFromCookie(request);
    const lecturer = await Lecturer.findOne({ userId: currentUserId }).populate(
      "department",
    );
    if (!lecturer) throw new Error("Cannot find lecturer");

    const activeSemester = await Semester.findOne({ isActive: true });
    if (!activeSemester) throw new Error("No active semester");

    const timetables = await Promise.all(
      Array.from({ length: (lecturer.department.maxLevels || 100) / 100 }).map(
        async (_, i) => {
          const level = (i + 1) * 100;
          const timetable = await Timetable.findOne({
            department: { $in: [lecturer.department._id] },
            semester: activeSemester._id,
            level,
          }).populate({
            path: "entries.course",
            populate: {
              path: "lecturer",
              populate: "userId",
            },
          });
          return {
            level,
            timetable: timetable ? timetable : null,
          };
        },
      ),
    );

    return NextResponse.json({
      message: "Timetables found",
      timetables,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message },
      { status: 400 },
    );
  }
}
