import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/create-author";
import {
  CreateAuthorFormError,
  createAuthor,
} from "../forms/createAuthor";

export async function action({ request }: Route.ActionArgs) {
  try {
    const authorId = await createAuthor(await request.formData());
    return redirect(`/catalog/authors/${authorId}`);
  } catch (error) {
    if (error instanceof CreateAuthorFormError) {
      return { error: error.message };
    }

    console.error("Create author action error:", error);
    throw new Response("Failed to create author", { status: 500 });
  }
}

export default function CreateAuthorPage() {
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <div className="text-center">
        <h1>Create Author</h1>
      </div>

      <div className="card" style={{ maxWidth: "60em", margin: "0 auto" }}>
        <div className="card-body">
          {actionData?.error && (
            <div className="alert alert-danger" role="alert">
              {actionData.error}
            </div>
          )}

          <Form method="post">
            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="first_name">
                First name
              </label>
              <input
                className="form-control"
                id="first_name"
                maxLength={100}
                name="first_name"
                required
              />
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="family_name">
                Family name
              </label>
              <input
                className="form-control"
                id="family_name"
                maxLength={100}
                name="family_name"
                required
              />
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="date_of_birth">
                Date of birth
              </label>
              <input
                className="form-control"
                id="date_of_birth"
                name="date_of_birth"
                type="date"
              />
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="date_of_death">
                Date of death
              </label>
              <input
                className="form-control"
                id="date_of_death"
                name="date_of_death"
                type="date"
              />
            </div>

            <div className="create-book-form-actions">
              <button type="submit" className="btn btn-primary">
                Create Author
              </button>
              <Link to="/authors" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
