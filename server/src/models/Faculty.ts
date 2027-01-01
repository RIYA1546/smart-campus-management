import mongoose, { Document, Schema } from "mongoose";

export interface IFaculty extends Document {
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  department: string;
  designation: string;
  qualification: string;
  experience: number;
  gender: string;
  address: string;
  status: "Active" | "Inactive";
}

const facultySchema = new Schema<IFaculty>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    department: {
      type: String,
      required: true,
    },
    designation: {
      type: String,
      required: true,
    },
    qualification: {
      type: String,
      required: true,
    },
    experience: {
      type: Number,
      default: 0,
    },
    gender: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IFaculty>("Faculty", facultySchema);