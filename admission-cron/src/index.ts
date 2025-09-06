import cron from "node-cron";
import dotenv from "dotenv";
import Application from "./models/Application";
import User from "./models/User";
import { sendMail } from "./lib/sendMail";
import { connect } from "./lib/database";

dotenv.config();

connect();

async function findMissedAcceptanceDeadline() {
  try {
    const applications = await Application.find({
      status: "Accepted",
      "acceptanceFee.deadline": { $lt: new Date() },
      read: true,
    });

    if (applications.length === 0) {
      console.log("No applications found that missed the acceptance deadline.");
      return;
    }

    console.log(
      `Found ${applications.length} applications that missed the acceptance deadline.`,
    );
    for (const application of applications) {
      const user = await User.findById(application.userId);
      if (!user) {
        console.log(
          `Could not find user for application ID: ${application._id}. Skipping.`,
        );
        continue;
      }

      application.status = "Rejected";
      await application.save();

      console.log(
        `Application ID: ${application._id} for user ${user.fullName} rejected due to missed deadline.`,
      );

      await sendMail({
        to: user.email,
        logo: process.env.NEXT_PUBLIC_SCHOOL_LOGO!,
        subject: `Admission Deadline Missed`,
        intro_text: `Admission Fee Deadline Passed`,
        body_text: `
            <p>Unfortunately, the deadline for paying your acceptance fee for <strong>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</strong> has passed, and your admission has been revoked.</p>
            <p>If you believe this is in error or need further assistance, please contact us at <a href=\"mailto:${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}\">${process.env.NEXT_PUBLIC_SCHOOL_EMAIL}</a>.</p>
            <p>Regards,<br/>Admissions Office<br/>${process.env.NEXT_PUBLIC_SCHOOL_NAME}</p>
            `,
        unsubscribe_url: `${process.env.NEXT_PUBLIC_BASE_URL}/unsubscribe`,
        name: user.fullName,
      });
    }
  } catch (error) {
    console.error(
      "An error occurred during the acceptance deadline check:",
      error,
    );
  }
}

cron.schedule(
  process.env.CRON_SCHEDULE || "* * * * *",
  async () => await findMissedAcceptanceDeadline(),
);
