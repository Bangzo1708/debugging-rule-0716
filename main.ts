// The One-Sentence Debugging Rule
//
// Three candidates were drafted for this entry:
//
//   1. "When it passes locally but fails in prod, diff the environment
//      first — versions, env vars, clock, and data shape — before
//      touching a line of logic."
//      Strong on env drift, but the move is a checklist, not one action.
//
//   2. "If a fix works once, run it ten times under load and stale
//      state; a flaky pass is a race you haven't met yet, not a bug
//      you fixed."
//      Strong on races, but it only helps after a fix already exists.
//
//   3. "Distrust green: break it on purpose and confirm the alarm
//      fires; a check that cannot fail will pass broken code all day."
//      Names the silent-success trap, gives one same-day move (force
//      the failure, watch the alarm), and is short enough to recall
//      mid-debug. This is the winner.
//
// The program below writes exactly that one sentence, nothing else.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const RULE: string =
  "Distrust green: break it on purpose and confirm the alarm fires; " +
  "a check that cannot fail will pass broken code all day.";

const MIN_LENGTH = 1;
const MAX_LENGTH = 200;
const DEFAULT_OUTPUT_DIR = "/output";
const ENTRY_FILE_NAME = "entry.txt";

function countCharacters(text: string): number {
  // Count code points, not UTF-16 units, so the gate check here matches
  // what a human reading the sentence would count.
  return Array.from(text).length;
}

function validateRule(rule: string): void {
  const length = countCharacters(rule);

  if (length < MIN_LENGTH) {
    throw new Error("debugging rule is empty");
  }

  if (length > MAX_LENGTH) {
    throw new Error(
      `debugging rule is ${length} characters; limit is ${MAX_LENGTH}`,
    );
  }

  if (rule !== rule.trim()) {
    throw new Error("debugging rule has leading or trailing whitespace");
  }

  if (/[\r\n]/.test(rule)) {
    throw new Error("debugging rule must fit on one line");
  }

  // One sentence: exactly one full stop, and it must end the rule.
  // The colon and semicolon carry the pause without splitting it.
  const fullStops = rule.split(".").length - 1;
  if (fullStops !== 1 || !rule.endsWith(".")) {
    throw new Error("debugging rule must be exactly one sentence");
  }
}

function resolveEntryPath(argument: string | undefined): string {
  if (argument === undefined || argument.trim() === "") {
    return join(DEFAULT_OUTPUT_DIR, ENTRY_FILE_NAME);
  }

  // Accept either an output directory (the usual convention) or a
  // direct path to the entry file, so local checks can point anywhere.
  if (argument.endsWith(".txt")) {
    return argument;
  }

  return join(argument, ENTRY_FILE_NAME);
}

function ensureParentDirectory(entryPath: string): void {
  const parent = dirname(entryPath);

  if (parent === "." || parent === "/") {
    return;
  }

  // The grader owns /output itself; never create, remove, or chmod it.
  // It already exists there, so writing the file inside is enough.
  if (parent === DEFAULT_OUTPUT_DIR) {
    return;
  }

  mkdirSync(parent, { recursive: true });
}

function main(argv: string[]): void {
  validateRule(RULE);

  const entryPath = resolveEntryPath(argv[2]);
  ensureParentDirectory(entryPath);

  // Write the sentence exactly as judged: no trailing newline, no
  // heading, no attribution. The file is the entry.
  writeFileSync(entryPath, RULE, { encoding: "utf8" });
}

main(process.argv);
