# Phase 1.1 — Missing-Key Triage

生成 UTC：2026-11-08T03:05:47.564510+00:00。逐条读取实际 referenced-key-not-found.csv 的 66 行，全部为运行时成员 Markdown 的 DATA_REFERENCE；逐行验证 source_file 与 line_number 仍包含原 Key。对每一行分别查询两个完整 Inventory，而非从主桶无结果推导两桶无结果。

主桶原 Key 命中 0；旧桶原 Key 命中 5（全部 Mina）；两桶均无原 Key 61。此处「无」仅指已保存的完整清单快照精确 Key 查询无结果，不是当前实时全网资源不存在的断言。没有重新列举 R2，也没有抓取旧外部 URL。

## 调查结果

| Category | Reference rows |
| --- | --- |
| EXTERNAL_SOURCE_UNVERIFIED | 28 |
| LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | 23 |
| LIKELY_STALE_REFERENCE | 5 |
| LIKELY_EXTENSION_MISMATCH | 1 |
| PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | 9 |

5+1+23+28+9=66；除 Mina 外，1+23+28+9=61。所有条目均有逐行证据、两个精确查询结果和同成员候选检查，详见同名 CSV。

- **Mina 5 条：LIKELY_STALE_REFERENCE。** 指定 canonical 主桶路径都存在，旧桶原 Key 都存在，二者 ETag+Size 匹配；当前 Markdown 仍引用旧 Key。binary equality 未验证，需审查而非直接修改内容。
- **Ruri 1 条：LIKELY_EXTENSION_MISMATCH。** 原 photo/ruri/ruri-1st.webp 两桶均无；photo/ruri/ruri-1st.jpg 两桶及本地旧站均存在。同成员同 stem 支持扩展名差异候选，不能证明缺失 .webp 的内容身份。candidate_etag_match=NOT_COMPARABLE_OLD_KEY_ABSENT；候选 .jpg 两桶之间 ETag+Size 匹配单独记录，不能混同这两种比较。
- **23 条：LOCAL_SOURCE_AVAILABLE_NOT_IN_R2。** 对应旧站 docs/assets/<old_key> 是真实本地 JPEG，已核实 JPEG 文件头并记录每个文件的大小与 SHA-256；两桶没有原 Key，也没有同成员同 stem 的非零对象。不能再笼统称为资源完全丢失。旧站文件身份与后续恢复方案须人工确认；本次没有上传或改变引用。
- **28 条：EXTERNAL_SOURCE_UNVERIFIED。** 两桶无精确 Key、本地无同路径文件；每条都找到旧 Markdown 中 nananiji.zzzhxxx.top 的具体来源地址及行号。这些旧地址并非本次两个桶的既定映射，未测试当前可用性；不得称作已确认删除或全网失踪。
- **Urara 9 条：PRIMARY_ORIGIN_REFERENCE_UNRESOLVED。** 两桶和本地旧站都无对应 Key/同成员同 stem 候选；旧 Markdown 本身指向 res.227wiki.eu.org。需要历史来源调查，尚无可确认替代对象。

成员分布：

| Member | Rows | Classifications |
| --- | --- | --- |
| emma | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| luna | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| mao | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| mei | 7 | {"EXTERNAL_SOURCE_UNVERIFIED":7} |
| mina | 5 | {"LIKELY_STALE_REFERENCE":5} |
| moe | 14 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":11} |
| nao | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| rino | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| ruri | 1 | {"LIKELY_EXTENSION_MISMATCH":1} |
| satsuki | 5 | {"EXTERNAL_SOURCE_UNVERIFIED":3,"LOCAL_SOURCE_AVAILABLE_NOT_IN_R2":2} |
| urara | 9 | {"PRIMARY_ORIGIN_REFERENCE_UNRESOLVED":9} |

## 全部 66 条逐项结论

| ID | Old Key | Primary exact | Legacy exact | Existing candidate Key | Classification | Current Markdown |
| --- | --- | --- | --- | --- | --- | --- |
| M001 | photo/emma/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/emma.md:54 |
| M002 | photo/emma/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/emma.md:57 |
| M003 | photo/emma/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/emma.md:60 |
| M004 | photo/emma/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/emma.md:63 |
| M005 | photo/emma/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/emma.md:66 |
| M006 | photo/luna/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/luna.md:49 |
| M007 | photo/luna/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/luna.md:52 |
| M008 | photo/luna/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/luna.md:55 |
| M009 | photo/luna/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/luna.md:58 |
| M010 | photo/luna/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/luna.md:61 |
| M011 | photo/mao/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mao.md:58 |
| M012 | photo/mao/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mao.md:61 |
| M013 | photo/mao/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mao.md:64 |
| M014 | photo/mao/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/mao.md:67 |
| M015 | photo/mao/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/mao.md:70 |
| M016 | photo/mei/hikari.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:54 |
| M017 | photo/mei/yui.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:57 |
| M018 | photo/mei/4th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:60 |
| M019 | photo/mei/3rd.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:63 |
| M020 | photo/mei/2nd.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:66 |
| M021 | photo/mei/1st.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:69 |
| M022 | photo/mei/first.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/mei.md:72 |
| M023 | photo/mina/2nd-album.jpg | False | True | members/mina/official-photos/albums/2nd-album.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:38 |
| M024 | photo/mina/11th.jpg | False | True | members/mina/official-photos/singles/11th.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:41 |
| M025 | photo/mina/10th.webp | False | True | members/mina/official-photos/singles/10th.webp | LIKELY_STALE_REFERENCE | src/content/members/mina.md:44 |
| M026 | photo/mina/9th-2.jpg | False | True | members/mina/official-photos/singles/9th-v2.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:47 |
| M027 | photo/mina/9th.jpg | False | True | members/mina/official-photos/singles/9th.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:50 |
| M028 | photo/moe/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/moe.md:52 |
| M029 | photo/moe/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/moe.md:55 |
| M030 | photo/moe/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/moe.md:58 |
| M031 | photo/moe/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:61 |
| M032 | photo/moe/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:64 |
| M033 | photo/moe/8th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:67 |
| M034 | photo/moe/1st-album.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:70 |
| M035 | photo/moe/7th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:73 |
| M036 | photo/moe/6th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:76 |
| M037 | photo/moe/5th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:79 |
| M038 | photo/moe/4th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:82 |
| M039 | photo/moe/3rd.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:85 |
| M040 | photo/moe/2nd.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:88 |
| M041 | photo/moe/1st.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/moe.md:91 |
| M042 | photo/nao/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/nao.md:54 |
| M043 | photo/nao/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/nao.md:57 |
| M044 | photo/nao/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/nao.md:60 |
| M045 | photo/nao/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/nao.md:63 |
| M046 | photo/nao/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/nao.md:66 |
| M047 | photo/rino/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/rino.md:58 |
| M048 | photo/rino/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/rino.md:61 |
| M049 | photo/rino/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/rino.md:64 |
| M050 | photo/rino/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/rino.md:67 |
| M051 | photo/rino/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/rino.md:70 |
| M052 | photo/ruri/ruri-1st.webp | False | False | photo/ruri/ruri-1st.jpg | LIKELY_EXTENSION_MISMATCH | src/content/members/ruri.md:73 |
| M053 | photo/satsuki/2nd-album.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/satsuki.md:54 |
| M054 | photo/satsuki/11th.jpg | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/satsuki.md:57 |
| M055 | photo/satsuki/10th.webp | False | False | NONE_CONFIRMED | EXTERNAL_SOURCE_UNVERIFIED | src/content/members/satsuki.md:60 |
| M056 | photo/satsuki/9th-2.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/satsuki.md:63 |
| M057 | photo/satsuki/9th.jpg | False | False | NONE_CONFIRMED | LOCAL_SOURCE_AVAILABLE_NOT_IN_R2 | src/content/members/satsuki.md:66 |
| M058 | photo/urara/urara.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:45 |
| M059 | photo/urara/8th.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:48 |
| M060 | photo/urara/7th.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:51 |
| M061 | photo/urara/6th.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:54 |
| M062 | photo/urara/5th.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:57 |
| M063 | photo/urara/4th.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:60 |
| M064 | photo/urara/3rd.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:63 |
| M065 | photo/urara/2nd.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:66 |
| M066 | photo/urara/1st.jpg | False | False | NONE_CONFIRMED | PRIMARY_ORIGIN_REFERENCE_UNRESOLVED | src/content/members/urara.md:69 |

## 各条可定位的补充证据

| ID | Local exact source / candidate | Legacy source locations | Old source URLs | Verification |
| --- | --- | --- | --- | --- |
| M001 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:35 | ["https://nananiji.zzzhxxx.top/assets/photo/emma/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M002 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:39 | ["https://nananiji.zzzhxxx.top/assets/photo/emma/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M003 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:43 | ["https://nananiji.zzzhxxx.top/assets/photo/emma/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M004 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/emma/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:47 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M005 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/emma/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:51 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M006 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:30 | ["https://nananiji.zzzhxxx.top/assets/photo/luna/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M007 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:34 | ["https://nananiji.zzzhxxx.top/assets/photo/luna/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M008 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:38 | ["https://nananiji.zzzhxxx.top/assets/photo/luna/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M009 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/luna/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:42 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M010 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/luna/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:46 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M011 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:34 | ["https://nananiji.zzzhxxx.top/assets/photo/mao/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M012 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:38 | ["https://nananiji.zzzhxxx.top/assets/photo/mao/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M013 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:42 | ["https://nananiji.zzzhxxx.top/assets/photo/mao/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M014 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mao/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:46 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M015 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mao/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:50 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M016 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:11 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/hikari.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M017 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:15 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/yui.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M018 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:19 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/4th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M019 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:23 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/3rd.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M020 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:27 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/2nd.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M021 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:31 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/1st.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M022 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mei.md:35 | ["https://nananiji.zzzhxxx.top/assets/photo/mei/first.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M023 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:10 | ["https://nananiji.zzzhxxx.top/assets/photo/mina/2nd-album.jpg!compress"] | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| M024 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:14 | ["https://nananiji.zzzhxxx.top/assets/photo/mina/11th.jpg!compress"] | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| M025 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:18 | ["https://nananiji.zzzhxxx.top/assets/photo/mina/10th.webp!compress"] | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| M026 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mina/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:22 | [] | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| M027 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/mina/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:26 | [] | METADATA_MATCH_ONLY_BINARY_UNVERIFIED |
| M028 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:23 | ["https://nananiji.zzzhxxx.top/assets/photo/moe/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M029 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:27 | ["https://nananiji.zzzhxxx.top/assets/photo/moe/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M030 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:31 | ["https://nananiji.zzzhxxx.top/assets/photo/moe/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M031 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:35 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M032 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:38 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M033 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/8th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:42 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M034 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/1st-album.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:46 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M035 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/7th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:50 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M036 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/6th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:54 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M037 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/5th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:58 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M038 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/4th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:62 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M039 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/3rd.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:66 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M040 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/2nd.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:70 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M041 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/moe/1st.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:74 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M042 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:34 | ["https://nananiji.zzzhxxx.top/assets/photo/nao/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M043 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:38 | ["https://nananiji.zzzhxxx.top/assets/photo/nao/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M044 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:42 | ["https://nananiji.zzzhxxx.top/assets/photo/nao/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M045 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/nao/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:46 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M046 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/nao/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:50 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M047 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:34 | ["https://nananiji.zzzhxxx.top/assets/photo/rino/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M048 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:38 | ["https://nananiji.zzzhxxx.top/assets/photo/rino/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M049 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:42 | ["https://nananiji.zzzhxxx.top/assets/photo/rino/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M050 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/rino/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:46 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M051 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/rino/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:50 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M052 | ["/Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/ruri/ruri-1st.jpg"] | No exact old-path occurrence | [] | SAME_MEMBER_SAME_STEM_ONLY_OLD_CONTENT_UNAVAILABLE |
| M053 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:37 | ["https://nananiji.zzzhxxx.top/assets/photo/satsuki/2nd-album.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M054 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:41 | ["https://nananiji.zzzhxxx.top/assets/photo/satsuki/11th.jpg!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M055 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:45 | ["https://nananiji.zzzhxxx.top/assets/photo/satsuki/10th.webp!compress"] | BOTH_INVENTORIES_CHECKED_EXTERNAL_NOT_FETCHED |
| M056 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/satsuki/9th-2.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:49 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M057 | /Users/astral/Desktop/Projects/227WiKi/docs/assets/photo/satsuki/9th.jpg | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:53 | [] | BOTH_INVENTORIES_CHECKED_LOCAL_JPEG_PRESENT |
| M058 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:13 | ["https://res.227wiki.eu.org/photo/urara/urara.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M059 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:17 | ["https://res.227wiki.eu.org/photo/urara/8th.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M060 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:21 | ["https://res.227wiki.eu.org/photo/urara/7th.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M061 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:25 | ["https://res.227wiki.eu.org/photo/urara/6th.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M062 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:29 | ["https://res.227wiki.eu.org/photo/urara/5th.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M063 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:33 | ["https://res.227wiki.eu.org/photo/urara/4th.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M064 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:37 | ["https://res.227wiki.eu.org/photo/urara/3rd.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M065 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:41 | ["https://res.227wiki.eu.org/photo/urara/2nd.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |
| M066 | [] | /Users/astral/Desktop/Projects/227WiKi/docs/member/urara.md:45 | ["https://res.227wiki.eu.org/photo/urara/1st.jpg"] | BOTH_INVENTORIES_CHECKED_NO_LOCAL_SOURCE |

candidate_new_key 仅填写已有且有身份线索的对象（5 个 Mina canonical Key、1 个 Ruri .jpg），其余留空。不会将同名但其他成员、其他发行期或 Archive 文件猜作替代项。完整同成员库存范围、同 stem 查询结果、本地哈希及原始引用行均在 CSV 中逐行保留。

## 限制及下一步审查

这些都是报告建议，不是迁移操作；没有生成执行计划、命令或对象写入。本地 JPEG 存在不证明它已在任何 R2 Key 上传，也不等于内容/授权已确认。外部来源没有被请求，当前健康状态未知。Mina 与头像仍只有元数据候选证据；Ruri 的旧 .webp 缺失导致内容无法比较。请先审查 human-review-worklist.csv，再决定是否另行授权后续工作。
