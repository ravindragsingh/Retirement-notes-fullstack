# Agent Teams — Master Reference Guide

> Source: https://code.claude.com/docs/en/agent-teams  
> Requires: Claude Code v2.1.32+  
> Status: **Experimental** — disabled by default

---

## Table of Contents

1. [Overview](#overview)
2. [Enabling Agent Teams](#enabling-agent-teams)
3. [Agent Teams vs Subagents](#agent-teams-vs-subagents)
4. [Starting a Team](#starting-a-team)
5. [Display Modes](#display-modes)
6. [Controlling Your Team](#controlling-your-team)
7. [Architecture & Internals](#architecture--internals)
8. [Permissions](#permissions)
9. [Context & Communication](#context--communication)
10. [Token Usage](#token-usage)
11. [Hooks for Quality Gates](#hooks-for-quality-gates)
12. [Use Case Examples](#use-case-examples)
13. [Best Practices](#best-practices)
14. [Troubleshooting](#troubleshooting)
15. [Known Limitations](#known-limitations)

---

## Overview

Agent teams let you coordinate multiple Claude Code instances working together. One session acts as the **team lead** — coordinating work, assigning tasks, and synthesizing results. **Teammates** work independently, each in their own context window, and can communicate directly with each other.

Unlike subagents (which run within a single session and only report back to the main agent), teammates in an agent team can message each other directly without going through the lead.

**Best use cases:**
- Research and review (multiple angles simultaneously)
- New modules or features (each teammate owns a separate piece)
- Debugging with competing hypotheses (parallel theory-testing)
- Cross-layer coordination (frontend, backend, tests — each owned by a different teammate)

**When NOT to use agent teams:**
- Sequential tasks
- Same-file edits
- Work with many dependencies
- Routine/simple tasks (use a single session or subagents instead)

---

## Enabling Agent Teams

Agent teams are disabled by default. Enable via environment variable or settings file.

### Via settings.json (recommended)

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

### Via local settings (.claude/settings.local.json)

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "true"
  }
}
```

### Settings file locations

| File | Scope | Committed to git |
|------|-------|-----------------|
| `~/.claude/settings.json` | Global (all projects) | N/A |
| `.claude/settings.json` | Project (team-wide) | Yes |
| `.claude/settings.local.json` | Project (personal override) | No (gitignored) |

---

## Agent Teams vs Subagents

| | Subagents | Agent Teams |
|---|---|---|
| **Context** | Own context window; results return to caller | Own context window; fully independent |
| **Communication** | Report results back to main agent only | Teammates message each other directly |
| **Coordination** | Main agent manages all work | Shared task list with self-coordination |
| **Best for** | Focused tasks where only the result matters | Complex work requiring discussion and collaboration |
| **Token cost** | Lower — results summarized back to main context | Higher — each teammate is a separate Claude instance |

**Decision rule:** Use subagents when you need quick, focused workers that report back. Use agent teams when teammates need to share findings, challenge each other, and coordinate on their own.

---

## Starting a Team

After enabling agent teams, describe the task and team structure in natural language:

```
I'm designing a CLI tool that helps developers track TODO comments across
their codebase. Create an agent team to explore this from different angles: one
teammate on UX, one on technical architecture, one playing devil's advocate.
```

Claude will:
1. Create a team with a shared task list
2. Spawn teammates for each role
3. Have them explore the problem
4. Synthesize findings
5. Attempt to clean up the team when finished

The lead's terminal lists all teammates and what they're working on. Use **Shift+Down** to cycle through teammates and message them directly.

---

## Display Modes

### In-Process (default)
- All teammates run inside your main terminal
- Use **Shift+Down** to cycle through teammates
- Type to message the currently selected teammate
- Works in any terminal — no extra setup required

### Split Panes
- Each teammate gets its own pane
- See everyone's output simultaneously
- Click into a pane to interact directly
- Requires **tmux** or **iTerm2**

### Configuring display mode

Set in `~/.claude/settings.json`:

```json
{
  "teammateMode": "in-process"
}
```

Or force for a single session:

```bash
claude --teammate-mode in-process
```

**Auto mode** (default): uses split panes if already inside a tmux session, in-process otherwise.

### Installing split-pane dependencies

**tmux:**
```bash
# macOS
brew install tmux

# Ubuntu/Debian
apt install tmux

# Check installation
which tmux
```

**iTerm2:** Install the [`it2` CLI](https://github.com/mkusaka/it2), then enable the Python API in **iTerm2 → Settings → General → Magic → Enable Python API**.

> Note: `tmux -CC` in iTerm2 is the recommended entrypoint for tmux. Split-pane mode is **not** supported in VS Code's integrated terminal, Windows Terminal, or Ghostty.

---

## Controlling Your Team

### Specify teammates and models

```
Create a team with 4 teammates to refactor these modules in parallel.
Use Sonnet for each teammate.
```

To have teammates follow the lead's model by default, set **Default teammate model** to **Default (leader's model)** in `/config`.

### Keyboard shortcuts (in-process mode)

| Shortcut | Action |
|----------|--------|
| `Shift+Down` | Cycle through teammates |
| `Enter` | View a teammate's session |
| `Escape` | Interrupt current turn |
| `Ctrl+T` | Toggle task list |

### Require plan approval

```
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.
```

**Flow:**
1. Teammate works in read-only plan mode
2. When done planning, sends approval request to lead
3. Lead reviews and approves or rejects with feedback
4. If rejected, teammate revises and resubmits
5. Once approved, teammate exits plan mode and begins implementation

The lead makes approval decisions autonomously. Influence its judgment by providing criteria in your prompt (e.g., "only approve plans that include test coverage").

### Talk to teammates directly

- **In-process**: Shift+Down to select teammate, then type your message
- **Split-pane**: click into the teammate's pane

### Assign and claim tasks

- **Lead assigns**: tell the lead which task to give which teammate
- **Self-claim**: teammates pick up the next unassigned, unblocked task after finishing their current one

Task claiming uses **file locking** to prevent race conditions.

### Task states

| State | Description |
|-------|-------------|
| Pending | Not yet started |
| In Progress | Claimed by a teammate |
| Completed | Done |

Tasks can have **dependencies** — a pending task with unresolved dependencies cannot be claimed until those dependencies complete. Dependencies unblock automatically when predecessor tasks complete.

### Shut down a teammate

```
Ask the researcher teammate to shut down
```

The lead sends a shutdown request. The teammate can approve (exits gracefully) or reject (with an explanation).

### Clean up the team

```
Clean up the team
```

> **Always use the lead to clean up.** Teammates should not run cleanup because their team context may not resolve correctly, potentially leaving resources in an inconsistent state.

The cleanup command checks for active teammates and fails if any are still running — shut them down first.

---

## Architecture & Internals

### Components

| Component | Role |
|-----------|------|
| **Team lead** | The main Claude Code session that creates the team, spawns teammates, and coordinates work |
| **Teammates** | Separate Claude Code instances that each work on assigned tasks |
| **Task list** | Shared list of work items that teammates claim and complete |
| **Mailbox** | Messaging system for communication between agents |

### File storage

| Resource | Path |
|----------|------|
| Team config | `~/.claude/teams/{team-name}/config.json` |
| Task list | `~/.claude/tasks/{team-name}/` |

> Do not edit `config.json` by hand — it holds runtime state (session IDs, tmux pane IDs) and is overwritten on every state update.

### Team config structure

Contains a `members` array with each teammate's:
- Name
- Agent ID
- Agent type

Teammates can read this file to discover other team members.

### How teams get started

1. **You request a team**: explicitly ask for an agent team. Claude creates one based on your instructions.
2. **Claude proposes a team**: Claude determines your task benefits from parallel work and suggests creating a team — you confirm before it proceeds.

### Using subagent definitions for teammates

Define reusable teammate roles as [subagent](/en/sub-agents) types and reference them by name:

```
Spawn a teammate using the security-reviewer agent type to audit the auth module.
```

The teammate honors the definition's `tools` allowlist and `model`. The definition's body is appended to the teammate's system prompt (not replacing it). Team coordination tools (`SendMessage`, task management) are always available even when `tools` restricts others.

> **Note:** `skills` and `mcpServers` frontmatter fields in a subagent definition are **not** applied when that definition runs as a teammate. Teammates load skills and MCP servers from project and user settings.

---

## Permissions

- Teammates start with the **lead's permission settings**
- If the lead runs with `--dangerously-skip-permissions`, all teammates do too
- You can change individual teammate modes **after spawning**, but not at spawn time
- Pre-approve common operations in permission settings before spawning to reduce interruption friction

---

## Context & Communication

### What teammates load on spawn

- CLAUDE.md files from working directory
- MCP servers (from project and user settings)
- Skills (from project and user settings)
- The spawn prompt from the lead

**Not inherited:** the lead's conversation history.

### Communication mechanisms

| Mechanism | Description |
|-----------|-------------|
| **Automatic message delivery** | Messages sent between teammates are delivered automatically; the lead doesn't poll |
| **Idle notifications** | When a teammate finishes and stops, it automatically notifies the lead |
| **Shared task list** | All agents see task status and can claim available work |
| **Teammate messaging** | Send to one specific teammate by name; to reach everyone, send one message per recipient |

### Naming teammates

The lead assigns names when spawning. For predictable names you can reference in later prompts, tell the lead what to call each teammate in your spawn instruction.

---

## Token Usage

Agent teams use **significantly more tokens** than a single session — each teammate has its own context window and consumes tokens independently.

**Token cost scales linearly with the number of active teammates.**

| Scenario | Recommendation |
|----------|----------------|
| Research, review, new features | Extra tokens are usually worthwhile |
| Routine/simple tasks | Use a single session — more cost-effective |

See the [agent team token costs](https://code.claude.com/docs/en/costs#agent-team-token-costs) page for detailed usage guidance.

---

## Hooks for Quality Gates

Use hooks to enforce rules at key team lifecycle events.

### Available hook events

| Hook | Trigger | Use case |
|------|---------|----------|
| `TeammateIdle` | When a teammate is about to go idle | Exit code 2 to send feedback and keep the teammate working |
| `TaskCreated` | When a task is being created | Exit code 2 to prevent creation and send feedback |
| `TaskCompleted` | When a task is being marked complete | Exit code 2 to prevent completion and send feedback |

### Example: enforce test coverage before task completion

```json
{
  "hooks": {
    "TaskCompleted": [{
      "hooks": [{
        "type": "command",
        "command": "jq -r '.task.description' | grep -qi 'test' || echo '{\"continue\": false, \"stopReason\": \"Task must include test coverage\"}'"
      }]
    }]
  }
}
```

---

## Use Case Examples

### Parallel code review

```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
Have them each review and report findings.
```

Each reviewer applies a different filter to the same PR. The lead synthesizes findings across all three.

### Competing hypotheses debugging

```
Users report the app exits after one message instead of staying connected.
Spawn 5 agent teammates to investigate different hypotheses. Have them talk to
each other to try to disprove each other's theories, like a scientific
debate. Update the findings doc with whatever consensus emerges.
```

The adversarial debate structure prevents anchoring bias — the theory that survives cross-examination is much more likely to be the actual root cause.

### Spawn with detailed context

```
Spawn a security reviewer teammate with the prompt: "Review the authentication module
at src/auth/ for security vulnerabilities. Focus on token handling, session
management, and input validation. The app uses JWT tokens stored in
httpOnly cookies. Report any issues with severity ratings."
```

---

## Best Practices

### Team size

- **Start with 3–5 teammates** for most workflows
- **5–6 tasks per teammate** keeps everyone productive without excessive context switching
- Scale up only when work genuinely benefits from simultaneous execution
- Three focused teammates often outperform five scattered ones

### Task sizing

| Size | Problem |
|------|---------|
| Too small | Coordination overhead exceeds the benefit |
| Too large | Long gaps between check-ins; high risk of wasted effort |
| Just right | Self-contained unit with a clear deliverable (a function, test file, or review) |

The lead breaks work into tasks automatically. If it isn't creating enough tasks: `"Split the work into smaller pieces."`

### Other best practices

- **Give teammates enough context** in the spawn prompt — they don't inherit the lead's conversation history
- **Start with research and review** if you're new to agent teams — clear boundaries, no code conflicts
- **Avoid file conflicts** — break work so each teammate owns a different set of files
- **Monitor and steer** — don't let the team run unattended for too long
- **Wait for teammates**: if the lead starts implementing instead of waiting, say: `"Wait for your teammates to complete their tasks before proceeding"`
- **Use CLAUDE.md** — teammates read it from their working directory; use it to provide project-wide guidance

---

## Troubleshooting

### Teammates not appearing

1. In in-process mode, press **Shift+Down** — teammates may be running but not visible
2. Check that the task was complex enough to warrant a team (Claude decides whether to spawn)
3. Verify tmux is installed: `which tmux`
4. For iTerm2, verify `it2` CLI is installed and Python API is enabled

### Too many permission prompts

Pre-approve common operations in permission settings before spawning teammates.

### Teammate stops on error

1. Check output with Shift+Down (in-process) or by clicking the pane (split mode)
2. Give additional instructions directly to that teammate
3. Or spawn a replacement teammate to continue the work

### Lead shuts down before work is done

Tell it to keep going. Or preemptively instruct it to wait for teammates to finish before proceeding.

### Orphaned tmux sessions

```bash
tmux ls
tmux kill-session -t <session-name>
```

---

## Known Limitations

| Limitation | Detail |
|------------|--------|
| **No session resumption** | `/resume` and `/rewind` don't restore in-process teammates. After resuming, tell the lead to spawn new teammates. |
| **Task status lag** | Teammates sometimes fail to mark tasks complete, blocking dependent tasks. Update status manually or ask the lead to nudge the teammate. |
| **Slow shutdown** | Teammates finish their current request/tool call before shutting down. |
| **One team at a time** | A lead can only manage one team. Clean up before creating a new one. |
| **No nested teams** | Teammates cannot spawn their own teams or teammates. Only the lead can manage the team. |
| **Fixed lead** | The session that creates the team is the lead for its lifetime — no leadership transfer. |
| **Permissions set at spawn** | All teammates start with the lead's permission mode. Per-teammate modes can only be changed after spawning. |
| **Split panes terminal support** | Not supported in VS Code integrated terminal, Windows Terminal, or Ghostty. Requires tmux or iTerm2. |

---

## Quick Reference Card

```
# Enable
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=true  (in settings.json env block)

# Minimum version
claude --version  (need v2.1.32+)

# Display mode
teammateMode: "auto" | "in-process" | "tmux"  (in ~/.claude/settings.json)
claude --teammate-mode in-process              (per-session flag)

# Navigation (in-process)
Shift+Down   → cycle teammates
Enter        → view session
Escape       → interrupt turn
Ctrl+T       → toggle task list

# Storage
~/.claude/teams/{name}/config.json   team config (do not edit)
~/.claude/tasks/{name}/              task list

# Hook events
TeammateIdle | TaskCreated | TaskCompleted
(exit code 2 to send feedback / block the action)

# Cleanup
"Clean up the team"  (always via the lead)
tmux ls && tmux kill-session -t <name>  (orphaned sessions)
```

---

## Related Documentation

- [Subagents](https://code.claude.com/docs/en/sub-agents) — lightweight delegation within a single session
- [Git Worktrees](https://code.claude.com/docs/en/worktrees) — manual parallel sessions without automated coordination
- [Hooks](https://code.claude.com/docs/en/hooks) — lifecycle event automation
- [Settings](https://code.claude.com/docs/en/settings) — full settings schema reference
- [Agent Team Token Costs](https://code.claude.com/docs/en/costs#agent-team-token-costs) — token usage guidance
