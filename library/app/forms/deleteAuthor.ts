import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "../db";
import Author from "../models/author";
import Book from "../models/book";

export type DeleteAuthorResult = "deleted" | "has-books" | "not-found";

export async function deleteAuthor(
  authorId: string,
): Promise<DeleteAuthorResult> {
  if (!isObjectIdOrHexString(authorId)) {
    return "not-found";
  }

  await connectDB();

  const author = await Author.findById(authorId).select("_id").exec();
  if (!author) {
    return "not-found";
  }

  const book = await Book.findOne()
    .where("author")
    .equals(authorId)
    .select("_id")
    .exec();
  if (book) {
    return "has-books";
  }

  const deletedAuthor = await Author.findByIdAndDelete(authorId).exec();
  return deletedAuthor ? "deleted" : "not-found";
}
