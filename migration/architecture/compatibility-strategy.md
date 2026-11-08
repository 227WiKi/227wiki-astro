# Compatibility, Aliases and Legacy Retention

只提出兼容契约；无 API 调用、对象/配置操作或应用改动。原桶/原 Key 是实际地址契约；registry 的逻辑 alias 不能代替旧 HTTP 地址继续可访问。

## 必须保留的入口

| Decision | Existing Key A | Existing Key B | Logical consideration |
| --- | --- | --- | --- |
| H08 | assets/logo.svg | assets/home/logo.svg | 全站品牌与主页入口；字节相同但消费者语境不同 |
| H09 | assets/home/topics_frame.svg | assets/home/topics_frame (1).svg | 正常主页 CSS 入口与无明确使用方的另名副本；保持两位置 |
| H10 | photo/tv/keisanchu/logo.svg | photo/tv/keisanchu/keisanchu.svg | 前者是当前 Astro logo 字段；另名入口的历史消费者未知 |

上述六 Key 在主桶全部 KEEP_EXISTING，不能删除/重命名/用新 Key 替换。三组字节相同的证据来自 Phase 1.1 的六次 GET，本阶段只读其报告 SHA-256 与结论；没有重取内容。字节相同不说明来源/许可/消费方相同，当前可以推荐 equivalent_to / alias group，也可以先保留两个逻辑记录；这项设计仍待审查。

五个 Mina 主桶候选路径也 KEEP_EXISTING，避免为了新目录模板第二次 rekey。旧桶五条原路径仍 LEGACY_PRESERVE；应用是否重指向由 H01 先确认身份，再另行批准修改引用，不在此规划阶段执行。

## 两层兼容的分工

- **逻辑层**：registry asset_id / revision 与 owner/usage；alias 记录 binding 的显式关系，包含 source_bucket、exact old_key、target logical asset、证据状态和允许使用范围。跨桶 metadata-only 候选不能自动成为同一 asset_id。未核实关系保持候选，不解析为隐式合并。
- **物理层**：原 URL 是否返回原内容。仅改 registry 不会自动保全 HTTP 链接；当前策略直接保留物理旧位置。未来若请求其他交付适配，必须独立评估查询参数、内容类型、缓存、状态码、range/媒体播放、回滚及外部消费者，并另行批准；本阶段不生成 Worker/CDN 配置或指令。

禁止 alias chain/cycle；所有映射必须按 bucket+exact Key 区分，不能只用 basename 或内容 hash。在理论上一个资产可有多个已审查 location，但未证实的跨桶对象、独立历史版本和整个 Archive 不参与自动物理归并。

## 217 同 Key 跨桶组逐组引用归属

当前资源 origin=src/config/site.ts 中 res.227wiki.eu.org；保存的 domains.json 将它对应到主桶。对 391 个原报告静态引用的位置已与当前源码逐一核对，无漂移。217 组中 200 组当前直接引用主桶、17 组未发现主桶静态引用；旧桶直接引用为零，只能描述本应用。动态 avatar helper 另外记录于既有报告，不能把 NONE_FOUND 当 UNUSED。

本地旧站已实际访问并逐 Key 检索。表中 historical source mention 只是本地历史代码的文字证据，可能指站内 /assets、主桶资源域、CDN 或其他外部位置；它**不是旧桶已收到请求的证据**。历史实时流量与外站消费者仍 UNKNOWN，二进制等价也仍 UNVERIFIED。H11 的 CSV evidence 保留每组的结构化引用与出处，一条统一保留政策覆盖 217 组，无需 217 次相同审批。

| Group | Exact Key (both Buckets) | Current primary runtime references | Current legacy runtime references | Local historical source mentions | External consumers / content |
| --- | --- | --- | --- | --- | --- |
| D0057 | audio/voicesample/chiharu/chiharu.mp3 | src/content/members/chiharu.md:86:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:165 | UNKNOWN / BINARY_UNVERIFIED |
| D0058 | audio/voicesample/kanae/kanae-1.mp4 | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0059 | audio/voicesample/kanae/kanae-2.mp4 | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0060 | audio/voicesample/kanae/kanae-3.mp4 | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0061 | audio/voicesample/moe/moe-1.mp4 | src/content/members/moe.md:98:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:219 | UNKNOWN / BINARY_UNVERIFIED |
| D0062 | audio/voicesample/moe/moe-2.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:225 | UNKNOWN / BINARY_UNVERIFIED |
| D0063 | audio/voicesample/nagomi/nagomi.mp3 | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0064 | audio/voicesample/sally/new/1.m4a | src/content/members/sally.md:111:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:276 | UNKNOWN / BINARY_UNVERIFIED |
| D0065 | audio/voicesample/sally/new/10.m4a | src/content/members/sally.md:129:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:330 | UNKNOWN / BINARY_UNVERIFIED |
| D0066 | audio/voicesample/sally/new/2.m4a | src/content/members/sally.md:113:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:282 | UNKNOWN / BINARY_UNVERIFIED |
| D0067 | audio/voicesample/sally/new/3.m4a | src/content/members/sally.md:115:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:288 | UNKNOWN / BINARY_UNVERIFIED |
| D0068 | audio/voicesample/sally/new/4.m4a | src/content/members/sally.md:117:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:294 | UNKNOWN / BINARY_UNVERIFIED |
| D0069 | audio/voicesample/sally/new/5.m4a | src/content/members/sally.md:119:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:300 | UNKNOWN / BINARY_UNVERIFIED |
| D0070 | audio/voicesample/sally/new/6.m4a | src/content/members/sally.md:121:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:306 | UNKNOWN / BINARY_UNVERIFIED |
| D0071 | audio/voicesample/sally/new/7.m4a | src/content/members/sally.md:123:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:312 | UNKNOWN / BINARY_UNVERIFIED |
| D0072 | audio/voicesample/sally/new/8.m4a | src/content/members/sally.md:125:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:318 | UNKNOWN / BINARY_UNVERIFIED |
| D0073 | audio/voicesample/sally/new/9.m4a | src/content/members/sally.md:127:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:324 | UNKNOWN / BINARY_UNVERIFIED |
| D0074 | audio/voicesample/sally/new/ENG1.m4a | src/content/members/sally.md:131:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:336 | UNKNOWN / BINARY_UNVERIFIED |
| D0075 | audio/voicesample/sally/new/ENG2.m4a | src/content/members/sally.md:133:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:342 | UNKNOWN / BINARY_UNVERIFIED |
| D0076 | audio/voicesample/sally/new/ENG3.m4a | src/content/members/sally.md:135:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:348 | UNKNOWN / BINARY_UNVERIFIED |
| D0077 | audio/voicesample/sally/sally-1.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:237 | UNKNOWN / BINARY_UNVERIFIED |
| D0078 | audio/voicesample/sally/sally-2.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:243 | UNKNOWN / BINARY_UNVERIFIED |
| D0079 | audio/voicesample/sally/sally-3.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:249 | UNKNOWN / BINARY_UNVERIFIED |
| D0080 | audio/voicesample/sally/sally-4.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:255 | UNKNOWN / BINARY_UNVERIFIED |
| D0081 | audio/voicesample/sally/sally-5.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:261 | UNKNOWN / BINARY_UNVERIFIED |
| D0082 | audio/voicesample/sally/sally-6.mp4 | NONE_FOUND | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:267 | UNKNOWN / BINARY_UNVERIFIED |
| D0083 | audio/voicesample/uta/1.mp4 | src/content/members/uta.md:88:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:224 | UNKNOWN / BINARY_UNVERIFIED |
| D0084 | audio/voicesample/uta/2.mp4 | src/content/members/uta.md:90:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:230 | UNKNOWN / BINARY_UNVERIFIED |
| D0085 | audio/voicesample/uta/3.mp4 | src/content/members/uta.md:92:15 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:236 | UNKNOWN / BINARY_UNVERIFIED |
| D0086 | box4.jpg | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0092 | photo/aina/1st-album.jpeg | src/content/members/aina.md:52:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:17 | UNKNOWN / BINARY_UNVERIFIED |
| D0093 | photo/aina/1st.jpg | src/content/members/aina.md:73:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:45 | UNKNOWN / BINARY_UNVERIFIED |
| D0094 | photo/aina/2nd.webp | src/content/members/aina.md:70:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:41 | UNKNOWN / BINARY_UNVERIFIED |
| D0095 | photo/aina/3rd.jpeg | src/content/members/aina.md:67:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:37 | UNKNOWN / BINARY_UNVERIFIED |
| D0096 | photo/aina/4th.jpeg | src/content/members/aina.md:64:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:33 | UNKNOWN / BINARY_UNVERIFIED |
| D0097 | photo/aina/5th.jpeg | src/content/members/aina.md:61:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:29 | UNKNOWN / BINARY_UNVERIFIED |
| D0098 | photo/aina/6th.jpeg | src/content/members/aina.md:58:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:25 | UNKNOWN / BINARY_UNVERIFIED |
| D0099 | photo/aina/7th.jpeg | src/content/members/aina.md:55:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:21 | UNKNOWN / BINARY_UNVERIFIED |
| D0100 | photo/aina/8th.jpeg | src/content/members/aina.md:49:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/aina.md:13 | UNKNOWN / BINARY_UNVERIFIED |
| D0101 | photo/alice/16th.webp | src/content/members/alice.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/alice.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0102 | photo/alice/debut.webp | src/content/members/alice.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/alice.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0103 | photo/avatar/16th/alice.jpg | src/content/members/alice.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0104 | photo/avatar/16th/emma.jpg | src/content/members/emma.md:31:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0105 | photo/avatar/16th/haruka.jpg | src/content/members/haruka.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0106 | photo/avatar/16th/iko.jpg | src/content/members/iko.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0107 | photo/avatar/16th/julie.jpg | src/content/members/julie.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0108 | photo/avatar/16th/mana.jpg | src/content/members/mana.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0109 | photo/avatar/16th/mao.jpg | src/content/members/mao.md:35:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0110 | photo/avatar/16th/minami.jpg | src/content/members/minami.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0111 | photo/avatar/16th/mirei.jpg | src/content/members/mirei.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0112 | photo/avatar/16th/misaki.jpg | src/content/members/misaki.md:23:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0113 | photo/avatar/16th/nao.jpg | src/content/members/nao.md:31:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0114 | photo/avatar/16th/rino.jpg | src/content/members/rino.md:35:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0115 | photo/avatar/16th/sally.jpg | src/content/members/sally.md:37:9 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:237; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:238; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:244; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:250; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:256; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:262; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:268; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:277; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:283; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:289; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:295; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:301; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:307; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:313; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:319; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:325; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:331; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:337; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:343; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:349 | UNKNOWN / BINARY_UNVERIFIED |
| D0116 | photo/avatar/16th/satsuki.jpg | src/content/members/satsuki.md:31:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0117 | photo/avatar/16th/uta.jpg | src/content/members/uta.md:34:9 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0139 | photo/chiharu/1st.jpg | src/content/members/chiharu.md:76:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:41 | UNKNOWN / BINARY_UNVERIFIED |
| D0140 | photo/chiharu/2nd.jpg | src/content/members/chiharu.md:73:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:37 | UNKNOWN / BINARY_UNVERIFIED |
| D0141 | photo/chiharu/3rd.jpg | src/content/members/chiharu.md:70:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:33 | UNKNOWN / BINARY_UNVERIFIED |
| D0142 | photo/chiharu/4th.webp | src/content/members/chiharu.md:67:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:29 | UNKNOWN / BINARY_UNVERIFIED |
| D0143 | photo/chiharu/5th.webp | src/content/members/chiharu.md:64:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:25 | UNKNOWN / BINARY_UNVERIFIED |
| D0144 | photo/chiharu/6th.webp | src/content/members/chiharu.md:61:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:21 | UNKNOWN / BINARY_UNVERIFIED |
| D0145 | photo/chiharu/7th.webp | src/content/members/chiharu.md:58:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:17 | UNKNOWN / BINARY_UNVERIFIED |
| D0146 | photo/chiharu/ChiharuWhiteDress.webp | src/content/members/chiharu.md:79:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:45 | UNKNOWN / BINARY_UNVERIFIED |
| D0147 | photo/chiharu/chiharu.jpg | src/content/members/chiharu.md:55:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/chiharu.md:13 | UNKNOWN / BINARY_UNVERIFIED |
| D0148 | photo/emma/12th.jpg | src/content/members/emma.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:31 | UNKNOWN / BINARY_UNVERIFIED |
| D0149 | photo/emma/13th.jpg | src/content/members/emma.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:27 | UNKNOWN / BINARY_UNVERIFIED |
| D0150 | photo/emma/14th.webp | src/content/members/emma.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:23 | UNKNOWN / BINARY_UNVERIFIED |
| D0151 | photo/emma/15th.webp | src/content/members/emma.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:19 | UNKNOWN / BINARY_UNVERIFIED |
| D0152 | photo/emma/16th.webp | src/content/members/emma.md:36:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:11 | UNKNOWN / BINARY_UNVERIFIED |
| D0153 | photo/emma/3rd_album.webp | src/content/members/emma.md:39:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/emma.md:15 | UNKNOWN / BINARY_UNVERIFIED |
| D0154 | photo/haruka/16th.webp | src/content/members/haruka.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/haruka.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0155 | photo/haruka/debut.webp | src/content/members/haruka.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/haruka.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0156 | photo/iko/16th.webp | src/content/members/iko.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/iko.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0157 | photo/iko/debut.webp | src/content/members/iko.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/iko.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0158 | photo/julie/16th.webp | src/content/members/julie.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/julie.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0159 | photo/julie/debut.webp | src/content/members/julie.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/julie.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0160 | photo/kanae/10th.jpeg | src/content/members/kanae.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:208; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0161 | photo/kanae/11th.jpeg | src/content/members/kanae.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:207; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:11 | UNKNOWN / BINARY_UNVERIFIED |
| D0162 | photo/kanae/1st-album.webp | src/content/members/kanae.md:60:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:211; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:28 | UNKNOWN / BINARY_UNVERIFIED |
| D0163 | photo/kanae/2nd.webp | src/content/members/kanae.md:78:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:217; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:51 | UNKNOWN / BINARY_UNVERIFIED |
| D0164 | photo/kanae/3rd.webp | src/content/members/kanae.md:75:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:216; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:47 | UNKNOWN / BINARY_UNVERIFIED |
| D0165 | photo/kanae/4th.webp | src/content/members/kanae.md:72:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:215; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:43 | UNKNOWN / BINARY_UNVERIFIED |
| D0166 | photo/kanae/5th.webp | src/content/members/kanae.md:69:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:214; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:39 | UNKNOWN / BINARY_UNVERIFIED |
| D0167 | photo/kanae/6th.webp | src/content/members/kanae.md:66:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:213; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:36 | UNKNOWN / BINARY_UNVERIFIED |
| D0168 | photo/kanae/7th.webp | src/content/members/kanae.md:63:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:212; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:32 | UNKNOWN / BINARY_UNVERIFIED |
| D0169 | photo/kanae/8th.webp | src/content/members/kanae.md:57:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:210; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:24 | UNKNOWN / BINARY_UNVERIFIED |
| D0170 | photo/kanae/9th-2.jpg | src/content/members/kanae.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:209; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:17 | UNKNOWN / BINARY_UNVERIFIED |
| D0171 | photo/kanae/9th.jpg | src/content/members/kanae.md:54:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:340; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:20 | UNKNOWN / BINARY_UNVERIFIED |
| D0172 | photo/kanae/WhiteDress.webp | src/content/members/kanae.md:84:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:218; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:58 | UNKNOWN / BINARY_UNVERIFIED |
| D0173 | photo/kanae/kanae-1st.webp | src/content/members/kanae.md:81:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:339; /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:55 | UNKNOWN / BINARY_UNVERIFIED |
| D0174 | photo/live/11.jpg | src/content/live-events/2020/2020-live-11.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:36 | UNKNOWN / BINARY_UNVERIFIED |
| D0175 | photo/live/1st_album_release.jpg | src/content/live-events/2021/2021-1st-album-release-tour.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:42; /Users/astral/Desktop/Projects/227WiKi/docs/live/2021/2021-1st-album-release-tour.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0176 | photo/live/7th_cover.jpg | src/content/live-events/2021/2021-boku-ga-motteru-mono-nara-release-live.md:4:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:40; /Users/astral/Desktop/Projects/227WiKi/docs/live/2021/2021-boku-ga-motteru-mono-nara-release-live.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0177 | photo/live/a2020/1.png | src/content/live-events/2020/2020-anniversary-live.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:34; /Users/astral/Desktop/Projects/227WiKi/docs/live/2020/2020-anniversary-live.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0178 | photo/live/a2020/2.png | src/content/live-events/2020/2020-anniversary-live.md:163:5 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/2020/2020-anniversary-live.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0179 | photo/live/birthdayevent2019/birthday_event.jpg | src/content/live-events/2019/2019-birthday-event.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:30; /Users/astral/Desktop/Projects/227WiKi/docs/live/2019/2019-birthday-event.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0180 | photo/live/missionparadise.jpg | src/content/live-events/2021/2021-mission-paradise.md:4:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:38 | UNKNOWN / BINARY_UNVERIFIED |
| D0181 | photo/live/muzui2020/muzui2020.jpg | src/content/live-events/2020/2020-muzui-release-special-live.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:32; /Users/astral/Desktop/Projects/227WiKi/docs/live/2020/2020-muzui-release-special-live.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0182 | photo/live/warikirenai2018/2018.jpg | src/content/live-events/2018/2018-warikirenai-live-shampoo.md:5:10 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/live/index.md:13; /Users/astral/Desktop/Projects/227WiKi/docs/live/2018/2018-warikirenai-live-shampoo.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0183 | photo/luna/12th.jpg | src/content/members/luna.md:46:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0184 | photo/luna/13th.jpg | src/content/members/luna.md:43:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0185 | photo/luna/14th.webp | src/content/members/luna.md:40:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0186 | photo/luna/15th.webp | src/content/members/luna.md:37:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/luna.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0187 | photo/mana/16th.webp | src/content/members/mana.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mana.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0188 | photo/mana/debut.webp | src/content/members/mana.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mana.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0189 | photo/mao/12th.jpg | src/content/members/mao.md:55:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:30 | UNKNOWN / BINARY_UNVERIFIED |
| D0190 | photo/mao/13th.jpg | src/content/members/mao.md:52:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0191 | photo/mao/14th.webp | src/content/members/mao.md:49:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0192 | photo/mao/15th.webp | src/content/members/mao.md:46:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0193 | photo/mao/16th.webp | src/content/members/mao.md:40:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0194 | photo/mao/3rd_album.webp | src/content/members/mao.md:43:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mao.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0195 | photo/minami/16th.webp | src/content/members/minami.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/minami.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0196 | photo/minami/debut.webp | src/content/members/minami.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/minami.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0197 | photo/mirei/16th.webp | src/content/members/mirei.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mirei.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0198 | photo/mirei/debut.webp | src/content/members/mirei.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mirei.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0199 | photo/misaki/16th.webp | src/content/members/misaki.md:28:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/misaki.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0200 | photo/misaki/debut.webp | src/content/members/misaki.md:31:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/misaki.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0201 | photo/mizuha/1st-album.webp | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0202 | photo/mizuha/1st.jpg | src/content/members/mizuha.md:77:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:45 | UNKNOWN / BINARY_UNVERIFIED |
| D0203 | photo/mizuha/2nd.webp | src/content/members/mizuha.md:74:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:41 | UNKNOWN / BINARY_UNVERIFIED |
| D0204 | photo/mizuha/3rd.webp | src/content/members/mizuha.md:71:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:37 | UNKNOWN / BINARY_UNVERIFIED |
| D0205 | photo/mizuha/4th.webp | src/content/members/mizuha.md:68:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:33 | UNKNOWN / BINARY_UNVERIFIED |
| D0206 | photo/mizuha/5th.webp | src/content/members/mizuha.md:65:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:29 | UNKNOWN / BINARY_UNVERIFIED |
| D0207 | photo/mizuha/6th.webp | src/content/members/mizuha.md:62:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:25 | UNKNOWN / BINARY_UNVERIFIED |
| D0208 | photo/mizuha/7th.webp | src/content/members/mizuha.md:59:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:21 | UNKNOWN / BINARY_UNVERIFIED |
| D0209 | photo/mizuha/8th.webp | src/content/members/mizuha.md:56:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:17 | UNKNOWN / BINARY_UNVERIFIED |
| D0210 | photo/mizuha/MizuhaWhiteDress.webp | src/content/members/mizuha.md:80:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:49 | UNKNOWN / BINARY_UNVERIFIED |
| D0211 | photo/mizuha/riko.jpg | src/content/members/mizuha.md:53:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mizuha.md:13 | UNKNOWN / BINARY_UNVERIFIED |
| D0212 | photo/moe/12th.jpg | src/content/members/moe.md:49:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:19 | UNKNOWN / BINARY_UNVERIFIED |
| D0213 | photo/moe/13th.jpg | src/content/members/moe.md:46:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:15 | UNKNOWN / BINARY_UNVERIFIED |
| D0214 | photo/nagomi/12th.jpg | src/content/members/nagomi.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nagomi.md:24 | UNKNOWN / BINARY_UNVERIFIED |
| D0215 | photo/nagomi/13th.jpg | src/content/members/nagomi.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nagomi.md:20 | UNKNOWN / BINARY_UNVERIFIED |
| D0216 | photo/nagomi/14th.webp | src/content/members/nagomi.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nagomi.md:16 | UNKNOWN / BINARY_UNVERIFIED |
| D0217 | photo/nagomi/15th.webp | src/content/members/nagomi.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nagomi.md:12 | UNKNOWN / BINARY_UNVERIFIED |
| D0218 | photo/nao/12th.jpg | src/content/members/nao.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:30 | UNKNOWN / BINARY_UNVERIFIED |
| D0219 | photo/nao/13th.jpg | src/content/members/nao.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0220 | photo/nao/14th.webp | src/content/members/nao.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0221 | photo/nao/15th.webp | src/content/members/nao.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0222 | photo/nao/16th.webp | src/content/members/nao.md:36:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0223 | photo/nao/3rd_album.webp | src/content/members/nao.md:39:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nao.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0224 | photo/oto/10th.webp | src/content/members/oto.md:47:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:180; /Users/astral/Desktop/Projects/227WiKi/docs/member/oto.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0225 | photo/oto/11th.jpg | src/content/members/oto.md:44:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:21; /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:179; /Users/astral/Desktop/Projects/227WiKi/docs/member/oto.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0226 | photo/oto/9th-2.jpg | src/content/members/oto.md:50:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:181; /Users/astral/Desktop/Projects/227WiKi/docs/member/oto.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0227 | photo/oto/9th.jpg | src/content/members/oto.md:53:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:182; /Users/astral/Desktop/Projects/227WiKi/docs/member/oto.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0228 | photo/oto/oto_leap.webp | src/content/members/oto.md:41:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/oto.md:11 | UNKNOWN / BINARY_UNVERIFIED |
| D0229 | photo/reina/10th.webp | src/content/members/reina.md:52:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:23 | UNKNOWN / BINARY_UNVERIFIED |
| D0230 | photo/reina/11th.png | src/content/members/reina.md:49:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:19 | UNKNOWN / BINARY_UNVERIFIED |
| D0231 | photo/reina/1st-album.webp | src/content/members/reina.md:64:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:39 | UNKNOWN / BINARY_UNVERIFIED |
| D0232 | photo/reina/1st.jpg | src/content/members/reina.md:85:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0233 | photo/reina/2nd.webp | src/content/members/reina.md:82:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:63 | UNKNOWN / BINARY_UNVERIFIED |
| D0234 | photo/reina/3rd.webp | src/content/members/reina.md:79:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:59 | UNKNOWN / BINARY_UNVERIFIED |
| D0235 | photo/reina/4th.webp | src/content/members/reina.md:76:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:55 | UNKNOWN / BINARY_UNVERIFIED |
| D0236 | photo/reina/5th.webp | src/content/members/reina.md:73:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:51 | UNKNOWN / BINARY_UNVERIFIED |
| D0237 | photo/reina/6th.webp | src/content/members/reina.md:70:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:47 | UNKNOWN / BINARY_UNVERIFIED |
| D0238 | photo/reina/7th.webp | src/content/members/reina.md:67:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:43 | UNKNOWN / BINARY_UNVERIFIED |
| D0239 | photo/reina/8th.webp | src/content/members/reina.md:61:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:35 | UNKNOWN / BINARY_UNVERIFIED |
| D0240 | photo/reina/9th-1.webp | src/content/members/reina.md:58:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:31 | UNKNOWN / BINARY_UNVERIFIED |
| D0241 | photo/reina/9th-2.webp | src/content/members/reina.md:55:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:27 | UNKNOWN / BINARY_UNVERIFIED |
| D0242 | photo/reina/ReinaWhiteDress.webp | src/content/members/reina.md:88:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:71 | UNKNOWN / BINARY_UNVERIFIED |
| D0243 | photo/reina/ui.jpeg | src/content/members/reina.md:46:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/reina.md:15 | UNKNOWN / BINARY_UNVERIFIED |
| D0244 | photo/rino/12th.jpg | src/content/members/rino.md:55:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:30 | UNKNOWN / BINARY_UNVERIFIED |
| D0245 | photo/rino/13th.jpg | src/content/members/rino.md:52:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0246 | photo/rino/14th.webp | src/content/members/rino.md:49:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0247 | photo/rino/15th.webp | src/content/members/rino.md:46:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0248 | photo/rino/16th.webp | src/content/members/rino.md:40:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:10 | UNKNOWN / BINARY_UNVERIFIED |
| D0249 | photo/rino/3rd_album.webp | src/content/members/rino.md:43:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/rino.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0250 | photo/ruri/1st-album.webp | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0251 | photo/ruri/2nd.webp | src/content/members/ruri.md:70:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0252 | photo/ruri/3rd.webp | src/content/members/ruri.md:67:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0253 | photo/ruri/4th.webp | src/content/members/ruri.md:64:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0254 | photo/ruri/5th.webp | src/content/members/ruri.md:61:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0255 | photo/ruri/6th.webp | src/content/members/ruri.md:58:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0256 | photo/ruri/7th.webp | src/content/members/ruri.md:55:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0257 | photo/ruri/8th.webp | src/content/members/ruri.md:52:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0258 | photo/ruri/WhiteDress.webp | src/content/members/ruri.md:76:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0259 | photo/ruri/ruri-1st.jpg | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0260 | photo/sally/10th.webp | src/content/members/sally.md:66:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:341; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:44 | UNKNOWN / BINARY_UNVERIFIED |
| D0261 | photo/sally/11th.webp | src/content/members/sally.md:63:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:342; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:40 | UNKNOWN / BINARY_UNVERIFIED |
| D0262 | photo/sally/12th.jpg | src/content/members/sally.md:57:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:32 | UNKNOWN / BINARY_UNVERIFIED |
| D0263 | photo/sally/13th.jpg | src/content/members/sally.md:54:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:28 | UNKNOWN / BINARY_UNVERIFIED |
| D0264 | photo/sally/14th.webp | src/content/members/sally.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:24 | UNKNOWN / BINARY_UNVERIFIED |
| D0265 | photo/sally/15th.webp | src/content/members/sally.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:20 | UNKNOWN / BINARY_UNVERIFIED |
| D0266 | photo/sally/16th.webp | src/content/members/sally.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:12 | UNKNOWN / BINARY_UNVERIFIED |
| D0267 | photo/sally/1st.webp | src/content/members/sally.md:99:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0268 | photo/sally/2nd-album.webp | src/content/members/sally.md:60:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/OUTDATED_LINKS_REPORT.md:343; /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:36 | UNKNOWN / BINARY_UNVERIFIED |
| D0269 | photo/sally/2nd.webp | src/content/members/sally.md:96:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0270 | photo/sally/3rd.webp | src/content/members/sally.md:93:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0271 | photo/sally/3rd_album.webp | src/content/members/sally.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:16 | UNKNOWN / BINARY_UNVERIFIED |
| D0272 | photo/sally/4th.webp | src/content/members/sally.md:90:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0273 | photo/sally/5th.webp | src/content/members/sally.md:87:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0274 | photo/sally/6th.webp | src/content/members/sally.md:84:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0275 | photo/sally/7th.webp | src/content/members/sally.md:81:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0276 | photo/sally/8th.webp | src/content/members/sally.md:75:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0277 | photo/sally/9th-2.webp | src/content/members/sally.md:69:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0278 | photo/sally/9th.webp | src/content/members/sally.md:72:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0279 | photo/sally/WhiteDress.webp | src/content/members/sally.md:102:12 | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0280 | photo/satsuki/12th.jpg | src/content/members/satsuki.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:33 | UNKNOWN / BINARY_UNVERIFIED |
| D0281 | photo/satsuki/13th.jpg | src/content/members/satsuki.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:29 | UNKNOWN / BINARY_UNVERIFIED |
| D0282 | photo/satsuki/14th.webp | src/content/members/satsuki.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:25 | UNKNOWN / BINARY_UNVERIFIED |
| D0283 | photo/satsuki/15th.webp | src/content/members/satsuki.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:21 | UNKNOWN / BINARY_UNVERIFIED |
| D0284 | photo/satsuki/16th.webp | src/content/members/satsuki.md:36:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:13 | UNKNOWN / BINARY_UNVERIFIED |
| D0285 | photo/satsuki/3rd_album.webp | src/content/members/satsuki.md:39:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/satsuki.md:17 | UNKNOWN / BINARY_UNVERIFIED |
| D0287 | photo/uta/12th.jpg | src/content/members/uta.md:54:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:34 | UNKNOWN / BINARY_UNVERIFIED |
| D0288 | photo/uta/13th.jpg | src/content/members/uta.md:51:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:30 | UNKNOWN / BINARY_UNVERIFIED |
| D0289 | photo/uta/14th.webp | src/content/members/uta.md:48:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:26 | UNKNOWN / BINARY_UNVERIFIED |
| D0290 | photo/uta/15th.webp | src/content/members/uta.md:45:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:22 | UNKNOWN / BINARY_UNVERIFIED |
| D0291 | photo/uta/16th.webp | src/content/members/uta.md:39:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:14 | UNKNOWN / BINARY_UNVERIFIED |
| D0292 | photo/uta/3rd_album.webp | src/content/members/uta.md:42:12 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:18 | UNKNOWN / BINARY_UNVERIFIED |
| D0293 | signature/oto-sig.svg | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0294 | video/freetalk/kanae.mp4 | src/content/members/kanae.md:104:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/kanae.md:148 | UNKNOWN / BINARY_UNVERIFIED |
| D0295 | video/freetalk/kawase_uta.ts | NONE_FOUND | NONE_FOUND | NONE_FOUND | UNKNOWN / BINARY_UNVERIFIED |
| D0296 | video/freetalk/mina.mp4 | src/content/members/mina.md:70:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/mina.md:109 | UNKNOWN / BINARY_UNVERIFIED |
| D0297 | video/freetalk/moe.mp4 | src/content/members/moe.md:123:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/moe.md:183 | UNKNOWN / BINARY_UNVERIFIED |
| D0298 | video/freetalk/nagomi.mp4 | src/content/members/nagomi.md:155:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/nagomi.md:205 | UNKNOWN / BINARY_UNVERIFIED |
| D0299 | video/freetalk/sally.mp4 | src/content/members/sally.md:180:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/sally.md:201 | UNKNOWN / BINARY_UNVERIFIED |
| D0300 | video/freetalk/uta.mp4 | src/content/members/uta.md:125:41 | NONE_FOUND | /Users/astral/Desktop/Projects/227WiKi/docs/member/uta.md:187 | UNKNOWN / BINARY_UNVERIFIED |

## 保留与未来核查门槛

对于以上 217 组，本阶段确定的是保留两位置、禁止把旧桶判为可删除；不是确定能合并。后续任何内容关系/迁移请求需要完整 bytes 或可靠独立 hash、Metadata/来源/许可差异与消费方范围证据。没有本应用静态引用不能替代历史依赖调查，也没有无限期保留自动转删除的 deadline。

21 个异 Key 头像对只有元数据证据；七个不同元数据旧头像必须保持独立版本，不指向 16th 替代。66 条缺失引用按 H01–H05 的五类继续审查；23 本地 JPEG 的存在不意味着可以把新 R2 文件默默发布到旧 Key。

Archive 与零字节对象直接 KEEP_ORIGINAL_KEY；draft Mapping 分别用 KEEP_ARCHIVE / 主桶 KEEP_EXISTING / 旧桶 LEGACY_PRESERVE 表达保护。不会给 53 个 Archive 组或 328 个空对象重新申请删除审批。所有 Archive 包括旧桶 archive/ 都保留原桶位置，因此旧桶整体删除也被该约束排除。
