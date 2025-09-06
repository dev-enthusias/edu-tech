import { NextRequest, NextResponse } from "next/server";
import { connect } from "@/lib/database";
import Book from "@/models/Book";
import { getUserIdFromCookie } from "@/functions/User";
import Student from "@/models/Student";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const bookId = request.nextUrl.searchParams.get("bookId");
    if (bookId) {
      const book = await Book.findById(bookId)
        .populate("department")
        .populate("requestedBy");
      if (!book) throw new Error("Book not found");
      return NextResponse.json({ message: "Book found", book });
    }
    const currentUserId = getUserIdFromCookie(request);
    const student = await Student.findOne({ userId: currentUserId });
    if (!student) throw new Error("Cannot find student");
    const books = await Book.find({
      department: student.department,
      publishedStatus: "published",
    })
      .populate("department")
      .populate("requestedBy");
    return NextResponse.json({ message: "Books found", books });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
