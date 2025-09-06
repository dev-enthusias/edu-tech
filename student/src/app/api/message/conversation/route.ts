import { getUserIdFromCookie } from "@/functions/User";
import { connect } from "@/lib/database";
import Message from "@/models/Message";
import User from "@/models/User";
import { User as IUser } from "@/types/User";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    await connect();
    const userId = getUserIdFromCookie(request);

    const sentTo: string[] = await Message.distinct("receiver", {
      sender: userId,
    });

    const receivedFrom: string[] = await Message.distinct("sender", {
      receiver: userId,
    });

    const participantIds = Array.from(new Set([...sentTo, ...receivedFrom]));

    const participants: IUser[] = await User.find({
      _id: { $in: participantIds.filter((id) => id !== userId) },
    });

    const conversations = await Promise.all(
      participantIds.map(async (pid) => {
        const lastMessage = await Message.findOne({
          $or: [
            { sender: userId, receiver: pid },
            { sender: pid, receiver: userId },
          ],
        })
          .sort({ createdAt: -1 })
          .limit(1)
          .populate("sender")
          .populate("receiver");

        const participant = participants.find(
          (u) => u._id.toString() === pid.toString(),
        );

        return {
          participant: participant!,
          lastMessage: lastMessage.content ?? null,
        };
      }),
    );

    return NextResponse.json({
      messages: "Conversations found",
      conversations,
    });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
