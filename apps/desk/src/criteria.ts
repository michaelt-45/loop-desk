import { participant, slug, type Answers, type ClarifyQuestion, type TaskKind } from "./chatFlow";
import { words, type DecisionFocus } from "./decisions";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * One check per agreed answer, so the order decides what gets approved.
 * IDs come from the question, so rewording a task never reshuffles owners.
 */
export function criteriaChecks(
  task: string,
  kind: TaskKind,
  questions: ClarifyQuestion[],
  answers: Answers,
): DecisionFocus[] {
  const result = kind === "process" ? "process map" : "prototype";
  return questions
    .filter((q) => answers[q.id])
    .map((q) => {
      const answer = answers[q.id];
      const owner = participant(q.owner);
      return {
        id: `crit-${q.id}`,
        preview: "prototype" as const,
        subject: `${q.topic}: ${answer}`,
        where: [task, `Latest ${result}`, q.topic],
        selector: "",
        tagPlacement: "none" as const,
        question: `Does the ${result} meet “${q.topic}: ${answer}”?`,
        changed: [`Agreed in the questions: ${q.text} → ${answer}`],
        checkBeforeAnswer: [`You can find “${answer}” in the ${result}`],
        build: {
          plan: `Criterion: ${q.topic} — ${answer}`,
          build: `Working “${answer}” into the ${result}`,
          review: `Checking the ${result} against “${q.topic}”`,
        },
        role: { area: q.topic, reviewer: owner.name, branch: `loop/${slug(task)}-${q.id}` },
        keywords: words(escape(q.topic.toLowerCase())),
      };
    });
}
