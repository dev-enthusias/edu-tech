import "@/models/Semester";
import "@/models/Course";
import "@/models/Department";
import mongoose, { Schema, Model, Document } from "mongoose";

type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

type TimeSlot = string;

interface ITimetableEntry {
  course: Schema.Types.ObjectId;
  day: DayOfWeek;
  timeSlot: TimeSlot;
}

interface ITimetable extends Document {
  department: Schema.Types.ObjectId[];
  semester: Schema.Types.ObjectId;
  level: number;
  entries: ITimetableEntry[];
}

const TimetableSchema = new Schema<ITimetable>(
  {
    department: [
      {
        type: Schema.Types.ObjectId,
        ref: "Department",
        required: true,
      },
    ],
    semester: {
      type: Schema.Types.ObjectId,
      ref: "Semester",
      required: true,
    },
    level: {
      type: Number,

      required: true,
    },
    entries: {
      type: [
        {
          course: {
            type: Schema.Types.ObjectId,
            ref: "Course",
            required: true,
          },
          semester: {
            type: Schema.Types.ObjectId,
            ref: "Semester",
            required: true,
          },
          level: {
            type: Number,
            required: true,
          },
          day: {
            type: String,
            required: true,
            enum: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
          },
          timeSlot: {
            type: String,
            required: true,
          },
        },
      ],
      index: true,
    },
  },
  { timestamps: true },
);

export default (mongoose.models.Timetable as Model<ITimetable>) ||
  mongoose.model<ITimetable>("Timetable", TimetableSchema);
