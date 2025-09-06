import mongoose from "mongoose";

const OTPSchema = new mongoose.Schema(
  {
    admission: {
      type: Number,
      required: true,
    },
    finance: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.OTP || mongoose.model("OTP", OTPSchema);
