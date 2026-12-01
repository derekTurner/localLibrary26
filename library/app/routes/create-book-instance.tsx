import { Form, Link, redirect, useActionData } from "react-router";
import type { Route } from "./+types/create-book-instance";
import {
  CreateBookInstanceFormError,
  createBookInstance,
} from "../forms/createBookInstance";
import { loadBooks } from "./books.server";

const statuses = ["Available", "Maintenance", "Loaned", "Reserved"] as const;

export async function loader() {
  const books = await loadBooks();
  return {
    books: books.map(({ _id, title }) => ({ _id, title })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  try {
    const instanceId = await createBookInstance(await request.formData());
    return redirect(`/catalog/instances/${instanceId}`);
  } catch (error) {
    if (error instanceof CreateBookInstanceFormError) {
      return { error: error.message };
    }

    console.error("Create book instance action error:", error);
    throw new Response("Failed to create book instance", { status: 500 });
  }
}

export default function CreateBookInstancePage({
  loaderData,
}: Route.ComponentProps) {
  const actionData = useActionData<typeof action>();
  const { books } = loaderData;

  return (
    <div>
      <div className="text-center">
        <h1>Create Book Instance</h1>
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
              Create a book before adding a book instance.
            </div>
          )}

          <Form method="post">
            <div className="mb-3 create-book-field">
              <label className="form-label" htmlFor="book">
                Book
              </label>
              <select
                className="form-select"
                defaultValue=""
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
                defaultValue="Maintenance"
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
                Create Book Instance
              </button>
              <Link to="/instances" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
}
