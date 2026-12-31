// Stops this file from being bundled into browser code
import "server-only";
import { parseQuiz, type Question } from "@/lib/parseQuiz";
// Takes a note's text and returns checked questions plus the model used
export async function generateQuiz(note: string) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      // Preferred model first, then the free backup
      models: [process.env.OPENROUTER_MODEL, "openrouter/free"],
      messages: [
        {
          role: "user",
          content: `Write 5 multiple-choice questions using only the note below. Reply with only JSON: {"questions":[{"question":"","choices":["","","",""],"answerIndex":0}]}\n\nNote:\n${note}`,
        },
      ],
    }),
  });

  const data = await res.json();

  // fetch doesn't throw on errors like 429, so check ourselves
  if (!res.ok || !data.choices) {
    throw new Error(data.error?.message ?? "OpenRouter request failed");
  }

  return {
    model: data.model as string,
    questions: parseQuiz(data.choices[0]?.message?.content ?? "").map(
      shuffleQuestion,
    ),
  };
}

// Returns a new list in random order (Fisher-Yates shuffle)
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    // Pick a random spot from 0 to i, then swap
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Gives back the same question with its choices in a new order
function shuffleQuestion(q: Question): Question {
  // 1. Save the TEXT of the correct answer before anything moves
  const correct = q.choices[q.answerIndex];

  // 2. Make the mixed-up list
  const choices = shuffle(q.choices);

  // 3. Copy the question, replacing the two fields that changed
  return { ...q, choices, answerIndex: choices.indexOf(correct) };
}
