import { Request, Response, NextFunction } from "express";
import { ReaderModel } from "../model/Reader";

// Get all readers
const getAllReaders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const readers = await ReaderModel.find();
    res.status(200).json({
      success: true,
      data: { readers },
      message: "Readers fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get reader by ID
const getReaderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const reader = await ReaderModel.findById(id);

    if (!reader) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reader not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { reader },
      message: "Reader fetched successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Create a new reader
const createReader = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, phone, address, membershipDate, membershipStatus } = req.body;

    // Check if reader with email already exists
    const existingReader = await ReaderModel.findOne({ email });
    if (existingReader) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "Reader with this email already exists",
      });
    }

    const newReader = new ReaderModel({
      name,
      email,
      phone,
      address,
      membershipDate: membershipDate || new Date(),
      membershipStatus: membershipStatus || 'active',
    });

    await newReader.save();

    res.status(201).json({
      success: true,
      data: { reader: newReader },
      message: "Reader created successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Update reader
const updateReader = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const reader = await ReaderModel.findById(id);
    if (!reader) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reader not found",
      });
    }

    // check unique emails
    if (req.body.email && req.body.email !== reader.email) {
      const existingReader = await ReaderModel.findOne({ email: req.body.email });
      if (existingReader) {
        return res.status(400).json({
          success: false,
          data: null,
          message: "Email already in use by another reader",
        });
      }
    }

    const updatedReader = await ReaderModel.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: { reader: updatedReader },
      message: "Reader updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Delete reader
const deleteReader = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const reader = await ReaderModel.findById(id);
    if (!reader) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "Reader not found",
      });
    }

    await ReaderModel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      data: null,
      message: "Reader deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export { getAllReaders, getReaderById, createReader, updateReader, deleteReader };
