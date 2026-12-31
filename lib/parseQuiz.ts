// The shape one question must have
export type Question = {
  question: string;
  choices: string[];
  answerIndex: number;
};

// Turns the model's text into questions, or throws if anything is off
export function parseQuiz(content: string): Question[] {
  // Some models wrap JSON in code fences, so keep only the { ... } part
  const json = content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);

  // Throws if the text isn't valid JSON
  const data = JSON.parse(json);

  if (!Array.isArray(data.questions) || data.questions.length === 0) {
    throw new Error("No questions in reply");
  }

  for (const q of data.questions) {
    // Valid JSON can still have missing or wrong fields, so check each one
    const ok =
      typeof q?.question === "string" &&
      Array.isArray(q.choices) &&
      q.choices.length === 4 &&
      q.choices.every((c: unknown) => typeof c === "string") &&
      Number.isInteger(q.answerIndex) &&
      q.answerIndex >= 0 &&
      q.answerIndex <= 3;

    if (!ok) throw new Error("Badly formed question");
  }

  return data.questions;
}