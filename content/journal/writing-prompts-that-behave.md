---
title: Writing prompts that behave
date: 2026-12-20
category: Tech
summary: Sample article. A simple structure for prompts that give predictable results.
tags: [ai, prompts]
---

> **Sample article.** Replace this file with your own writing, or delete it. Articles live in `content/journal/`.

A prompt is a small specification. The more clearly it says what you want, the less you have to fix afterwards.

## A structure that works

1. **Role.** Who the model should act as.
2. **Context.** What it needs to know about the situation.
3. **Task.** One clear thing to do.
4. **Constraints.** Length, tone, things to avoid.
5. **Output format.** The exact shape of the answer.

## An example

```text
You are a senior engineer reviewing a pull request.
Context: a payments service written in Go.
Task: list correctness risks first, then readability.
Constraints: quote the exact lines, be concise.
Format: a bullet list, most serious first.
```

Change one part at a time and compare the results. That is how a prompt gets better.
