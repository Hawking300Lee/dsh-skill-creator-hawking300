# 安装说明（给试用者）

这是一个 DeepSeek Harness（DSH）插件包，装完会多两个斜杠命令：`/skill-creator-hawking300` 和 `/zh-grill-me`。

## 一、确认版本

插件在 **DSH 0.2.3-alpha.4 + Node >= 22** 上实测通过。先确认你手上的 `dsh` 是这一版：

```bash
dsh --version
```

如果机器上装了多个 DSH，`dsh` 可能指向另一版。Windows 上正确姿势是显式指定 home 和入口，下面的命令都按这个写法给。

## 二、解压

把本压缩包解到一个**纯英文、无空格**的路径，例如 `D:\dsh-plugins\`。

解压后目录结构应该是：

```
dsh-skill-creator-hawking300\
├── package.json
├── index.js
├── cordis.patch.yml
├── skills\
│   ├── skill-creator-hawking300\SKILL.md
│   └── zh-grill-me\SKILL.md
├── README.md
└── LICENSE
```

注意：`package.json` 必须在这一层的根上。如果你的解压工具多套了一层同名文件夹，要往里进一层。

## 三、安装

Windows PowerShell，路径按你自己的改：

```powershell
$env:DSH_HOME='D:\AI\DSH-0.23a4\programfile\home'
& 'C:\Program Files\nodejs\node.exe' 'D:\AI\DSH-0.23a4\programfile\core\node_modules\@deepseek-ai\dsh\lib\bin.js' plugin --profile web add D:\dsh-plugins\dsh-skill-creator-hawking300
```

也可以用压缩包里附的 tarball：

```powershell
... plugin --profile web add file:D:\dsh-plugins\dsh-skill-creator-hawking300-1.0.1.tgz
```

装成功的标志是命令行打印 `+ dsh-skill-creator-hawking300 <- <路径>` 和 `Done in ...`。

## 四、重启

插件要重启 web 服务才生效。

**这一步最容易误判**：冷启动约 120 秒，期间端口不监听、控制台完全没输出，看起来像卡死，其实是 27 个插件在排队挂载。等到浏览器能打开 `http://127.0.0.1:3200` 为止。

## 五、验收

打开界面，在输入框敲一个 `/`，应该能看到：

- `/skill-creator-hawking300` — 把当前这段推理蒸成一份 SKILL.md
- `/zh-grill-me` — 拷问你的方案或结论

点 `/zh-grill-me` 回车，弹出的是选择题弹窗（不是模型文字提问），就算真的通了。

## 六、没出现怎么办

按顺序查三步：

1. `home\profiles\web\package.json` 里，`dependencies` 有没有 `dsh-skill-creator-hawking300`，`dsh.profile.bundles` 末尾有没有同名一行。缺了说明安装没落到这个 profile 上——多半是 `DSH_HOME` 指错了。
2. `home\profiles\web\node_modules\dsh-skill-creator-hawking300` 这个目录在不在、是不是链接到你的解压路径。
3. 用 `--dump-config` 看组装树（只读，不影响运行）：

```powershell
... web --dump-config 2>$null | Select-String 'skill-creator-hawking300'
```

能打印出 `- id: skill-creator-hawking300` 就说明配置层收进去了，问题在挂载或浏览器缓存；完全没打印出来，说明 bundle 没被装配。

## 七、卸载

```powershell
... plugin --profile web remove dsh-skill-creator-hawking300
```

再重启。插件不会在你的 `cordis.patch.yml` 里留任何手工行，所以不用手工清配置。

## 已知边界

- 桌面版 0.2.2-rc.5 未实测。若该版本的命令注册签名不同，命令不会出现，但也不会崩。
- 如果你的 profile 里已经装了 `grill-me-hawking300`，两个技能规则重叠时以那个为准，本插件只补强度档位和收尾清单。
- 生成的 SKILL.md 写在你自己指定的目录，插件不会自动往全局技能目录里塞东西。
