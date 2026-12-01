import { connectDB } from "../db";
import Author from "../models/author";

export class CreateAuthorFormError extends Error {}

function getRequiredText(formData: FormData, field: string): string {
  const value = formData.get(field);
  if (typeof value !== "string" || !value.trim()) {
    throw new CreateAuthorFormError(`${field.replace("_", " ")} is required.`);
  }
  const text = value.trim();
  if (text.length > 100) {
    throw new CreateAuthorFormError(
      `${field.replace("_", " ")} must be 100 characters or fewer.`,
    );
  }
  return text;
}

function getOptionalDate(formData: FormData, field: string): Date | undefined {
  const value = formData.get(field);
  if (value === null || value === "") {
    return undefined;
  }
  if (typeof value !== "string") {
    throw new CreateAuthorFormError(
      `Enter a valid ${field.replaceAll("_", " ")}.`,
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new CreateAuthorFormError(
      `Enter a valid ${field.replaceAll("_", " ")}.`,
    );
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new CreateAuthorFormError(
      `Enter a valid ${field.replaceAll("_", " ")}.`,
    );
  }
  return date;
}

export async function createAuthor(formData: FormData): Promise<string> {
  const firstName = getRequiredText(formData, "first_name");
  const familyName = getRequiredText(formData, "family_name");
  const dateOfBirth = getOptionalDate(formData, "date_of_birth");
  const dateOfDeath = getOptionalDate(formData, "date_of_death");

  await connectDB();

  const author = await Author.create({
    first_name: firstName,
    family_name: familyName,
    ...(dateOfBirth && { date_of_birth: dateOfBirth }),
    ...(dateOfDeath && { date_of_death: dateOfDeath }),
  });

  return author._id.toString();
}
