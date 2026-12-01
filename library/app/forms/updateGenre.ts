import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "../db";
import Genre from "../models/genre";

export class UpdateGenreFormError extends Error {}

function getRequiredName(formData: FormData): string {
  const value = formData.get("name");
  if (typeof value !== "string" || !value.trim()) {
    throw new UpdateGenreFormError("Name is required.");
  }
  return value.trim();
}

export async function updateGenre(
  genreId: string,
  formData: FormData,
): Promise<string | null> {
  if (!isObjectIdOrHexString(genreId)) {
    return null;
  }

  const name = getRequiredName(formData);

  await connectDB();

  const updatedGenre = await Genre.findByIdAndUpdate(
    genreId,
    { $set: { name } },
    { new: true, runValidators: true },
  ).exec();

  return updatedGenre?._id.toString() ?? null;
}
