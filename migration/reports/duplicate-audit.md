# Phase 1.1 — Duplicate Audit

生成 UTC：2026-11-08T03:05:47.564510+00:00。基于现有完整快照；未重跑 R2 Listing。原 duplicates.csv、清单、映射和统计文件均保留不变。本 Addendum 修正普通重复统计口径。

## 统计对账

| Scope | Groups | Candidate objects |
| --- | --- | --- |
| Original report | 300 | 933 |
| D0001 zero-byte group (excluded) | 1 | 328 |
| Non-zero candidates | 299 | 605 |
| Cross-bucket | 243 | 486 |
| Within-bucket | 56 | 119 |

D0001 包括 291 个主桶对象、37 个旧桶对象。它们仅因零字节及相同 ETag 聚成一组，不作为普通可合并重复资源：其中 45 个目录标记、283 个非目录零字节文件（全部 Archive），独立审阅并保持现状。300−1=299；933−328=605。duplicate-candidates.csv 恰有 605 行，不包含 D0001；原报告没有修改。

| Disjoint non-zero class | Groups | Objects |
| --- | --- | --- |
| Cross / identical Key | 217 | 434 |
| Cross / different Key / Mina | 5 | 10 |
| Cross / different Key / avatars | 21 | 42 |
| Within / Archive | 53 | 113 |
| Within / Site Asset | 2 | 4 |
| Within / Program | 1 | 2 |

217+5+21=243；53+2+1=56；243+56=299。候选组数不是文件字节相同的证明；跨桶候选均只验证元数据。三组指定 SVG 另做六次只读 GET，已逐字节验证，每组内部相同；因此 3 组有字节证据、其余 296 组仍 UNVERIFIED。没有跨桶对象做二进制校验。

## 26 个跨桶不同 Key 组

| Group | Legacy Key | Primary existing Key | Classification | Evidence source |
| --- | --- | --- | --- | --- |
| D0087 | photo/mina/2nd-album.jpg | members/mina/official-photos/albums/2nd-album.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:38 |
| D0088 | photo/mina/10th.webp | members/mina/official-photos/singles/10th.webp | LIKELY_STALE_REFERENCE | src/content/members/mina.md:44 |
| D0089 | photo/mina/11th.jpg | members/mina/official-photos/singles/11th.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:41 |
| D0090 | photo/mina/9th-2.jpg | members/mina/official-photos/singles/9th-v2.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:47 |
| D0091 | photo/mina/9th.jpg | members/mina/official-photos/singles/9th.jpg | LIKELY_STALE_REFERENCE | src/content/members/mina.md:50 |
| D0118 | photo/avatar/alice.jpg | photo/avatar/3rd/alice.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0119 | photo/avatar/haruka.jpg | photo/avatar/3rd/haruka.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0120 | photo/avatar/iko.jpg | photo/avatar/3rd/iko.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0121 | photo/avatar/julie.jpg | photo/avatar/3rd/julie.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0122 | photo/avatar/mana.jpg | photo/avatar/3rd/mana.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0123 | photo/avatar/minami.jpg | photo/avatar/3rd/minami.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0124 | photo/avatar/mirei.jpg | photo/avatar/3rd/mirei.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0125 | photo/avatar/misaki.jpg | photo/avatar/3rd/misaki.jpg | LEGACY_PATH_CANDIDATE | 无主桶静态引用 |
| D0126 | photo/avatar/aina.jpg | photo/avatar/graduated/aina.jpg | LEGACY_PATH_CANDIDATE | src/content/members/aina.md:15 |
| D0127 | photo/avatar/chiharu.jpg | photo/avatar/graduated/chiharu.jpg | LEGACY_PATH_CANDIDATE | src/content/members/chiharu.md:15 |
| D0128 | photo/avatar/kanae.jpg | photo/avatar/graduated/kanae.jpg | LEGACY_PATH_CANDIDATE | src/content/members/kanae.md:15 |
| D0129 | photo/avatar/luna.jpg | photo/avatar/graduated/luna.jpg | LEGACY_PATH_CANDIDATE | src/content/members/luna.md:15 |
| D0130 | photo/avatar/mei.jpg | photo/avatar/graduated/mei.jpg | LEGACY_PATH_CANDIDATE | src/content/members/mei.md:48 |
| D0131 | photo/avatar/mina.jpg | photo/avatar/graduated/mina.jpg | LEGACY_PATH_CANDIDATE | src/content/members/mina.md:33 |
| D0132 | photo/avatar/mizuha.jpg | photo/avatar/graduated/mizuha.jpg | LEGACY_PATH_CANDIDATE | src/content/members/mizuha.md:15 |
| D0133 | photo/avatar/moe.jpg | photo/avatar/graduated/moe.jpg | LEGACY_PATH_CANDIDATE | src/content/members/moe.md:41 |
| D0134 | photo/avatar/nagomi.jpg | photo/avatar/graduated/nagomi.jpg | LEGACY_PATH_CANDIDATE | src/content/members/nagomi.md:37 |
| D0135 | photo/avatar/oto.jpg | photo/avatar/graduated/oto.jpg | LEGACY_PATH_CANDIDATE | src/content/members/oto.md:15 |
| D0136 | photo/avatar/reina.jpg | photo/avatar/graduated/reina.jpg | LEGACY_PATH_CANDIDATE | src/content/members/reina.md:41 |
| D0137 | photo/avatar/ruri.jpg | photo/avatar/graduated/ruri.jpg | LEGACY_PATH_CANDIDATE | src/content/members/ruri.md:15 |
| D0138 | photo/avatar/urara.jpg | photo/avatar/graduated/urara.jpg | LEGACY_PATH_CANDIDATE | src/content/members/urara.md:15 |

Mina 五条 officialPhotos 的当前路径逐行核实仍是旧 Key；旧桶存在原 Key，主桶已有指定 canonical Key，并匹配原始 ETag+Size。因此标为 LIKELY_STALE_REFERENCE，不能升级为已验证等价，也没有改 Markdown。完整证据见 missing-key-triage.csv。

头像 21 组为 LEGACY_PATH_CANDIDATE：第三代八人 alice、haruka、iko、julie、mana、minami、mirei、misaki；毕业成员十三人 aina、chiharu、kanae、luna、mei、mina、mizuha、moe、nagomi、oto、reina、ruri、urara。仅确认旧根路径与主桶分代路径的元数据关系，不宣称二进制相同或迁移已经完成。

其余七个旧根路径头像：emma、mao、nao、rino、sally、satsuki、uta。逐一查询主桶完整非零 ETag+Size 索引，均无相同元数据对象；各自同成员主桶 16th 头像确实存在，但 ETag 与 Size 都不同。它们属于 LEGACY_AVATAR_DIFFERENT_METADATA，可能是历史版本，不能当作 21 组的遗漏配对。七条具体 size/etag 与当前引用见 legacy-bucket-comparison.csv。

当前动态配置 src/config/member-avatars.ts 的 activeSet=16th，overrides 为空；src/lib/member-avatars.ts:13 拼接分代目录。3rd 历史候选不自动代表当前使用版本。CSV 分别列出当前静态引用与元数据候选，避免用动态规则替代逐对象证据。

## 三组桶内 SVG 的内容与逻辑用途

读取时间 UTC：2026-11-08T03:01:07.158Z。通过 Cloudflare 插件仅 GET 主桶这六个对象；字节长度分别与原清单一致。没有列举 Bucket、重新扫描库存或修改对象。SHA-256 外还直接比较了完整字节。

| Group | Bucket / Key | Inventory bytes | SHA-256 (targeted GET) | Astro static references |
| --- | --- | --- | --- | --- |
| D0055 | 227wiki / assets/home/logo.svg | 7237 | 688b3bfef3ad97846215d9547695e782457265d5a6ac3576fb0d76b0d6018983 | NONE_FOUND |
| D0055 | 227wiki / assets/logo.svg | 7237 | 688b3bfef3ad97846215d9547695e782457265d5a6ac3576fb0d76b0d6018983 | NONE_FOUND |
| Group | Bucket / Key | Inventory bytes | SHA-256 (targeted GET) | Astro static references |
| --- | --- | --- | --- | --- |
| D0056 | 227wiki / assets/home/topics_frame (1).svg | 612 | e872651815b5ccb058f44cfb8dfc9d7d9faf11e233c9fe2645302a6fa2b184eb | NONE_FOUND |
| D0056 | 227wiki / assets/home/topics_frame.svg | 612 | e872651815b5ccb058f44cfb8dfc9d7d9faf11e233c9fe2645302a6fa2b184eb | NONE_FOUND |
| Group | Bucket / Key | Inventory bytes | SHA-256 (targeted GET) | Astro static references |
| --- | --- | --- | --- | --- |
| D0286 | 227wiki / photo/tv/keisanchu/keisanchu.svg | 9178 | 82abb33bc870a9996789cacea49eae0c7a1e8341d60f56fd66cd8b4878b47330 | NONE_FOUND |
| D0286 | 227wiki / photo/tv/keisanchu/logo.svg | 9178 | 82abb33bc870a9996789cacea49eae0c7a1e8341d60f56fd66cd8b4878b47330 | src/content/tv/programs/keisanchu.md:10 |

### D0055 — 两个 logo

远程文件逐字节相同；同一品牌图形具有两个历史逻辑入口。旧站 /Users/astral/Desktop/Projects/227WiKi/mkdocs.yml:427 将 assets/logo.svg 用作全站 Logo，overrides/home.html:49、372 明确使用 R2 assets/home/logo.svg。当前 Astro 没有这两个 R2 Key 的静态引用；src/components/wiki/SocialLinks.astro:5 导入的是本地 @/assets/brand/227-logo.svg?url。判定：BYTE_IDENTICAL / POSSIBLE_COMPATIBILITY_ALIASES。历史用途支持保留不同入口，但尚不能证明所有外部依赖或 alias 设计意图；不是两个不同内容的图形资源，继续保留两 Key。

### D0056 — topics_frame 的两个名称

远程逐字节相同。旧站 docs/_static/css/style_v10.css:537、549、4149、4161 及 style_v7.css 等使用不带「 (1)」的 topics_frame.svg；带「 (1)」版本未发现引用。当前 Astro 两者均无静态引用。判定：BYTE_IDENTICAL / REDUNDANT_COPY_CANDIDATE；名称提示复制副本，但没有证据证明复制来源、故意兼容别名或可安全删除。保留两 Key。旧站 CSS 的站内路径并不能证明当前直接请求 R2，应仅作逻辑角色的历史证据。

### D0286 — Keisanchu 两个 Logo

远程逐字节相同。src/content/tv/programs/keisanchu.md:10 明确引用 photo/tv/keisanchu/logo.svg，由 src/pages/tv/[program]/index.astro:39 传入 ProgramHeader，并在 src/components/wiki/tv/ProgramHeader.astro:9 经 resourceUrl 渲染。keisanchu.svg 没有当前 Astro 静态引用。判定：BYTE_IDENTICAL / PROGRAM_LOGO_ALIAS_CANDIDATE；当前使用 logo.svg，另一个 Key 的兼容意图/旧调用方待确认。它们是同一个 Logo 的两个对象入口，不是两个不同节目图形；均保留。

### 本地旧站文件不能替代远程内容证明

| Local SVG | Local SHA-256 | Compared with same-key R2 body |
| --- | --- | --- |
| /Users/astral/Desktop/Projects/227WiKi/docs/assets/home/logo.svg | ae70624cd90140590ed29e7b673762c004547bd84ce3e6054f0f1f817b523528 | DIFFERENT |
| /Users/astral/Desktop/Projects/227WiKi/docs/assets/logo.svg | ae70624cd90140590ed29e7b673762c004547bd84ce3e6054f0f1f817b523528 | DIFFERENT |
| /Users/astral/Desktop/Projects/227WiKi/docs/assets/home/topics_frame (1).svg | e872651815b5ccb058f44cfb8dfc9d7d9faf11e233c9fe2645302a6fa2b184eb | SAME |
| /Users/astral/Desktop/Projects/227WiKi/docs/assets/home/topics_frame.svg | faad6ed6704d0974352c55d66801ebbf9f63009c73e8eb24f29bdb0179a0bbf5 | DIFFERENT |

部分旧站本地 SVG 与远程同 Key 文件字节不同，因此本次三组相等结论只来自六个实际 R2 GET 响应，没有用本地文件或 ETag 当作内容证明。

## Archive 不变量

两个原清单共 12,749 个 archive/** 对象，全部仍为 KEEP，原始 Key 不变。53 个非零 Archive 桶内候选组（113 个对象）均 KEEP；零字节组中的 Archive 也不例外。没有重新分类目录、合并或删除建议。

## 输入来源

| Input | SHA-256 |
| --- | --- |
| migration/reports/duplicates.csv | 0b7928411f7be3938c0dcb858ae81323ec1cedf17e2334286b14a4204084b21d |
| migration/reports/referenced-key-not-found.csv | 5a54a46d91c809d86f73a7e9458aee7505b3354092dd2b676550a399cc710e41 |
| migration/inventory/227wiki.csv | d234b140dab444bfc2de78ca774e3e68f34d07d1c8782f7652a68b607e913467 |
| migration/inventory/227wiki-res.csv | 7b8819f6f32c465f63d912480012e9000950f01add186502208d9161cb475e75 |
| migration/reports/astro-references.csv | ee03ad88812f23c999debf9e0a459596f55a9e585d59bf363b9d65cee7996509 |
