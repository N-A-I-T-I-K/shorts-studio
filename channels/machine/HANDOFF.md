# Handoff: two agents, one project

Claude (web, free plan) judges. The local agent implements. Claude's quota is
the scarce resource, so it gets a small, sharp document once per round — never
the whole project.

## The loop

1. Local agent does the work.
2. Run `review.cmd src\pixel\Cpu.tsx` (list the files that changed).
3. At claude.ai: attach `REVIEW.md` + **one still** from `out\`. One message.
4. Claude replies in P0/P1/P2 lines: what is wrong, in which file, exact change.
5. Paste that reply here. The local agent implements it.
6. Repeat.

`REVIEW.md` contains: the rules, the implementer's journal entry, the round's
diff, and the full text of the files you named. That is everything needed to
judge, and nothing else.

## Why one still matters

Code cannot show whether the art is pixelated, readable, or crowded. Attach a
frame (or two at different stages). Claude can see an image; it cannot see a
repo.

## Quota discipline

- One review message per round. Not five small ones.
- Attach `REVIEW.md`; don't paste it and don't paste the whole project.
- Ask for P0/P1/P2 findings only. "Review this" invites essays.
- If a round is only text or titles, skip Claude entirely and just push. Save it
  for geometry, camera, and art decisions.

## When Claude writes instead of judging

Only for something genuinely new: a machine design, a new stage, a rewrite of a
whole file. Then send the full pack instead:

```
https://raw.githubusercontent.com/N-A-I-T-I-K/inside-the-machine/main/PACK.md
```

Both documents are generated, never hand-edited:

| Command | Builds | For |
|---|---|---|
| `pack.cmd` | `PACK.md` | Claude writes code |
| `review.cmd <files>` | `REVIEW.md` | Claude judges code |
| `push.cmd` | repacks, commits, pushes | ends a round |

## Rules that never change

Claude's findings are judged against `REVIEW_HEAD.md`. If Claude asks for
something that breaks a rule there — viewBox zoom, rounded coordinates, blur,
narration — the rule wins and the request is refused. Edit `REVIEW_HEAD.md` only
when the project's law actually changes, not to make a review easier.
