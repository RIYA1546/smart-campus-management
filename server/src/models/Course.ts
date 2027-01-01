import mongoose, { Document, Schema } from "mongoose";

export interface ICourse extends Document {
  courseName: string;
  courseCode: string;
  department: string;
  duration: number;
  totalSemesters: number;
  description: string;
  status: "Active" | "Inactive";
}

const courseSchema = new Schema<ICourse>(
  {
    courseName: { type: String, required: true, trim: true },
    courseCode: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true },
    duration: { type: Number, required: true, min: 1 },
    totalSemesters: { type: Number, required: true, min: 1 },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

export default mongoose.model<ICourse>("Course", courseSchema);