import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/create-genre";
import {
  CreateGenreFormError,
  createGenre,
} from "../forms/createGenre";

export async function action({ request }: Route.ActionArgs) {
  try {
    const genreId = await createGenre(await request.formData());
    return redirect(`/catalog/genres/${genreId}`);
  } catch (error) {
    if (error instanceof CreateGenreFormError) {
      return { error: error.message };
    }

    console.error("Create genre action error:", error);
    throw new Response("Failed to create genre", { status: 500 });
  }
}

export default function CreateGenrePage() {
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <div className="text-center">
        <h1>Create Genre</h1>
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
              <label className="form-label" htmlFor="name">
                Name
              </label>
              <input
                className="form-control"
                id="name"
                name="name"
                required
              />
            </div>

            <div className="create-book-form-actions">
              <button type="submit" className="btn btn-primary">
                Create Genre
              </button>
              <Link to="/genres" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
