# 旧 Wiki 与 suzuhana.moe 资源引用同步

已完成本地修改，未部署、提交或推送；本轮 R2 只读。

| 仓库 | 文件 | 引用 | 验证 |
| --- | ---: | ---: | --- |
| 227WiKi | 3 | 26 | MkDocs 离线构建通过，生成页面包含全部26个恢复照片地址 |
| suzuhana.moe | 6 | 9 | TypeScript 检查、Next.js生产构建通过 |

旧站仅更新 docs/member/luna.md、moe.md、mei.md，使用已上传并逐张GET SHA-256验证的26张照片。旧图床 !compress 后缀随路径切换移除。LunaJujo.webp 尚未恢复，保留原值，没有猜测其他照片。

suzuhana.moe 没有引用这26张旧时期照片，但仍有已清理的其他旧Key。更新三个成员Kanae/Moe/Oto的头像、三份资料照、Oto签名、Moe Twitter资料头像及README示例，共9处。保持原有展示照片身份，没有新增成员或替换为不同照片。全部目标通过本轮主桶members/实时列举确认存在，映射复用已有完成记录。

全仓扫描未发现 suzuhana.moe 残留主桶photo/audio/video/signature旧URL；Archive地址保持原样。两个仓库已有改动保留，源文件范围对账严格等于3+6份预期文件；Next构建生成的next-env.d.ts恢复到任务前精确字节内容，未修改UI或配置。

旧站使用临时内存配置排除git-committers联网贡献者插件完成离线构建，仓库mkdocs.yml不变，标准联网流程未在本轮重测。Next首次沙箱构建被Turbopack临时端口权限阻止，放行本地编译进程后正常构建成功，未更改构建配置。

当前unresolved-references.csv中13条旧站外部图片记录已精确解决，其余13处本地图片引用原本不在该表，也已更新。变更前完整表和已解决行均保存在本轮consumer-sync目录。其他缺失媒体和历史证据保留。

逐项清单、源码快照、实时R2成员清单、构建日志及校验结果见migration/execution/graduated-members-photo-upload/consumer-sync/，其中changes.csv记录35处引用，validation.json记录最终结果。
