import mongoose from "mongoose";

type Reader = {
    name: string;
    email: string;
    phone: string;
    address: string;
    membershipDate: Date;
    membershipStatus: 'active' | 'expired' | 'suspended';
};

const readerSchema = new mongoose.Schema<Reader>({
    name: {
        type: String,
        required: [true, "Name is required"],
        minlength: [2, "Name must be at least 2 characters"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: [true, "Reader already registered"],
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, "Invalid email"]
    },
    phone: {
        type: String,
        required: [true, "Phone Number is required"],
        minlength: 10,
        match: [/^\d{10}$/, "Phone Number must be 10 digits"]
    },
    address: {
        type: String,
        required: [true, "Address is required"],
    },
    membershipDate: {
        type: Date,
        default: Date.now
    },
    membershipStatus: {
        type: String,
        enum: ['active', 'expired', 'suspended'],
        default: 'active',
        required: [true, "Membership status is required"]
    }
}, { timestamps: true });

export const ReaderModel = mongoose.model("readers", readerSchema);
