---
# Written by scripts/radar/sync.mjs from its source note: change the note, not this file.
title: "Enterplace: a model gateway that refuses any request it cannot record"
summary: "Enterplace puts a personal key, a policy check and a tamper-evident record in front of every model call, and refuses any request it cannot record."
date: "2026-12-02"
day: "2026-12-02"
kind: "main"
category: "systems-and-operations"
tags: ["llm","ops"]
repo: "eliransu/enterplace"
verdict: "study"
figure: "2026-12-02-enterplace"
---

When a whole team's coding agents share one provider key, nobody can say afterwards who sent what, and Enterplace is built to make that question answerable.

## A gateway with governance first

[Enterplace](https://github.com/eliransu/enterplace) is a self-hosted AI gateway, a single Rust program that sits between your people, agents and apps and the model providers they call. Coding agents such as Claude Code, Codex and Cursor, internal apps and plain SDK calls all point at it instead of at the provider. The problem it solves is that model access in a team tends to grow as shared keys, loose budgets and no record of which person or agent spent what.

It is for a team that runs several coding agents and wants control without blocking work. Here is one concrete case. Each developer gets their own gateway key through single sign-on. Claude Code is pointed at the gateway, a policy says which models that team may use within what monthly budget, and every request lands in an audit log with the person's name on it, whether it was allowed or refused.

## How it works

Every request passes through four steps in order. First the gateway identifies the caller by a personal key, never a shared provider key. Then it decides, using a policy file of rules written by team, person or anyone, which covers models, budgets, rate limits and guardrails such as secret and personal-data detectors. Then it records the decision in a hash-chained audit log, where each entry includes a fingerprint of the one before, so any later edit breaks the chain and `enterplace audit verify` can prove nothing changed. Only then does it forward the request, swapping in the provider's key.

The order matters. A request that cannot be recorded is refused rather than sent. The policy file is checked by `enterplace check`, which rejects unknown fields with the file, line and fix, and it reloads within two seconds without a restart.

Around that core sit the usual gateway features. There are presets for over 120 providers including Amazon Bedrock, retries and fallbacks, model aliases across several deployments, translation between API shapes so Claude Code can talk to a non-Anthropic model, a cost on every answer, and a cache. There are also kill switches for a person, team, key or model, and controls that can block coding agents from skipping their permission prompts.

## Getting it running

It ships as one binary or one container image. The quickstart is an install script or a Docker command, then `enterplace start`, which writes an observe-only policy where nothing is blocked but everything is recorded, plus an admin key, and opens a console in the browser. Policy, keys and audit log are plain files, and Postgres is optional for teams that run several gateways sharing budgets. There is a Helm chart and Terraform for the three big clouds, and `enterplace import litellm` turns a LiteLLM proxy config into a policy.

## What state it is in

The repo is two weeks old on GitHub with about 46 stars when I checked, and its changelog reached 1.0.3 a few days ago, though its status page still calls it pre-1.0. Everything outside one `enterprise/` folder is MIT. That folder holds paid features under a commercial licence and needs a key in production, the same open-core split LiteLLM uses. The status page is unusually exact about evidence. It lists which coding agents were run against mock servers, says none of those runs touched the real OpenAI or Anthropic services, and names the integrations built only from public docs.

## Where it stops

Like any gateway, it sees every prompt and answer, so it is a high-value target and needs the same care as a provider key. Most third-party guardrail integrations are tested against mocks, not the real services. And the open-core split means some of what the console shows may sit behind a licence.

## Where I stand

LLM gateways with budgets and guardrails are an area I follow. On a first read this one matches how I like things built. Behaviour lives in a policy file with a checker, not in code, and the audit record comes before the request leaves. When in doubt about security I am strict, and "refuse what you cannot record" is a strict default.

The first experiment would be the observe-only mode on one machine with one coding agent and a cheap model. I would check three things. Does every request appear in the audit file with the right identity? Does `audit verify` fail after I edit one line? And does the LiteLLM import produce a policy I can read? If all three hold, it is worth a real comparison.

The idea worth stealing is ordering the audit write before the forward, so a gap in the record is impossible rather than unlikely. What I would question is the open-core line, which features fall behind the key, and how much depends on one young project as the single path to every model.

Verdict: study.

## Also on the radar

- [NeuralTrust/TrustGate](https://github.com/NeuralTrust/TrustGate), a Go gateway for LLM, MCP and agent traffic. Watch.
- [mhmdsalahsebai/byrgi](https://github.com/mhmdsalahsebai/byrgi), self-hosted vLLM deploys behind a gateway. Watch.
- [jmmana/sqlguardllm](https://github.com/jmmana/sqlguardllm), a firewall for SQL written by agents. Watch.
- [runelay/runelay](https://github.com/runelay/runelay), one MCP endpoint for every account and skill. Skip.
