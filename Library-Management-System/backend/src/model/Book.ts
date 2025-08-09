import mongoose from "mongoose";

type Book = {
    title: string;
    author: string;
    isbn: string;
    genre: string;
    publishedYear: string;
    image: string;
    availableCopies: number;
};

const bookSchema = new mongoose.Schema<Book>({
    title: {
        type: String,
        required: [true, "Title is required"],
        trim: true,
        minlength: 1
    },
    author: {
        type: String,
        required: [true, "Author is required"],
        trim: true,
        minlength: 2
    },
    isbn: {
        type: String,
        required: [true, "Isbn is required"],
        unique: true,
        trim: true
    },
    genre: {
        type: String,
        required: [true, "Genre is required"]
    },
    publishedYear:{
        type: String,
        required: [true, "PublishedYear is required"]
    },
    image: {
        type: String,
        required: false
    },
    availableCopies: {
        type: Number,
        required: [true, "AvailableCopies is required"],
        min: 0
    },

}, { timestamps: true });

export const BookModel = mongoose.model("books", bookSchema);
