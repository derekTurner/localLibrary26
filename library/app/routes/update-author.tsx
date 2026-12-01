import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/update-author";
import {
  UpdateAuthorFormError,
  updateAuthor,
} from "../forms/updateAuthor";
import { loadAuthorForUpdate } from "./catalog.authors.authorid.server";

export async function loader({ params }: Route.LoaderArgs) {
  const author = await loadAuthorForUpdate(params.authorid);
  if (!author) {
    throw new Response("Author not found", { status: 404 });
  }
  return { author };
}

export async function action({ request, params }: Route.ActionArgs) {
  try {
    const authorId = await updateAuthor(params.authorid, await request.formData());
    if (!authorId) {
      throw new Response("Author not found", { status: 404 });
    }
    return redirect(`/catalog/authors/${authorId}`);
  } catch (error) {
    if (error instanceof UpdateAuthorFormError) {
      return { error: error.message };
    }
    if (error instanceof Response) {
      throw error;
    }

    console.error("Update author action error:", error);
    throw new Response("Failed to update author", { status: 500 });
  }
}

export default function UpdateAuthorPage({ loaderData }: Route.ComponentProps) {
  const { author } = loaderData;
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <div className="text-center">
        <h1>Update Author</h1>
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
                defaultValue={author.first_name}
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
                defaultValue={author.family_name}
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
                defaultValue={author.date_of_birth}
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
                defaultValue={author.date_of_death}
                id="date_of_death"
                name="date_of_death"
                type="date"
              />
            </div>

            <div className="create-book-form-actions">
              <button type="submit" className="btn btn-primary">
                Save Author
              </button>
              <Link
                to={`/catalog/authors/${author._id}`}
                className="btn btn-secondary"
              >
                Cancel
              </Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
