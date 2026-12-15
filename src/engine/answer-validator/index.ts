import type { Question } from "@/types";
import { computeAnswer } from "../question-generator/ranges";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateQuestion(q: Question): ValidationResult {
  const errors: string[] = [];
  const ints = [q.a, q.b, q.answer, q.target, ...q.choices];
  if (!ints.every((n) => Number.isInteger(n))) errors.push("non-integer value");
  if (ints.some((n) => n < 0)) errors.push("negative value");
  if (q.answer !== computeAnswer(q.operation, q.a, q.b)) errors.push("wrong answer");
  if (q.operation === "subtraction" && q.b > q.a) errors.push("negative subtraction");
  if (q.operation === "division") {
    if (q.b === 0) errors.push("division by zero");
    else if (q.a % q.b !== 0) errors.push("unequal sharing");
  }
  if (q.operation === "multiplication" && (q.a < 1 || q.b < 1)) errors.push("empty groups");
  if (q.operation === "counting" && q.a < 1) errors.push("nothing to count");
  const expectedTarget = q.missing === "answer" ? q.answer : q.missing === "a" ? q.a : q.b;
  if (q.target !== expectedTarget) errors.push("target mismatch");
  if (q.choices.length !== 3) errors.push("need three choices");
  if (new Set(q.choices).size !== q.choices.length) errors.push("duplicate choices");
  if (q.choices.filter((c) => c === q.target).length !== 1) errors.push("target not in choices");
  return { valid: errors.length === 0, errors };
}

export function isCorrect(q: Question, value: number): boolean {
  return value === q.target;
}
