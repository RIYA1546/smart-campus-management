import mongoose, { Document, Schema } from "mongoose";

export interface IAttendance extends Document {
  personId: mongoose.Types.ObjectId;
  personType: "Student" | "Faculty";
  date: string;
  status: "Present" | "Absent" | "Late" | "Leave";
  remarks: string;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    personId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "personType",
    },
    personType: {
      type: String,
      required: true,
      enum: ["Student", "Faculty"],
    },
    date: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["Present", "Absent", "Late", "Leave"],
      default: "Present",
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Prevent duplicate attendance for one person on one date
attendanceSchema.index(
  { personId: 1, personType: 1, date: 1 },
  { unique: true }
);

export default mongoose.model<IAttendance>(
  "Attendance",
  attendanceSchema
);