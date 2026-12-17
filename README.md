# little-torben

A tiny Bouvier des Flandres who sits above your Claude Code prompt and watches
you code. He pants while Claude works, tilts his head when a tool fails, boofs
when a turn is done, and falls asleep after five quiet minutes.

## Commands

- `/torben`: pet him (or press the **Pet** button beside him)
- `/torben treat`: give him a treat
- `/torben hide` and `/torben show`: send him off, call him back

In a small window you see only his words, without the portrait.

## Install

At the prompt of a terminal session:

```
/plugin install little-torben --marketplace cwooley/little-torben
```

From a shell:

```
claude plugin install little-torben --marketplace cwooley/little-torben
```

In the desktop app: click + next to the prompt box, then Plugins, Add
marketplace with `cwooley/little-torben`, then Add plugin.

While this repository is private, you need read access to it on GitHub, and a
git credential for github.com on your machine (an SSH key, or `gh auth login`
then `gh auth setup-git`).

He needs a Claude Code version that supports mods; he was built on 2.1.351.

## Develop

```
claude plugin validate .
claude plugin test .
```
