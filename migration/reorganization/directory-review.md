# 227wiki Directory Depth Review

## Scope

This review covers only non-Archive resources in the 227wiki Bucket. The archive/** namespace, 227wiki-res, and all other Buckets are excluded. Original and intermediate Object Keys remain in place as rollback copies.

## Directories flattened

| Previous layout | Final layout | Reason |
|---|---|---|
| members/{id}/official-photos/singles/{release}/{file} | members/{id}/official-photos/{release-and-version}.{ext} | Release leaf folders usually held one or two images. |
| members/{id}/official-photos/albums/{release}/{file} | members/{id}/official-photos/{release}.{ext} | Album leaf folders held one image. |
| members/{id}/official-photos/other/{file} | members/{id}/official-photos/{file} | Other was a one-to-three-file wrapper, not a useful business collection. |
| members/{id}/profile/avatars/sets/{set}/avatar.jpg | members/{id}/profile/avatars/{set}.jpg | The sets and avatar levels were redundant. |
| members/{id}/audio/voice-samples/{set}/{file} | members/{id}/voice-samples/{set-and-file}.ext | Set identity is retained in the filename; no extra audio wrapper is needed. |
| members/{id}/videos/free-talk/{file} | members/{id}/free-talk.mp4 | One Free Talk video per member. |
| music/{singles or albums}/{release}/artwork/{editions}/{edition}/cover.ext | music/{singles or albums}/{release-and-edition}-cover.ext | Artwork and edition folders each held one cover. |
| events/{year}/{event}/key-visuals/poster.ext | events/{event-id}-poster.ext | Event ID already includes the year; key-visuals held one poster. |
| photo/live/{event-subfolder}/{file} | events/{event-id}-{asset-role}.{ext} | Event subfolders held one or two files. |
| assets/{member}-sig.svg and signature/oto-sig.svg | members/{id}/profile/signature*.svg | Member signatures belong with the member profile. |
| photo/avatar/{set}/{member}.jpg | members/{id}/profile/avatars/{set}.jpg | Group all avatar eras under each member. |

## Naming decisions

- Single and album official photos are flat within each member's official-photos directory. Release identity is encoded in filenames, such as 13th-single.jpg, 1st-album.webp, and 9th-single-v2.webp.
- Avatar files are 16th.jpg, graduated.jpg, and 3rd-generation-debut.jpg. The latter specifically means the third-generation members' debut-era official avatar, not a third revision.
- Voice sample set labels remain in filenames (current-1.m4a, dialogue-1.mp4, hibiki.mp3).
- Music release editions remain distinct (10th-single-limited-a-cover.webp, 10th-single-first-press-cover.webp).
- Event posters and secondary images use event-specific filenames at the events root.
- File extensions and original binary contents are preserved.

## Directories intentionally retained

- assets/home contains a real collection of homepage resources, so it is not a one-file leaf directory.
- photo/tv/keisanchu contains three related program resources; its program grouping is meaningful and is not flattened as part of this depth pass.
- The old photo/songs single and album collections are replaced by music/singles and music/albums.
- Unknown Site, Program, and miscellaneous assets remain untouched until their ownership or purpose is established.

## Validation before execution

The mapping contains 333 objects: 256 previously copied objects whose intermediate target keys will be flattened, 71 previously unclassified Members resources, five existing Mina canonical-candidate objects, and one additional 2020 Anniversary Live image. The mapping has no duplicate target keys, no source missing from the historical inventory, and no target collision in that snapshot. A live R2 preflight also confirmed all 333 sources exist with unchanged size, ETag, Last Modified, Content-Type and storage class, and all 333 final target keys are currently absent.

## Safety

Copy only. Do not delete or overwrite source or intermediate objects. Do not modify archive/**, 227wiki-res, or other Buckets. Update Astro references only after each final target is verified. Keep all previous keys for rollback.

## Low-count directory audit from the original 227wiki inventory

The original non-Archive inventory contained 18 directories with only one or two descendant objects. All 18 are covered by the final mapping:

- audio/voicesample/chiharu, audio/voicesample/moe, audio/voicesample/nagomi: moved into each member's flat voice-samples collection.
- members/mina/official-photos/albums: flattened into Mina's official-photos directory.
- photo/alice, photo/haruka, photo/iko, photo/julie, photo/mana, photo/minami, photo/mirei, photo/misaki, photo/moe: moved into member-owned official-photos paths without per-member release folders.
- photo/live/a2020, photo/live/birthdayevent2019, photo/live/muzui2020, photo/live/warikirenai2018: flattened to event-specific files under events/.
- signature/: the single Oto signature moved into members/oto/profile/.

The generated intermediate targets from the first migration also contained one-file release/artwork/edition/key-visual folders. These have all been replaced by the flat final keys in this mapping.

No one- or two-file wrapper directory is present in the final 333-key mapping. The profile/avatars and voice-samples directories are retained because they represent actual resource types, not per-file or per-release wrappers.
