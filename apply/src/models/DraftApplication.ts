import "@/models/User";
import "@/models/Campus";
import "@/models/Department";
import "@/models/Transaction";
import mongoose, { Document, Schema } from "mongoose";

interface IDraftApplication extends Document {
  userId: Schema.Types.ObjectId;
  campus: Schema.Types.ObjectId;
  program: Schema.Types.ObjectId;
  dateOfBirth: Date;
  stateOfOrigin: string;
  lga: string;
  contactAddress: string;
  nextOfKin: string;
  nextOfKinPhone: string;
  // jambScore: string;
  secondaryResults: {
    examType: string;
    examNumber: string;
    examYear: string;
    subjects: {
      subject: string;
      grade: string;
    }[];
  }[];
  documents: {
    url: string;
    fileType: string;
    description: string;
  }[];
  termsAccepted: boolean;
  transaction: Schema.Types.ObjectId;
  acceptanceFee: {
    transaction: Schema.Types.ObjectId;
    paidOn: Date;
    deadline: Date;
  };
  status: "Pending" | "Accepted" | "Rejected";
}

const DraftApplicationSchema = new Schema<IDraftApplication>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    campus: {
      type: Schema.Types.ObjectId,
      ref: "Campus",
      required: true,
    },
    program: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    stateOfOrigin: {
      type: String,
      required: true,
    },
    lga: {
      type: String,
      required: true,
    },
    contactAddress: {
      type: String,
      required: true,
    },
    nextOfKin: {
      type: String,
      required: true,
    },
    nextOfKinPhone: {
      type: String,
      required: true,
    },
    // jambScore: {
    //   type: String,
    //   required: true,
    // },
    secondaryResults: [
      {
        examType: {
          type: String,
          required: true,
        },
        examNumber: {
          type: String,
          required: true,
        },
        examYear: {
          type: String,
          required: true,
        },
        subjects: [
          {
            subject: {
              type: String,
              required: true,
            },
            grade: {
              type: String,
              required: true,
            },
          },
        ],
      },
    ],
    documents: [
      {
        url: {
          type: String,
          required: true,
        },
        fileType: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
      },
    ],
    termsAccepted: Boolean,
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Transaction",
      required: true,
    },
    acceptanceFee: {
      transaction: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Transaction",
      },
      paidOn: Date,
      deadline: Date,
    },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true },
);

export default mongoose.models.DraftApplication ||
  mongoose.model<IDraftApplication>("DraftApplication", DraftApplicationSchema);
