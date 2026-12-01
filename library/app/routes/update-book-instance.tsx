import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/update-book-instance";
import {
  UpdateBookInstanceFormError,
  updateBookInstance,
} from "../forms/updateBookInstance";
import { loadBookInstanceForUpdate } from "./catalog.instances.instanceid.server";
import { loadBooks } from "./books.server";

const statuses = ["Available", "Maintenance", "Loaned", "Reserved"] as const;

export async function loader({ params }: Route.LoaderArgs) {
  const [instance, books] = await Promise.all([
    loadBookInstanceForUpdate(params.instanceid),
    loadBooks(),
  ]);

  if (!instance) {
    throw new Response("Book instance not found", { status: 404 });
  }

  return {
    instance,
    books: books.map(({ _id, title }) => ({ _id, title })),
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  try {
    const instanceId = await updateBookInstance(
      params.instanceid,
      await request.formData(),
    );
    if (!instanceId) {
      throw new Response("Book instance not found", { status: 404 });
    }
    return redirect(`/catalog/instances/${instanceId}`);
  } catch (error) {
    if (error instanceof UpdateBookInstanceFormError) {
      return { error: error.message };
    }
    if (error instanceof Response) {
      throw error;
    }

    console.error("Update book instance action error:", error);
    throw new Response("Failed to update book instance", { status: 500 });
  }
}

export default function UpdateBookInstancePage({
  loaderData,
}: Route.ComponentProps) {
  const { instance, books } = loaderData;
  const actionData = useActionData<typeof action>();

  return (
    <div>
      <div className="text-center">
        <h1>Update Book Instance</h1>
      </div>

      <div className="card" style={{ maxWidth: "60em", margin: "0 auto" }}>
        <div className="card-body">
          {actionData?.error && (
            <div className="alert alert-danger" role="alert">
              {actionData.error}
            </div>
          )}

          {books.length === 0 && (
            <div className="alert alert-info" role="status">
              Create a book before updating a book instance.
            </div>
          )}

          <Form method="post">
            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="book">
                Book
              </label>
              <select
                className="form-select"
                defaultValue={instance.bookId}
                id="book"
                name="book"
                required
              >
                <option disabled value="">
                  Select a book
                </option>
                {books.map((book) => (
                  <option key={book._id} value={book._id}>
                    {book.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="imprint">
                Imprint
              </label>
              <input
                className="form-control"
                defaultValue={instance.imprint}
                id="imprint"
                name="imprint"
                required
              />
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="status">
                Status
              </label>
              <select
                className="form-select"
                defaultValue={instance.status}
                id="status"
                name="status"
                required
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="due_back">
                Due back (optional)
              </label>
              <input
                className="form-control"
                defaultValue={instance.due_back}
                id="due_back"
                name="due_back"
                type="date"
              />
            </div>

            <div className="create-book-form-actions">
              <button
                className="btn btn-primary"
                disabled={books.length === 0}
                type="submit"
              >
                Save Book Instance
              </button>
              <Link
                to={`/catalog/instances/${instance._id}`}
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
