// File: app/api/bbb/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export async function POST(request: NextRequest) {
  try {
    // Extract meeting details from the request body.
    // You might send these from the front-end when the teacher clicks "Start Meeting"
    const { meetingName, meetingID, moderatorPW, attendeePW, fullName } =
      await request.json();
    if (!meetingName || !meetingID || !moderatorPW || !attendeePW || !fullName)
      throw new Error("Missing required meeting details");

    // Ensure you have your BBB API URL and secret from your environment variables
    const apiUrl = process.env.LIVE_API_URL; // e.g., "https://z1academy.com/bigbluebutton/api/"
    const apiSecret = process.env.LIVE_API_SECRET; // e.g., "1234567890"

    if (!apiUrl || !apiSecret)
      throw new Error("Live API configuration is missing.");

    const params = `name=${encodeURIComponent(meetingName)}&meetingID=${encodeURIComponent(meetingID)}&attendeePW=${encodeURIComponent(attendeePW)}&moderatorPW=${encodeURIComponent(moderatorPW)}`;

    // Compute the checksum. The string to hash is: method + queryString + secret
    const checksumStr = `create${params}${apiSecret}`;
    const checksum = crypto
      .createHash("sha1")
      .update(checksumStr)
      .digest("hex");

    // Full URL to create the meeting
    const createUrl = `${apiUrl}create?${params}&checksum=${checksum}`;

    // Call BBB API to create the meeting
    const bbbResponse = await fetch(createUrl);
    const bbbData = await bbbResponse.text(); // BBB returns XML

    // Check if the response XML contains a SUCCESS message
    if (!bbbData.includes("<returncode>SUCCESS</returncode>"))
      throw new Error("Failed to create meeting");

    // -------------------------------
    // Step 2: Generate the join URL for the teacher
    // -------------------------------
    // To join, BBB requires the meetingID, fullName, password, and a checksum.
    // For a teacher, you will use the moderator password.
    const joinParams = `meetingID=${encodeURIComponent(meetingID)}&fullName=${encodeURIComponent(fullName)}&password=${encodeURIComponent(moderatorPW)}&duration=60`;
    const joinChecksumStr = `join${joinParams}${apiSecret}`;
    const joinChecksum = crypto
      .createHash("sha1")
      .update(joinChecksumStr)
      .digest("hex");

    const joinUrl = `${apiUrl}join?${joinParams}&checksum=${joinChecksum}`;

    // Return the join URL to the front-end so that the teacher can be redirected.
    return NextResponse.json({ joinUrl });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 },
    );
  }
}
