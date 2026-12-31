"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { generateQuiz } from "@/lib/generateQuiz";

export async function addDocument(formData: FormData) {
  // Prepare form data
  const subjectId = Number(formData.get("subject_id"));
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");

  // Server side checks: stop invalid id and blank title
  if (!Number.isInteger(subjectId) || !title) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("documents")
    .insert({ subject_id: subjectId, title, content });

  // Catch error returned by supabase
  if (error) throw new Error(error.message);

  // Reload data o the new note appears
  revalidatePath(`/subjects/${subjectId}`);
}

export async function deleteDocument(formData: FormData) {
  const id = formData.get("id");
  const subjectId = formData.get("subject_id");

  const supabase = await createClient();
  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("subject_id", subjectId);

  if (error) throw new Error(error.message);

  revalidatePath(`/subjects/${subjectId}`);
}

export async function updateDocument(formData: FormData) {
  // Prepare form data
  const id = formData.get("id");
  const subjectId = Number(formData.get("subject_id"));
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "");

  // Server side checks: stop invalid id and blank title
  if (!Number.isInteger(subjectId) || !title) return;

  const supabase = await createClient();

  const { error } = await supabase
    .from("documents")
    .update({ title, content })
    .eq("id", id)
    .eq("subject_id", subjectId);

  if (error) throw new Error(error.message);

  revalidatePath(`/subjects/${subjectId}`);
}

export async function createQuiz(formData: FormData) {
  const documentId = Number(formData.get("document_id"));
  const supabase = await createClient();

  // Retrieve data
  const { data: doc, error } = await supabase
    .from("documents")
    .select("title, content")
    .eq("id", documentId)
    .single();

  if (error) throw new Error("Note not found");

  if (doc.content.length < 200) {
    throw new Error("Note is too short for a quiz");
  }

  // Generate quiz
  const { model, questions } = await generateQuiz(doc.content);

  // Save generated quiz
  const { data: quiz, error: quizError } = await supabase
    .from("quizzes")
    .insert({ document_id: documentId, model })
    .select("id")
    .single();

  if (quizError) throw new Error(quizError.message);

  console.log("Saved quiz", quiz.id);

  // Saved generated questions
  const rows = questions.map((q) => ({
    quiz_id: quiz.id,
    question: q.question,
    choices: q.choices,
    answer_index: q.answerIndex,
  }));

  const { error: questionError } = await supabase
    .from("questions")
    .insert(rows);

  if (questionError) throw new Error(questionError.message);
}
