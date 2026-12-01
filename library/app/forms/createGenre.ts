import { connectDB } from "../db";
import Genre from "../models/genre";

export class CreateGenreFormError extends Error {}

function getRequiredName(formData: FormData): string {
  const value = formData.get("name");
  if (typeof value !== "string" || !value.trim()) {
    throw new CreateGenreFormError("Name is required.");
  }
  return value.trim();
}

export async function createGenre(formData: FormData): Promise<string> {
  const name = getRequiredName(formData);

  await connectDB();

  const genre = await Genre.create({ name });
  return genre._id.toString();
}
