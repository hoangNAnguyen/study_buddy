import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { io } from "next/cache";
import {
  addDocument,
  deleteDocument,
  updateDocument,
  createQuiz,
} from "./action";

// Page layout
export default function SubjectPage(props: PageProps<"/subjects/[id]">) {
  return (
    <main>
      <Link href="/subjects">All Subjects</Link>
      <Suspense fallback={<p>Loading...</p>}>
        <Documents params={props.params} />
      </Suspense>
    </main>
  );
}

// Load the data
async function Documents({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound(); // Checks for digit

  await io();
  const supabase = await createClient();

  // Retrieves data from database
  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("name")
    .eq("id", Number(id))
    .maybeSingle();

  // Error handling
  if (subjectError) throw new Error(subjectError.message);
  if (!subject) notFound();

  const { data: documents, error } = await supabase
    .from("documents")
    .select("id, title, content")
    .eq("subject_id", Number(id))
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  // Showing the result
  return (
    <>
      <h1>{subject.name}</h1>
      <form action={addDocument}>
        <input type="hidden" name="subject_id" value={id} />
        <input name="title" placeholder="Title" required />
        <textarea
          name="content"
          placeholder="Paste your notes here"
          rows={10}
        />
        <button type="submit">Add note</button>
      </form>
      {documents.length === 0 ? (
        <p>No documents yet.</p>
      ) : (
        <ul>
          {documents.map((doc) => (
            <li key={doc.id}>
              <h2>{doc.title}</h2>
              <p>{doc.content}</p>
              <form action={deleteDocument}>
                <input type="hidden" name="id" value={doc.id}></input>
                <input type="hidden" name="subject_id" value={id}></input>
                <button type="submit">Delete</button>
              </form>
              <details>
                <summary>Edit</summary>
                <form action={updateDocument}>
                  <input type="hidden" name="id" value={doc.id}></input>
                  <input type="hidden" name="subject_id" value={id}></input>
                  <input name="title" defaultValue={doc.title} required />
                  <textarea
                    name="content"
                    defaultValue={doc.content}
                    rows={10}
                  />
                  <button type="submit">Save</button>
                </form>
              </details>
              {/* The hidden input sends this note's id to the action */}
              <form action={createQuiz}>
                <input type="hidden" name="document_id" value={doc.id} />
                <button type="submit">Generate quiz</button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
