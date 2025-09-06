import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    // Extract the needed details from the request body.
    // Expected data: meetingID, attendeePW, and fullName of the student
    const { meetingID, attendeePW, fullName } = await req.json();

    // Ensure you have your BBB API URL and secret from your environment variables
    const apiUrl = process.env.LIVE_API_URL; // e.g., "https://z1academy.com/live/api/"
    const apiSecret = process.env.LIVE_API_SECRET; // e.g., "1234567890"

    if (!apiUrl || !apiSecret)
      throw new Error("Live API configuration is missing.");

    // -------------------------------
    // Step: Generate the join URL for the student
    // -------------------------------
    // The join API endpoint requires the meetingID, fullName, and password (attendeePW for students)
    const joinParams = `meetingID=${encodeURIComponent(meetingID)}&fullName=${encodeURIComponent(fullName)}&password=${encodeURIComponent(attendeePW)}`;

    // Generate the checksum. The string is: "join" + joinParams + secret.
    const joinChecksumStr = `join${joinParams}${apiSecret}`;
    const joinChecksum = crypto
      .createHash("sha1")
      .update(joinChecksumStr)
      .digest("hex");

    // Build the full join URL.
    const joinUrl = `${apiUrl}join?${joinParams}&checksum=${joinChecksum}`;

    // Return the join URL to the front-end.
    return NextResponse.json({ joinUrl });
  } catch (error) {
    return NextResponse.json(
      { message: (error as Error).message, error },
      { status: 400 },
    );
  }
}
