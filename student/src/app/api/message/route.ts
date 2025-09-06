import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Message from "@/models/Message";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);
    const participantId = request.nextUrl.searchParams.get("participantId");
    if (!participantId) throw new Error("Missing required fields");

    const messages = await Message.find({
      $or: [
        { $and: [{ sender: userId }, { receiver: participantId }] },
        {
          $and: [{ sender: participantId }, { receiver: userId }],
        },
      ],
    })
      .populate("sender")
      .populate("receiver");

    return NextResponse.json({ messages });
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

    const userId = getUserIdFromCookie(request);
    const { content, participantId } = await request.json();

    if (!content || !participantId) throw new Error("Missing required fields");

    const message = await Message.create({
      sender: userId,
      receiver: participantId,
      content,
    });
    if (!message) throw new Error("Cannot send message");
    return NextResponse.json({ message });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
