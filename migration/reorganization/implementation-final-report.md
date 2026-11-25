# 227wiki R2 Directory Reorganization — Final Report

## Scope

- Only the 227wiki Bucket was changed.
- Only non-Archive resources were considered.
- archive/** was not listed, copied, renamed, deleted, or referenced by the update.
- 227wiki-res and all other Buckets were not modified.
- No Bucket was created.

## Final layout changes

- Members: official photos are flat in official-photos; avatar eras are direct files in profile/avatars; signatures are direct files in profile; voice samples are flat in voice-samples; a single Free Talk video is at the member root.
- Music: single and album covers are flat within music/singles and music/albums; edition identity is encoded in filenames.
- Events: event posters and the secondary 2020 Anniversary Live image are flat files under events/.
- Per-release singles/albums folders, artwork/editions folders, key-visuals wrappers, avatar sets wrappers, per-member free-talk video wrappers, and one-file signature wrappers are removed from the final key design.

## Execution

- Final Object Keys: 333
- Members: 274
- Music: 50
- Events: 9
- Copy operations: 334 (one additional filename refinement for Uta's 9th single v2)
- SHA-256 matches: 334
- Metadata verified: 334
- Original/intermediate sources preserved: 334
- Failed operations: 0
- Total bytes copied: 281,081,675

All final target keys were independently listed in live R2 after copying: 333/333 exist, metadata is present, and no Archive key was included in those target namespaces.

## Directory audit

The original inventory contained 18 directories with only one or two descendant objects. All 18 were addressed. The final 333-key mapping contains no redundant one-file release, edition, artwork, key-visual, avatar-set, or free-talk wrapper.

The site/home collection and the three related photo/tv/keisanchu program assets were intentionally retained because they are genuine multi-asset collections, not one-file wrappers. Unresolved Site/Program/Unknown resources remain untouched.

## Astro references

- 56 source files changed.
- 340 old/intermediate key occurrences replaced.
- 13 graduated avatar paths added to the manifest.
- The avatar fallback now follows the member-owned path convention.
- No mapped old or intermediate runtime key remains in the scanned source tree.
- Archive references were excluded.

## Validation

- Mapping integrity: PASS (333 unique sources and 333 unique final targets).
- Live R2 existence and metadata check: PASS (333/333).
- SHA-256 and metadata copy verification: PASS (334/334 operations).
- Source preservation: PASS.
- git diff --check: PASS.
- Node unit tests and Astro production build: NOT RUN because node/npm are unavailable in the current runner. Do not treat the earlier build from the first migration as validation of these later path changes.

## Git and deployment

No files were staged, committed, pushed, or deployed. The current dev branch is already three commits ahead of origin/dev, and the worktree contains unrelated TV/UI changes. Those changes were preserved.

## Rollback

Use rollback-plan.md and flattened-object-key-mapping.csv to restore application references. All original and intermediate R2 keys remain available. No deletion is part of this operation.
