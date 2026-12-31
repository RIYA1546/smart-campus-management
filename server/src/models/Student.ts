
import mongoose, { Schema, Document } from "mongoose";

export interface IStudent extends Document {
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  semester: number;
  gender: string;
  address: string;
  status: string;
  admissionDate: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    phone: {
      type: String,
      required: true
    },

    rollNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    department: {
      type: String,
      required: true
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      required: true
    },

    address: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },

    admissionDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<IStudent>(
  "Student",
  StudentSchema
);
