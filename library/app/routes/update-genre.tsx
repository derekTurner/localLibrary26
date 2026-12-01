import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/update-genre";
import { UpdateGenreFormError, updateGenre } from "../forms/updateGenre";
import { loadGenreForUpdate } from "./catalog.genres.genreid.server";

export async function loader({ params }: Route.LoaderArgs) {
  const genre = await loadGenreForUpdate(params.genreid);
  if (!genre) {
    throw new Response("Genre not found", { status: 404 });
  }
  return { genre };
}

export async function action({ request, params }: Route.ActionArgs) {
  try {
    const genreId = await updateGenre(params.genreid, await request.formData());
    if (!genreId) {
      throw new Response("Genre not found", { status: 404 });
    }
    return redirect(`/catalog/genres/${genreId}`);
  } catch (error) {
    if (error instanceof UpdateGenreFormError) {
      return { error: error.message };
    }
    if (error instanceof Response) {
      throw error;
    }

    console.error("Update genre action error:", error);
    throw new Response("Failed to update genre", { status: 500 });
  }
}

export default function UpdateGenrePage({ loaderData }: Route.ComponentProps) {
  const { genre } = loaderData;
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <div className="text-center">
        <h1>Update Genre</h1>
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
                defaultValue={genre.name}
                id="name"
                name="name"
                required
              />
            </div>

            <div className="create-book-form-actions">
              <button type="submit" className="btn btn-primary">
                Save Genre
              </button>
              <Link
                to={`/catalog/genres/${genre._id}`}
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
