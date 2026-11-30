# 全量成员公式照同步与 17th Single 执行报告

**已完成整个 Res 本轮可处理的65张成员公式照：新增上传30张，已存在并实际GET哈希一致而跳过35张；65/65均验证通过。17th Single新增5张，全部与官方原尺寸图的SHA-256一致。** 没有覆盖、删除或生产部署。

## 执行结果

| 项目 | 结果 |
| --- | ---: |
| 原始图片 | 65，9位成员 |
| 初始 normalized 副本 | 35，不作为额外待上传原件 |
| 成功新增上传 | 30 |
| 已存在且一致跳过 | 35 |
| 全部实际GET SHA-256验证 | 65/65 |
| 17th Single实际新增 | 5 |
| 冲突 / 失败 / 未能识别 | 0 / 0 / 0 |
| 原始重复 / 重复目标Key | 0 / 0 |
| 本轮有损转换 | 0 |
| 新增空间 | 5,040,925 bytes（4.81 MiB） |
| 全桶实时对象数 | 13,155 → 13,185 |
| Astro成员文件变更 | 5 |
| Astro旧路径更新 / 新增17th条目 | 25 / 5 |
| 全量公式照引用检查 | 28位成员，250条引用 |
| 历史unresolved记录删除 | 0行 |
| Schema/TypeScript / Build | 通过 / 成功（476页） |

最终完整盘点时间：`2026-11-09T05:22:17.739Z`。记录完成：`2026-11-09T05:24:15.472918+00:00`。

## 每位成员

| 成员 | 处理图片 | 新增上传 | 已存在跳过 | 17th新增 |
| --- | ---: | ---: | ---: | ---: |
| emma（月城咲舞） | 6 | 6 | 0 | 1 |
| luna（四条月） | 5 | 0 | 5 | 0 |
| mao（麻丘真央） | 6 | 6 | 0 | 1 |
| mei（花川芽衣） | 7 | 0 | 7 | 0 |
| moe（涼花萌） | 14 | 0 | 14 | 0 |
| nao（相川奈央） | 6 | 6 | 0 | 1 |
| rino（望月りの） | 6 | 6 | 0 | 1 |
| satsuki（椎名桜月） | 6 | 6 | 0 | 1 |
| urara（高辻麗） | 9 | 0 | 9 | 0 |

范围包括整个Res中的所有原始图片，而非只处理毕业成员。所有目录、文件格式、尺寸、大小、哈希与元数据键已建立完整清单。65张原始图片实际为59张WebP、6张JPEG；系统.DS_Store忽略。没有歌曲封面、活动海报或普通生活照被误上传；本轮范围内未识别图片为0。未准备图片的成员不新增照片或占位文件。

## 17th官方来源与视觉核对

识别到 Emma、Mao、Nao、Rino、Satsuki 共5张 `17th.jpg`，均为800×1280 JPEG。已预览整组成员图片，核对身份、服装/背景与既有资料。进一步只读查询[官方17th视觉发布公告](https://nanabunnonijyuuni-mobile.com/s/n110/news/detail/11395)及[官方成员页](https://nanabunnonijyuuni-mobile.com/s/n110/artist/a19)，按成员日文姓名定位对应图片，下载官方原尺寸图并计算SHA-256，五张全部与本地原件逐字节一致。成员页部分链接指向-03缩略版，比较原尺寸版本而非把缩略版哈希不同当作原件不同。

官方链接、原尺寸URL及实际哈希见 `official-photo-source-pages.json`、`official-17th-evidence.json`。本轮仅使用Res提供的五张，不补抓或上传其他成员照片。新Key均为 `members/{member_id}/official-photos/17th-single.jpg`。

## 规范化策略与已有资源

所有目标为平铺 `members/{member_id}/official-photos/{filename}`，没有新建sets/singles/albums/other目录。30张新增规范副本与原始文件逐字节一致，没有重编码、缩放或修改扩展名伪装格式；ICC、EXIF、色彩和其他内嵌信息均随文件完整保留。25张历史时期原件实际为WebP，因此使用`.webp`规范名而非将示例`.jpg`误作强制有损转换要求。5张17th保持JPEG。

已有35个规范对象按当前canonical Key复用。此前Luna/Moe/Mei任务中18张经当时明确要求形成的JPEG规范副本，本轮不重新转换或用原始WebP新增重复对象；它们沿用原规范JPEG和已有normalized文件。其原始WebP与历史JPEG的哈希本就不同，CSV分别保留original_sha256和local_sha256，不声称18张历史JPEG是原件字节副本。本轮未再次执行任何有损操作。其余既有文件也在本轮重新GET后才标记跳过。

原始Res文件全部保留并复核原始SHA-256。normalized目录如今对应65个任务目标；原normalized副本不当作新的原图重复处理。同名文件分属明确成员目录与时期，没有同目标不同内容冲突。

## R2预检、上传和验证

先重新完整列举主桶，不使用历史快照替代实时状态。按start_after翻页到空终止页，无delimiter遗漏嵌套对象。35个既有目标逐个实际GET并与本地规范副本比较SHA-256、大小和MIME；一致才跳过。30个新目标上传紧前再次精确查询不存在，再发送实际二进制PUT；每个PUT后完整GET并验证SHA-256、大小、Key、Content-Type和Metadata。

沿用邻近资源Content-Type-only、空custom Metadata、Standard storage class约定，没有改缓存策略。新上传结果30/30 VERIFIED，既有35/35 VERIFIED。不存在只凭ETag、文件大小或映射认定内容相同的判断。

最后重新完整列举全桶，新增Key集合恰好等于本轮30个Key，原对象减少0、完整Metadata变化0。各处理成员的公式照目录Key集合精确等于原集合加批准新Key，无错误命名、多余层级或遗漏；全部本轮规范对象的SHA-256已实际读取核验。最终Metadata与读取时一致。没有触碰archive、非成员资源、box4.jpg、Freetalk TS、其他Bucket或Bucket设置。

## Astro内容同步与排序

仅更改 Emma、Mao、Nao、Rino、Satsuki 的 `officialPhotos`：每位修复5条已有时期path，并在列表第一项加入id=`17th`、label=`17单`和对应canonical路径。现有组件按数组顺序渲染，无需改组件设计或展示逻辑。

自动核对所有28份成员数据：原有照片ID、条目和相对顺序全部保留；每位被更新成员除officialPhotos外所有字段不变，其他23位成员内容不变；250条照片引用没有重复ID或重复Key。所有65个本轮目标都出现在对应成员构建HTML中。

唯一剩余缺失公式照引用为 `photo/urara/urara.jpg`（日永廲时期）。该原图未提供，没有拿Urara一专或其他时期照片替代。此项与已成功处理的65张不同，仍列为待恢复；原66个缺失Astro照片Key累计已解决65个。

## 引用审计保留

`docs/migration/r2-resource-path-sync/unresolved-references.csv`本轮没有删除任何行。25条对应Astro记录原位标记 `RESOLVED_VERIFIED_R2_UPLOAD`，增加canonical_key、resolution_status、resolved_at、verification_evidence及previous_status；旧Key、原引用文本、文件与原始行号保持不变。其他记录保持原状态，不因Astro更新而把未改的旧站/外部引用标成解决。

更新前完整CSV及路径映射均保存在本轮执行目录。`resolved-reference-history.csv`保存本轮25条已解决记录。现有resolved-path-mapping补充25个规范映射。当前源码和构建输出再次扫描，25个已修复旧Key不再是活动照片引用，不将保留的历史CSV行误报为仍缺失。

## 本轮新增Key

### emma

- `members/emma/official-photos/10th-single.webp`
- `members/emma/official-photos/11th-single.webp`
- `members/emma/official-photos/17th-single.jpg`
- `members/emma/official-photos/2nd-album.webp`
- `members/emma/official-photos/9th-single.webp`
- `members/emma/official-photos/9th-single-v2.webp`
### mao

- `members/mao/official-photos/10th-single.webp`
- `members/mao/official-photos/11th-single.webp`
- `members/mao/official-photos/17th-single.jpg`
- `members/mao/official-photos/2nd-album.webp`
- `members/mao/official-photos/9th-single.webp`
- `members/mao/official-photos/9th-single-v2.webp`
### nao

- `members/nao/official-photos/10th-single.webp`
- `members/nao/official-photos/11th-single.webp`
- `members/nao/official-photos/17th-single.jpg`
- `members/nao/official-photos/2nd-album.webp`
- `members/nao/official-photos/9th-single.webp`
- `members/nao/official-photos/9th-single-v2.webp`
### rino

- `members/rino/official-photos/10th-single.webp`
- `members/rino/official-photos/11th-single.webp`
- `members/rino/official-photos/17th-single.jpg`
- `members/rino/official-photos/2nd-album.webp`
- `members/rino/official-photos/9th-single.webp`
- `members/rino/official-photos/9th-single-v2.webp`
### satsuki

- `members/satsuki/official-photos/10th-single.webp`
- `members/satsuki/official-photos/11th-single.webp`
- `members/satsuki/official-photos/17th-single.jpg`
- `members/satsuki/official-photos/2nd-album.webp`
- `members/satsuki/official-photos/9th-single.webp`
- `members/satsuki/official-photos/9th-single-v2.webp`

## 测试、交付与执行边界

- Content Schema及TypeScript检查：0 errors、0 warnings、4 hints。
- `npm run build`成功，476页；逐成员生成HTML包含本轮65个目标。
- 28位成员250个照片条目的唯一性、历史保留、17th首位、其他字段不变检查全部通过。
- 65个远端对象实际GET SHA-256验证；全桶前后清单、目标目录集合与存储增量对账通过。
- 工作区基线对账：仅5份目标成员内容、unresolved CSV及路径映射这7份既有文件改变；其他已有未提交内容保留。

[完整65行映射CSV](member-official-photos-full-sync-mapping.csv)包括成员、原件、规范副本、目标Key、时期、大小、原始/本地规范/远端SHA-256和执行状态。原始盘点、联系表、官方来源、实际上传/GET日志、源码快照、构建日志、全桶前后清单、人工清单与validation.json位于 `migration/execution/member-official-photos-full-sync/`。human-review-worklist.csv为表头空表（未识别0项），remaining-missing-photos.csv单列Urara未提供肖像。

没有修改旧版Wiki、suzuhana.moe或组件，没有删除原件或已有R2资源，没有覆盖未知对象，没有部署、提交或推送。
