# R2 Full-Bucket Cleanup Audit

Audit date: 2026-11-08  
Bucket: `227wiki`  
Mode: Read-only inventory and cross-check against migration records. **No R2 objects were modified or deleted by this audit.**

## 1. Executive summary

Latest complete inventory snapshot returned **13,432 objects** (7.766 GB decimal).

| Top-level prefix | Objects | Stored bytes |
| --- | ---: | ---: |
| `archive/` | 12,748 | 7,169,636,629 |
| `members/` | 477 | 319,962,523 |
| `music/` | 100 | 17,606,938 |
| `assets/` | 50 | 405,921 |
| `audio/` | 29 | 10,680,334 |
| `events/` | 17 | 11,428,619 |
| `video/` | 7 | 231,926,483 |
| `programs/` | 2 | 463,263 |
| `box4.jpg` | 1 | 3,912,289 |
| `signature/` | 1 | 2,194 |

The bucket divides into:
- `archive/`: 12,748 objects, 7.170 GB. This is the user's social-media/blog archive store; it is audited separately and is not included in the ordinary Wiki cleanup batch.
- Non-Archive: 684 objects.

## 2. Confirmed migration cleanup candidates

**312 old/intermediate objects remain in the bucket**, totaling **279,896,073 bytes (266.9 MiB)**.

All 333 canonical target keys from the 333-row flattened mapping are still present. Every candidate has a live canonical target association; no conflicting source/target hashes were found in the migration records.

| Prefix | Candidate objects | Bytes |
| --- | ---: | ---: |
| `members/` | 202 | 39,304,092 |
| `music/` | 50 | 8,803,469 |
| `audio/` | 29 | 10,680,334 |
| `assets/` | 16 | 291,143 |
| `events/` | 8 | 4,706,678 |
| `video/` | 6 | 216,108,163 |
| `signature/` | 1 | 2,194 |

### What these candidates represent

- `photo/`: remaining original photo sources already copied to canonical locations. At this snapshot, 0 objects remain under this prefix.
- `audio/voicesample/`: 29 old voice-sample source objects.
- `assets/*-sig.svg`: 16 old member signature source objects, now represented under `members/{id}/profile/signature*.svg`.
- `signature/oto-sig.svg`: one old signature source, now represented under the Oto member profile.
- `members/`: 202 intermediate nested copies, including redundant `official-photos/singles`, `official-photos/albums`, `official-photos/other`, `profile/avatars/sets`, and `audio/voice-samples` wrappers.
- `music/`: 50 nested `artwork/` and `editions/` intermediate copies; flat cover keys are canonical.
- `events/`: 8 nested `year/event/key-visuals/` intermediate copies; flat event poster keys are canonical.
- `video/`: 6 old Freetalk MP4 source copies. These are separate from the deferred `kawase_uta.ts` MPEG-TS resource and its playback integration.

The candidate CSV gives each exact old Key, its canonical Key, object size, ETag, migration role, recorded SHA-256 evidence, and a per-object deletion gate. Before deletion, Codex must GET each old/canonical pair and recompute SHA-256; the five Mina intermediate paths that are not represented in the first-stage copy log specifically require this live hash check.

## 3. Other duplicate-signature findings outside the migration map

The non-Archive inventory contains 310 non-empty same-size+ETag groups, representing 315 extra-copy signatures and approximately 282.0 MiB of possible duplicate storage. ETag+size is a screening signal; objects outside the verified migration map still require full SHA-256 comparison before any deletion.

The 312 mapped cleanup candidates account for 312 of those extra copies. The remaining three extra copies are the two `assets` duplicate pairs and the deferred Freetalk TS duplicate pair listed below.

1. `assets/logo.svg` and `assets/home/logo.svg` — same size and ETag.
2. `assets/home/topics_frame (1).svg` and `assets/home/topics_frame.svg` — same size and ETag.
3. `video/freetalk/kawase_uta.ts` and `members/uta/free-talk.ts` — known duplicate TS pair. **Preserve both for now; Freetalk TS work was explicitly deferred.**

The two `assets` pairs remain review-only because the broader `assets/` collection has not been fully classified. Do not delete the root/home asset copy just because it is byte-identical.

## 4. Archive integrity findings — separate from Wiki cleanup

`archive/` contains:
- 283 zero-byte non-marker objects. The sample GET checks returned 0 bytes and the empty-object ETag. These appear to be invalid/failed media captures, but may be referenced by archived posts. Repair from original sources where possible; otherwise review sidecar/post records before deletion.
- 53 non-empty size+ETag duplicate groups, with 60 extra copies and approximately 11.7 MiB potential savings. The same image can legitimately appear in multiple archived posts, so these are not automatic deletion candidates.
- One `archive/` zero-byte folder marker. Keep it.

Archive is a distinct archival dataset, not part of the 227Wiki member/music/event asset migration. No Archive object is included in the confirmed cleanup candidate CSV.

## 5. Unresolved or protected objects

- `box4.jpg`: one root-level object, purpose remains unknown. Preserve.
- `assets/`: 50 objects total. The 16 member signature source files are mapped cleanup candidates; the remaining 34 site/home assets remain unclassified and must be preserved. The two internal duplicate pairs above are review-only.
- `programs/`: two canonical Keisanchu objects. Preserve.
- `members/uta/free-talk.ts` and `video/freetalk/kawase_uta.ts`: preserve for deferred TS integration.
- No non-Archive zero-byte folder marker was found.

## 6. Current Astro content has 66 dangling photo paths

The current source contains **66 distinct `photo/{member}/...` paths**, but **66 of them do not exist as exact keys in the current R2 inventory**.

Affected member counts:
- `emma`: 5
- `luna`: 5
- `mao`: 5
- `mei`: 7
- `mina`: 5
- `moe`: 14
- `nao`: 5
- `rino`: 5
- `ruri`: 1
- `satsuki`: 5
- `urara`: 9

Six have an existing canonical candidate:
- Mina: five official-photo paths can be updated to existing `members/mina/official-photos/*` keys.
- Ruri: `photo/ruri/ruri-1st.webp` appears to be an extension mismatch; the existing canonical object is `members/ruri/official-photos/ruri-1st.jpg`.

The other 60 references have no corresponding canonical official-photo object in the current bucket inventory. They are content restoration/missing-media issues, not deletion candidates. See `r2-missing-photo-reference-audit.csv`.

These dangling references do not point to any of the remaining live `photo/` candidate objects in this snapshot.

## 7. Inventory consistency warning

The bucket changed while this read-only audit was being performed: successive complete listings showed the total moving from 13,707 to 13,445 objects, and the live `photo/` prefix dropped from 275 objects to 0. This audit did not issue any R2 write/delete calls. Another process or session appears to be changing the bucket concurrently.

Therefore:
- Treat the CSV as a timestamped snapshot, not a permanent deletion manifest.
- Re-list the bucket and revalidate every exact Key immediately before cleanup.
- Never delete by prefix.
- Do not infer that an object is deleted from an earlier snapshot; confirm its exact key is absent.

## 8. Recommended cleanup order

1. Re-inventory the current bucket to account for any concurrent cleanup.
2. Delete the 312 mapped legacy/intermediate objects only after per-object GET + SHA-256 comparison with their live canonical targets.
3. Preserve all 333 canonical targets.
4. Keep the two unclassified `assets` duplicate pairs pending asset-role review.
5. Keep both Freetalk TS objects pending the separate TS task.
6. Handle Archive empty media and duplicate groups as a separate archival integrity project.
7. Fix the six stale source paths with existing canonical targets; locate the remaining 60 missing photos separately.

## 9. Execution boundary

No R2 object was changed or deleted by this audit. No Astro source was modified, no deployment was performed, and no Bucket settings were changed. Archive, `box4.jpg`, unclassified assets, canonical program resources, and Freetalk TS remain untouched.

## Graduated member media restoration addendum (2026-11-08)

The counts and missing-path findings above describe the original audit snapshot and remain historical evidence. A later authorized upload restored 26 previously absent canonical photos: Luna 5, Moe 14, Mei 7. All were read back from R2 and matched normalized local SHA-256, size and MIME type. Their 26 Astro references now use members/{member}/official-photos/ flat canonical keys. No existing R2 object was deleted or overwritten. Of the original 66 dangling Astro photo paths, 6 were corrected during path synchronization and these 26 are now restored, leaving 34 for other members. Old-site and external references were not changed in this upload task. See graduated-members-photo-upload-report.md and graduated-members-photo-upload-mapping.csv for exact resources, format conversion and execution evidence.

## Urara photo restoration addendum

A subsequent authorized restoration uploaded 9 exact new WebP objects under members/urara/official-photos/: 1st album and singles 1–8. Every object passed actual GET/SHA-256/size/MIME validation. Existing R2 objects were not overwritten or deleted. Astro and old Wiki each replaced 8 former missing single-photo paths and added the distinct 1st-album photo. The post-graduation portrait photo/urara/urara.jpg was not supplied and remains unresolved; it was not substituted with the album photo. Original audit evidence above remains historical. See urara-photo-upload-report.md.
