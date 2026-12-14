# 像素助手 · PixelStudio

**像素工厂中文模组编辑器 · Chinese-language Mindustry mod editor for Android**

由 **GPT 6.3 Astra** 制作 · Created by **GPT 6.3 Astra**

[下载 APK · Download APK](https://github.com/obitouchiha1991/PixelStudio/releases/tag/v0.3.3-beta) · [中文指南与构建步骤](GUIDE.zh-CN.md) · [Release notes](RELEASE.md)

![日光、偏好、夜色与编辑器 · Day, settings, night and editor (0.3.1)](preview.png)

## 中文

在安卓手机上用中文写 Java 模组。打开示例工程「青玉与云雀」，选择青玉墙，改一行生命值，再切换到 Java 查看生成的源码。

| 中文编辑 | Java |
| --- | --- |
| `生命值 = 800;` | `health = 800;` |
| `描述 = "精铁墙";` | `description = "精铁墙";` |

- 按建筑、单位和物品浏览代码。物品清单分开显示资源 ID、中文译名和 Java 变量。
- 导入源码 ZIP 和 PNG 贴图，在手机上绘制像素、编辑图层、备份工程，离线打包 JAR。
- 需要 Android 8 或更高版本及较新的系统 WebView。应用没有网络权限。请定期导出源码备份。

## English

Write Mindustry Java mods on Android using Chinese aliases. Open the sample project, change a wall’s health, then switch to Java to inspect the source. String literals and resource IDs stay intact.

Browse buildings, units and items separately. Look up an item’s resource ID and Java variable, edit PNG layers, back up a source ZIP and compile an installable mod JAR offline.

Requires Android 8+ and a recent Android System WebView. The app requests no internet permission. Export backups before uninstalling.

### Build and test

Use Linux, JDK 21, Android SDK Platform 35, Build Tools 35, zip and unzip. Follow the [shell commands](GUIDE.zh-CN.md#linux-构建) to set up the SDK and generate your own local test key. Run `bash build.sh`. The script signs the APK and checks the packaged compiler resources on a desktop JVM. Your signature will differ from the release signature.

### Scope · 适用范围

面向 Mindustry 160.8，基于 Java 7 语法。中文映射和代码分段有覆盖范围限制，不支持任意 Gradle 项目或从 JAR 恢复源码。

Targets Mindustry 160.8 with Java 7 syntax. Translation and section detection are partial. Arbitrary Gradle projects and JAR decompilation are unsupported.

独立社区项目。第三方组件及许可见 [指南](GUIDE.zh-CN.md#第三方) 和 [licenses](licenses/)。  
Independent community project. See the guide and licenses directory for third-party notices.
