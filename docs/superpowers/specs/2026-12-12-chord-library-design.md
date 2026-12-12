# Chord library (approved 2026-12-12)

**Intent:** look up any chord met in a song without leaving the app.

**Scope:** a new "Chord library" page. Pick a note (12) and a type (major, minor, 7,
maj7, m7, sus2, sus4, dim, aug, 6, add9) and see diagrams for several positions:
the open shape where a comfortable one exists, plus movable shapes up the neck.
A bar is drawn only where the player actually barres.

**Non-goals:** slash chords, 9/11/13 chords. Basic chords, Barre chords, the change
trainer and the daily routine stay unchanged.

**Approaches:** (a) hand-type every fingering: accurate to taste, but hundreds of
entries and easy to get wrong. (b) hand-list open shapes and transpose movable
shapes over the 12 notes: small, checkable. (c) search the fretboard for every
playable fingering: complete, but returns many awkward shapes. Chosen: (b).

**Accuracy:** an automatic check over every generated shape that it holds only the
chord's notes, its bass is the root, and it fits the diagram.
