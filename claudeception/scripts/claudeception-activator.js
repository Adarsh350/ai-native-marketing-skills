// Claudeception Auto-Activation Hook (Node.js replacement for claudeception-activator.sh)
// Replaced bash version to avoid 0xC0000005 (STATUS_ACCESS_VIOLATION) crashes on Windows ARM

const message = [
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
  "🧠 MANDATORY SKILL EVALUATION REQUIRED",
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
  "",
  "CRITICAL: After completing this user request, you MUST evaluate whether",
  "it produced extractable knowledge using the claudeception skill.",
  "",
  "EVALUATION PROTOCOL (NON-NEGOTIABLE):",
  "1. COMPLETE the user's request first",
  "2. EVALUATE: Did this require non-obvious investigation or debugging?",
  "             Was the solution something reusable in future situations?",
  "             Did I discover something not obvious from documentation?",
  "3. IF YES to any above: Use Skill(claudeception) NOW to extract knowledge",
  "4. IF NO to all: Skip — no skill extraction needed",
  "",
  "This is NOT optional. Failing to evaluate means valuable knowledge is lost.",
  "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━",
].join("\n");

console.log(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "UserPromptSubmit",
      additionalContext: message,
    },
  })
);
