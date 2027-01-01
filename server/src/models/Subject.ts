import mongoose, { Document, Schema } from "mongoose";

export interface ISubject extends Document {
  subjectName: string;
  subjectCode: string;
  course: mongoose.Types.ObjectId;
  semester: number;
  credits: number;
  description: string;
  status: "Active" | "Inactive";
}

const subjectSchema = new Schema<ISubject>(
  {
    subjectName: { type: String, required: true, trim: true },
    subjectCode: { type: String, required: true, unique: true, trim: true },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    semester: { type: Number, required: true, min: 1 },
    credits: { type: Number, required: true, min: 1 },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

export default mongoose.model<ISubject>("Subject", subjectSchema);