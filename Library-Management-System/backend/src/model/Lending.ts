import mongoose, { Schema } from "mongoose";

const lendingSchema = new Schema({
    readerId: {
        type: Schema.Types.ObjectId,
        ref: "readers",
        required: [true, "ReaderId is required"]
    },
    bookId: {
        type: Schema.Types.ObjectId,
        ref: "books",
        required: [true, "BookId is required"]
    },
    lendDate: {
        type: Date,
        default: Date.now
    },
    dueDate: {
        type: Date,
        required: [true, "DueDate is required"]
    },
    status: {
        type: String,
        string: ["borrowed", "returned"],
        default: "borrowed"
    },
    returnedDate: {
        type: Date
    }
}, { timestamps: true });

export const LendingModel = mongoose.model("lendings", lendingSchema);
