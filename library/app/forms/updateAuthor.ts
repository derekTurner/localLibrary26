import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "../db";
import Author from "../models/author";

export class UpdateAuthorFormError extends Error {}

function getRequiredText(formData: FormData, field: string): string {
  const value = formData.get(field);
  if (typeof value !== "string" || !value.trim()) {
    throw new UpdateAuthorFormError(`${field.replace("_", " ")} is required.`);
  }

  const text = value.trim();
  if (text.length > 100) {
    throw new UpdateAuthorFormError(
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
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new UpdateAuthorFormError(
      `Enter a valid ${field.replaceAll("_", " ")}.`,
    );
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new UpdateAuthorFormError(
      `Enter a valid ${field.replaceAll("_", " ")}.`,
    );
  }
  return date;
}

export async function updateAuthor(
  authorId: string,
  formData: FormData,
): Promise<string | null> {
  if (!isObjectIdOrHexString(authorId)) {
    return null;
  }

  const firstName = getRequiredText(formData, "first_name");
  const familyName = getRequiredText(formData, "family_name");
  const dateOfBirth = getOptionalDate(formData, "date_of_birth");
  const dateOfDeath = getOptionalDate(formData, "date_of_death");

  await connectDB();

  const updatedAuthor = await Author.findByIdAndUpdate(
    authorId,
    {
      $set: {
        first_name: firstName,
        family_name: familyName,
        ...(dateOfBirth && { date_of_birth: dateOfBirth }),
        ...(dateOfDeath && { date_of_death: dateOfDeath }),
      },
      $unset: {
        ...(!dateOfBirth && { date_of_birth: 1 }),
        ...(!dateOfDeath && { date_of_death: 1 }),
      },
    },
    { new: true, runValidators: true },
  ).exec();

  return updatedAuthor?._id.toString() ?? null;
}
