# 227Wiki R2 Phase 1 — Asset Inventory

状态：COMPLETE_WITH_REVIEW（全量只读列举及本地扫描完成；映射等待人工审查）。

生成时间 UTC：2026-11-08T02:42:33.181Z。数据来源：Cloudflare plugin GET captures, validated offline replay。

## Inventory overview

| Bucket | Objects | Bytes | GiB |
| --- | --- | --- | --- |
| 227wiki | 13127 | 7470319978 | 6.9573 |
| 227wiki-res | 287 | 284844421 | 0.2653 |
| TOTAL | 13414 | 7755164399 | 7.2226 |

## Pagination evidence

| Bucket | Pages | Termination | Objects |
| --- | --- | --- | --- |
| 227wiki | 14 | MISSING_INFO_EMPTY_BOUNDARY_PROBE | 13127 |
| 227wiki-res | 1 | MISSING_INFO_EMPTY_BOUNDARY_PROBE | 287 |

is_truncated=true 时严格继续 cursor 分页，重复 Key、重复/缺失 cursor、空的截断页均视为失败。实际末页可能省略 result_info；本次保存原始响应，并额外以最后一个 Key 的 start_after 请求得到空结果证明末尾。该状态明确记录为 MISSING_INFO_EMPTY_BOUNDARY_PROBE，未伪造 is_truncated=false。列举不是事务快照，不能证明其他操作者在盘点期间未改变数据。

## Classification

| Category | Objects | Percent |
| --- | --- | --- |
| Archive | 12749 | 95.04% |
| Member | 362 | 2.70% |
| Avatar | 83 | 0.62% |
| Music | 50 | 0.37% |
| Event | 21 | 0.16% |
| Program | 19 | 0.14% |
| Audio | 65 | 0.48% |
| Branding | 18 | 0.13% |
| Site | 22 | 0.16% |
| Unknown | 25 | 0.19% |

| Status | Objects |
| --- | --- |
| KEEP | 12749 |
| MOVE | 0 |
| REVIEW | 362 |
| UNUSED | 303 |

Member 目录以 src/content/members 的实际成员 ID 为依据。其余分类只是 Key 前缀的初步标签，不表示已确认每个文件用途。Archive 共 12749 个对象强制 KEEP，包含目录标记与重复候选；old_key 与 proposed_new_key 逐字相同。

## Anomalies

| Metric | Count |
| --- | --- |
| Duplicate candidate groups | 300 |
| Duplicate candidate objects | 933 |
| Within-bucket groups (may overlap cross-bucket) | 57 |
| Cross-bucket groups | 244 |
| Zero-byte objects | 328 |
| Folder markers | 45 |
| Zero-byte files excluding markers | 283 |
| MIME mismatches | 0 |
| Missing Content-Type | 21 |
| Generic Content-Type | 29 |
| Unknown extension MIME checks | 1 |
| Extension anomaly objects | 6 |

本次 283 个非目录零字节 Archive 文件仍为 KEEP；空文件与目录标记须分别复核。节目 SVG 等具体重复关系见 duplicates.csv；未验证二进制内容，未合并。

所有重复均为 ETag + Size 的 DUPLICATE_CANDIDATE / UNVERIFIED，不是已验证相同内容。没有下载内容或发起逐对象 HEAD。Content-Type 仅来自 R2 Metadata；缺失值留空。mime-mismatches.csv 包含所有非 MATCH 状态，须按 mime_match 区分真实不匹配、缺失、通用类型与未知扩展名。目录标记缺失 MIME 不等于损坏文件。多点文件名仅提示复核，不证明扩展名错误。

## Astro references

| Metric | Count |
| --- | --- |
| Scanned files | 640 |
| Reference rows (including supporting evidence) | 437 |
| Confirmed static reference rows | 391 |
| Objects with confirmed static references | 290 |
| Objects with multiple reference locations | 18 |
| Objects without static references (including KEEP archives) | 13124 |
| Objects matching dynamic prefixes (not confirmed use) | 38 |
| Dynamic expression rows | 29 |
| Referenced missing-key rows | 66 |
| Manual review objects (REVIEW plus Unknown) | 362 |

扫描 Git 已跟踪及未忽略文件，包含当前未提交的内容；已删除文件不读取。scan-coverage.csv 记录全部读取文件及 SHA-256；不读取 symlink、凭证、依赖、构建目录、自动生成的盘点工具及其测试/报告。Runtime source 与 docs/scripts/tests 的辅助证据分开：后者保留但不作为已确认运行时引用。外部 URL 单独输出，不用路径后缀将其误配到 R2。未请求任何其他桶，也未抓取外部 URL。

### 具体发现与用途证据

- src/config/site.ts 将 resourceBaseUrl 设为 res.227wiki.eu.org；已读取允许桶的 custom domains，确认此域名启用于 227wiki，227wiki-res 当前无自定义域名。相同 Key 不自动给两个桶都计入引用。
- src/content/members/sally.md 的 officialPhotos 明确标出 photo/sally/13th.jpg 为「13单」，src/components/wiki/member/MemberInfobox.astro 将 photo.path 传入 resourceUrl。可确认该文件是成员公式照；最终目录层级待批准，proposed_new_key 暂留空。其他已引用成员照的用途也可从对应 officialPhotos 字段复核。
- src/lib/member-avatars.ts 使用 photo/avatar/${folder}/${member.id}.jpg；src/config/member-avatars.ts 配置 activeSet=16th。动态表达式保留 REVIEW，不展开猜测成一个确定 Key。所有匹配该前缀的对象列为动态候选，不表示全部被运行时使用。
- src/lib/assets.ts 是通用 URL helper，组件消费 cover、poster、image、logo、avatar 和 voice sample 数据。动态消费者全部保留在 dynamic-references.csv；无字面量前缀的运行时数据流不能由文本扫描证明已穷尽。
- 签名由 src/lib/signatures.ts 的 import.meta.glob 读取本地 src/assets/members/*.svg。content 中 signature: xxx-sign.svg 不能作为 R2 assets/*-sig.svg 或 signature/** 的使用证据。
- 主桶已有 5 个 members/mina/official-photos/** 对象，本次未创建或修改；该前缀中 5 个对象未找到静态引用，因用途证据不足仍为 Unknown / REVIEW。不得因新旧目录并存自动删除或继续迁移。
- external-references.csv 保留 files.227wiki.eu.org、nananiji.zzzhxxx.top 等域名线索，但没有证据将它们指向两个允许桶；未来可结合这些站点配置复核，不自动并入主桶。
- referenced-key-not-found.csv 的 66 条记录表示静态 Key 在完整主桶清单中未找到；需要逐条核实拼写、旧引用或尚未上传，当前没有修改 URL 或上传文件。

## Migration readiness

所有 Archive 已明确 KEEP。已确认引用对象可以讨论目标目录方案，但没有批准的最终目录结构，因此本次 MOVE=0；没有机械替换目录或把示例当作全局规则。REVIEW=362，Unknown=25，UNUSED=303。UNUSED 仅指当前仓库未发现静态引用，不能据此删除；archive 永不进入 UNUSED。重复组独立记录，不覆盖 Archive KEEP，也不自动合并跨桶对象。

人工优先复核：referenced-key-not-found.csv；review-needed.csv；动态头像与通用数据流；Unknown 对象；Legacy 桶的历史站点使用情况；重复组（包括目录标记组）的真实内容关系；MIME 与异常扩展名。不得基于本报告直接执行任何对象迁移。

## File types and capacities

| Bucket / extension | Objects | Bytes |
| --- | --- | --- |
| 227wiki / jpg | 11290 | 3752848320 |
| 227wiki / txt | 1048 | 363472 |
| 227wiki / mp4 | 302 | 3419194067 |
| 227wiki / png | 256 | 253450045 |
| 227wiki / webp | 131 | 15839842 |
| 227wiki-res / webp | 111 | 9818840 |
| 227wiki-res / jpg | 89 | 25076140 |
| 227wiki / svg | 49 | 368055 |
| 227wiki-res / (none) | 37 | 0 |
| 227wiki-res / mp4 | 20 | 221351711 |
| 227wiki / jpeg | 15 | 6108518 |
| 227wiki / m4a | 13 | 2104876 |
| 227wiki-res / m4a | 13 | 2104876 |
| 227wiki / (none) | 12 | 80590 |
| 227wiki-res / jpeg | 10 | 2561509 |
| 227wiki-res / png | 3 | 4778921 |
| 227wiki / com | 2 | 19390 |
| 227wiki / csv | 2 | 640289 |
| 227wiki / log | 2 | 150816 |
| 227wiki / md | 2 | 1468 |
| 227wiki / mp3 | 2 | 3331910 |
| 227wiki-res / mp3 | 2 | 3331910 |
| 227wiki / ts | 1 | 15818320 |
| 227wiki-res / svg | 1 | 2194 |
| 227wiki-res / ts | 1 | 15818320 |

## Directory prefixes and capacities

| Bucket / prefix | Objects | Bytes |
| --- | --- | --- |
| 227wiki / archive/x/@oto_amaya227/ | 1086 | 659251543 |
| 227wiki / archive/instagram/cure_rinochi/ | 1034 | 496844341 |
| 227wiki / archive/x/moepiyo_227/ | 1019 | 307786042 |
| 227wiki / archive/instagram/asaoka_mao__/ | 1004 | 377662740 |
| 227wiki / archive/x/mina_kiyoi227/ | 842 | 382195178 |
| 227wiki / archive/instagram/__shiro227/ | 812 | 133188809 |
| 227wiki / archive/instagram/sallyamaki/ | 700 | 1906913243 |
| 227wiki / archive/blog/mao/ | 687 | 356333023 |
| 227wiki / archive/blog/luna/ | 682 | 263881928 |
| 227wiki / archive/blog/moe/ | 497 | 87443635 |
| 227wiki / archive/blog/nagomi/ | 446 | 172355055 |
| 227wiki / archive/blog/kanae/ | 393 | 142078776 |
| 227wiki / archive/instagram/nao_aikawa227/ | 362 | 232742001 |
| 227wiki / archive/blog/sally/ | 336 | 65217852 |
| 227wiki / archive/instagram/kawase_uta/ | 323 | 570470133 |
| 227wiki / archive/blog/minami/ | 314 | 193290880 |
| 227wiki / archive/blog/reina/ | 295 | 60213004 |
| 227wiki / archive/blog/satsuki/ | 247 | 95912332 |
| 227wiki / archive/blog/iko/ | 237 | 132405709 |
| 227wiki / archive/blog/nao/ | 233 | 95355459 |
| 227wiki / archive/blog/alice/ | 150 | 82415736 |
| 227wiki / archive/instagram/luna.shijo/ | 144 | 52759583 |
| 227wiki / archive/instagram/moepiyo227/ | 140 | 23308400 |
| 227wiki / archive/instagram/shiina_satsuki227/ | 133 | 35414283 |
| 227wiki / archive/blog/mana/ | 121 | 45679851 |
| 227wiki / archive/blog/misaki/ | 90 | 42238031 |
| 227wiki / archive/blog/rino/ | 87 | 36356873 |
| 227wiki / archive/blog/julie/ | 82 | 43240405 |
| 227wiki / archive/blog/haruka/ | 65 | 25783863 |
| 227wiki / archive/blog/uta/ | 64 | 14959339 |
| 227wiki / archive/blog/mirei/ | 53 | 25952620 |
| 227wiki / photo/songs/single/ | 47 | 8248409 |
| 227wiki / archive/x/moepiyo_227/avatars/ | 41 | 1507100 |
| 227wiki / assets/ | 31 | 379691 |
| 227wiki-res / photo/avatar/ | 29 | 3627360 |
| 227wiki / assets/home/ | 21 | 26230 |
| 227wiki / photo/sally/ | 21 | 1543308 |
| 227wiki-res / photo/sally/ | 21 | 1518612 |
| 227wiki / photo/nagomi/ | 19 | 4897589 |
| 227wiki-res / photo/avatar/16th/ | 16 | 2581788 |
| 227wiki-res / photo/reina/ | 16 | 1801721 |
| 227wiki / photo/avatar/16th/ | 15 | 2581788 |
| 227wiki / photo/reina/ | 15 | 1801721 |
| 227wiki / photo/uta/ | 15 | 4138261 |
| 227wiki / archive/blog/mina/ | 14 | 4283928 |
| 227wiki / photo/avatar/graduated/ | 14 | 1442182 |
| 227wiki / photo/kanae/ | 14 | 2523295 |
| 227wiki-res / audio/voicesample/sally/new/ | 14 | 2104876 |
| 227wiki-res / photo/kanae/ | 14 | 2523295 |
| 227wiki / audio/voicesample/sally/new/ | 13 | 2104876 |
| 227wiki-res / photo/mizuha/ | 12 | 1031132 |
| 227wiki / photo/mizuha/ | 11 | 1031132 |
| 227wiki / photo/ruri/ | 11 | 1170479 |
| 227wiki-res / photo/ruri/ | 10 | 905488 |
| 227wiki / photo/aina/ | 9 | 2293053 |
| 227wiki / photo/avatar/3rd/ | 9 | 555194 |
| 227wiki / photo/chiharu/ | 9 | 3055281 |
| 227wiki-res / photo/aina/ | 9 | 2293053 |
| 227wiki-res / photo/chiharu/ | 9 | 3055281 |
| 227wiki / archive/blog/oto/ | 7 | 2526572 |
| 227wiki / video/freetalk/ | 7 | 231926483 |
| 227wiki-res / audio/voicesample/sally/ | 7 | 1871922 |
| 227wiki-res / photo/emma/ | 7 | 971263 |
| 227wiki-res / photo/mao/ | 7 | 866483 |
| 227wiki-res / photo/nao/ | 7 | 959353 |
| 227wiki-res / photo/rino/ | 7 | 913168 |
| 227wiki-res / photo/satsuki/ | 7 | 942429 |
| 227wiki-res / photo/uta/ | 7 | 862495 |
| 227wiki-res / video/freetalk/ | 7 | 231926483 |
| 227wiki / audio/voicesample/sally/ | 6 | 1871922 |
| 227wiki / photo/emma/ | 6 | 971263 |
| 227wiki / photo/mao/ | 6 | 866483 |
| 227wiki / photo/nao/ | 6 | 959353 |
| 227wiki / photo/rino/ | 6 | 913168 |
| 227wiki / photo/satsuki/ | 6 | 942429 |
| 227wiki-res / photo/oto/ | 6 | 1644754 |
| 227wiki / archive/blog/emma/ | 5 | 1666894 |
| 227wiki / photo/oto/ | 5 | 1644754 |
| 227wiki-res / photo/luna/ | 5 | 604287 |
| 227wiki-res / photo/mina/ | 5 | 1839090 |
| 227wiki-res / photo/nagomi/ | 5 | 675961 |
| 227wiki / members/mina/official-photos/singles/ | 4 | 1528739 |
| 227wiki / photo/live/ | 4 | 1053175 |
| 227wiki / photo/luna/ | 4 | 604287 |
| 227wiki / photo/tv/keisanchu/ | 4 | 472441 |
| 227wiki-res / audio/voicesample/kanae/ | 4 | 1259868 |
| 227wiki-res / audio/voicesample/uta/ | 4 | 1364308 |
| 227wiki-res / photo/live/ | 4 | 1053175 |
| 227wiki / audio/voicesample/kanae/ | 3 | 1259868 |
| 227wiki / audio/voicesample/uta/ | 3 | 1364308 |
| 227wiki / photo/songs/album/ | 3 | 555060 |
| 227wiki-res / audio/voicesample/moe/ | 3 | 747450 |
| 227wiki-res / photo/alice/ | 3 | 207746 |
| 227wiki-res / photo/haruka/ | 3 | 192944 |
| 227wiki-res / photo/iko/ | 3 | 187324 |
| 227wiki-res / photo/julie/ | 3 | 202712 |
| 227wiki-res / photo/mana/ | 3 | 196704 |
| 227wiki-res / photo/minami/ | 3 | 176678 |
| 227wiki-res / photo/mirei/ | 3 | 202262 |
| 227wiki-res / photo/misaki/ | 3 | 186664 |
| 227wiki-res / photo/moe/ | 3 | 431133 |
| 227wiki / audio/voicesample/moe/ | 2 | 747450 |
| 227wiki / photo/alice/ | 2 | 207746 |
| 227wiki / photo/haruka/ | 2 | 192944 |
| 227wiki / photo/iko/ | 2 | 187324 |
| 227wiki / photo/julie/ | 2 | 202712 |
| 227wiki / photo/live/a2020/ | 2 | 4271631 |
| 227wiki / photo/mana/ | 2 | 196704 |
| 227wiki / photo/minami/ | 2 | 176678 |
| 227wiki / photo/mirei/ | 2 | 202262 |
| 227wiki / photo/misaki/ | 2 | 186664 |
| 227wiki / photo/moe/ | 2 | 431133 |
| 227wiki-res / audio/voicesample/nagomi/ | 2 | 520262 |
| 227wiki-res / photo/live/a2020/ | 2 | 4271631 |
| 227wiki-res / photo/live/birthdayevent2019/ | 2 | 663958 |
| 227wiki-res / photo/live/muzui2020/ | 2 | 370678 |
| 227wiki-res / photo/live/warikirenai2018/ | 2 | 362499 |
| 227wiki-res / signature/ | 2 | 2194 |
| 227wiki / (root) | 1 | 3912289 |
| 227wiki / archive/ | 1 | 0 |
| 227wiki / archive/instagram/ | 1 | 998 |
| 227wiki / archive/x/ | 1 | 470 |
| 227wiki / audio/voicesample/chiharu/ | 1 | 2811648 |
| 227wiki / audio/voicesample/nagomi/ | 1 | 520262 |
| 227wiki / members/mina/official-photos/albums/ | 1 | 310351 |
| 227wiki / photo/live/birthdayevent2019/ | 1 | 663958 |
| 227wiki / photo/live/muzui2020/ | 1 | 370678 |
| 227wiki / photo/live/warikirenai2018/ | 1 | 362499 |
| 227wiki / photo/member/ | 1 | 0 |
| 227wiki / photo/tv/ | 1 | 0 |
| 227wiki / signature/ | 1 | 2194 |
| 227wiki-res / (root) | 1 | 3912289 |
| 227wiki-res / archive/ | 1 | 0 |
| 227wiki-res / audio/ | 1 | 0 |
| 227wiki-res / audio/voicesample/ | 1 | 0 |
| 227wiki-res / audio/voicesample/chiharu/ | 1 | 2811648 |
| 227wiki-res / video/ | 1 | 0 |

## Acceptance checklist

- [x] 导出两个允许桶的全量 Object Inventory
- [x] 完整分页及末尾边界验证，保存原始响应
- [x] 识别桶内/跨桶重复候选（未验证内容）
- [x] 识别空对象与目录标记
- [x] 检查扩展名及 MIME
- [x] 全部对象初步分类，Archive 强制 KEEP
- [x] 扫描当前 Astro 仓库各类文件，记录静态与动态线索
- [x] 逐对象生成 Mapping，汇总 Unknown / Review
- [x] 生成全部 CSV、JSON 与总结
- [x] 重新读取报告，验证 CSV/JSON 解析、逐对象映射与 Archive KEEP 不变量（见 validation.json）
- [x] 本工具仅发起 GET 列举请求；本次 Cloudflare 工具仅 GET accounts、允许桶对象与允许桶域名
- [ ] 人工复核动态引用、缺失 Key、Unknown、Legacy 用途与最终目录方案
- [ ] 内容校验验证重复（本阶段未下载文件）

报告解析与文件数量校验结果见 validation.json。本阶段没有 R2 写入；没有进入 Phase 2。未进行全账号审计，不能替其他操作者保证对象/Metadata 期间没有变化。
