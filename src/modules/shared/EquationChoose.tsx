"use client";
import { AnswerButtons } from "@/components/games/AnswerButtons";
import { useInstructionFor } from "@/components/games/GameContext";
import { VisualEquation, explainParts } from "@/components/games/VisualEquation";
import type { ActivityProps } from "../types";
import { Stage } from "./Stage";

/** "Choose the answer", challenges and "find the missing number": a picture question + 3 big answers. */
export function EquationChoose({ q, flow, showSymbol }: ActivityProps) {
  useInstructionFor([q.instructionKey], q.id);
  return (
    <Stage
      answers={
        <AnswerButtons choices={q.choices} target={q.target} hintLevel={flow.hintLevel} resetKey={q.id} onCorrect={() => flow.correct(explainParts(q))} onWrong={() => flow.wrong()} />
      }
    >
      <VisualEquation q={q} showSymbol={showSymbol || q.operation === "addition" || q.missing !== "answer"} hintLevel={flow.hintLevel} />
    </Stage>
  );
}
