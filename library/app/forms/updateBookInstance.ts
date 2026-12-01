import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "../db";
import Book from "../models/book";
import BookInstance from "../models/bookinstance";

export class UpdateBookInstanceFormError extends Error {}

const BOOK_INSTANCE_STATUSES = [
  "Available",
  "Maintenance",
  "Loaned",
  "Reserved",
] as const;

type BookInstanceStatus = (typeof BOOK_INSTANCE_STATUSES)[number];

function isBookInstanceStatus(value: string): value is BookInstanceStatus {
  return BOOK_INSTANCE_STATUSES.some((status) => status === value);
}

function getRequiredText(
  formData: FormData,
  field: string,
  label: string,
): string {
  const value = formData.get(field);
  if (typeof value !== "string" || !value.trim()) {
    throw new UpdateBookInstanceFormError(`${label} is required.`);
  }
  return value.trim();
}

function getStatus(value: string): BookInstanceStatus {
  if (!isBookInstanceStatus(value)) {
    throw new UpdateBookInstanceFormError("Select a valid status.");
  }
  return value;
}

function getOptionalDueDate(formData: FormData): Date | undefined {
  const value = formData.get("due_back");
  if (value === null || value === "") {
    return undefined;
  }
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new UpdateBookInstanceFormError("Enter a valid due back date.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new UpdateBookInstanceFormError("Enter a valid due back date.");
  }
  return date;
}

export async function updateBookInstance(
  instanceId: string,
  formData: FormData,
): Promise<string | null> {
  if (!isObjectIdOrHexString(instanceId)) {
    return null;
  }

  const bookId = getRequiredText(formData, "book", "Book");
  const imprint = getRequiredText(formData, "imprint", "Imprint");
  const status = getStatus(getRequiredText(formData, "status", "Status"));
  const dueBack = getOptionalDueDate(formData);

  if (!isObjectIdOrHexString(bookId)) {
    throw new UpdateBookInstanceFormError("Select a valid book.");
  }

  await connectDB();

  const book = await Book.findById(bookId).select("_id").exec();
  if (!book) {
    throw new UpdateBookInstanceFormError("The selected book was not found.");
  }

  const updatedInstance = await BookInstance.findByIdAndUpdate(
    instanceId,
    {
      $set: {
        book: bookId,
        imprint,
        status,
        ...(dueBack && { due_back: dueBack }),
      },
      $unset: {
        ...(!dueBack && { due_back: 1 }),
      },
    },
    { new: true, runValidators: true },
  ).exec();

  return updatedInstance?._id.toString() ?? null;
}
