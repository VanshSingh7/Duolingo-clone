import type { ExerciseOut, MatchPair } from "@/lib/types";
import type { FeedbackResult } from "@/stores/lessonStore";

export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/^[\s.,!?¡¿]+|[\s.,!?¡¿]+$/g, "")
    .replace(/\s+/g, " ");
}

export function gradeExercise(
  exercise: ExerciseOut,
  answer: unknown
): FeedbackResult {
  const payload = exercise.payload;

  switch (payload.type) {
    case "multiple_choice": {
      const expected = payload.choices[payload.correct_index] ?? "";
      const correct =
        typeof answer === "number"
          ? answer === payload.correct_index
          : typeof answer === "string" &&
            normalizeText(answer) === normalizeText(expected);
      return { correct, correctAnswerDisplay: expected };
    }

    case "translate_bank": {
      const expectedJoined = payload.correct_tokens.join(" ");
      const accepted = new Set([
        normalizeText(expectedJoined),
        ...payload.accepted_answers.map(normalizeText),
      ]);

      let correct = false;
      if (Array.isArray(answer)) {
        const tokens = answer.map((t) => String(t));
        const exactTokensMatch =
          tokens.length === payload.correct_tokens.length &&
          tokens.every(
            (t, idx) =>
              normalizeText(t) === normalizeText(payload.correct_tokens[idx])
          );
        correct = exactTokensMatch || accepted.has(normalizeText(tokens.join(" ")));
      } else if (typeof answer === "string") {
        correct = accepted.has(normalizeText(answer));
      }

      return { correct, correctAnswerDisplay: expectedJoined };
    }

    case "match_pairs": {
      const expectedMap = new Map(
        payload.pairs.map((p) => [normalizeText(p.left), normalizeText(p.right)])
      );
      const display = payload.pairs
        .map((p) => `${p.left} → ${p.right}`)
        .join(", ");

      if (!Array.isArray(answer) || answer.length !== expectedMap.size) {
        return { correct: false, correctAnswerDisplay: display };
      }

      const seenLeft = new Set<string>();
      const correct = (answer as MatchPair[]).every((item) => {
        if (!item || typeof item !== "object") return false;
        const left = normalizeText(String(item.left ?? ""));
        const right = normalizeText(String(item.right ?? ""));
        if (seenLeft.has(left)) return false;
        seenLeft.add(left);
        return expectedMap.get(left) === right;
      });

      return { correct, correctAnswerDisplay: display };
    }

    case "fill_blank": {
      const correct =
        typeof answer === "string" &&
        normalizeText(answer) === normalizeText(payload.correct_answer);
      return { correct, correctAnswerDisplay: payload.correct_answer };
    }

    case "type_answer": {
      const accepted = new Set(payload.accepted_answers.map(normalizeText));
      const correct =
        typeof answer === "string" && accepted.has(normalizeText(answer));
      return {
        correct,
        correctAnswerDisplay: payload.accepted_answers[0] ?? "",
      };
    }
  }
}
