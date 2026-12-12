# Chord Library Implementation Plan

> **For agentic workers:** use superpowers:executing-plans, task by task.

**Goal:** a page showing several positions for any of 132 chords.
**Architecture:** open shapes are listed, movable shapes are transposed over 12 roots, in `src/lib/chords.ts`.
**Tech Stack:** React, TypeScript, Vite; `node --test` (Node 24) for the chord check.
**Spec:** ../specs/2026-12-12-chord-library-design.md

## Global Constraints
- 11 types: major, minor, 7, maj7, m7, sus2, sus4, dim, aug, 6, add9. No new dependencies.
- Basic chords, Barre chords, change trainer and routine stay unchanged.

## Review Focus
- Shape wider than 4 frets: diagram grows to show every dot.
- Same chord name repeated: React keys use the frets, not the name.
- Open string present: no bar drawn.
- Shape reaching below the nut: moved up an octave.

No git repository, so there are no commit steps.

### Task 1: Chord data
**Files:** create `src/lib/chords.ts`, `tests/chords.test.ts`.
**Produces:** `CHORD_TYPES: { id, label, suffix, intervals }[]`, `chordVoicings(root: number, type: ChordTypeId): Voicing[]`,
`Voicing = Chord & { position: string; barre: boolean }`.
- [ ] Test all 132 chords: at least 2 voicings; only chord notes, with root, third/sus and seventh/6/9 present; bass is root; frets 0-15, span <= 4; no duplicates; barre false when any string is open.
- [ ] Run `node --test tests/chords.test.ts`, expect failure; implement; expect pass.

### Task 2: Page
**Files:** create `src/pages/chord-library.tsx`; modify `chord-diagram.tsx` (row count, optional `note`), `pages.ts` (`chords-library`), `App.tsx`, `app-sidebar.tsx`.
- [ ] Note and type buttons with `aria-pressed`; grid of diagrams.
- [ ] `npm run build` and `npm run lint` pass; check in a browser.
