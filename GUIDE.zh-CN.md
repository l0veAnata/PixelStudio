# 像素助手 Beta 0.3.3

适用于 Android 8+ 和近期 Android System WebView。无网络权限。测试版签名，请在卸载或换签名前导出源码备份。

## 0.3.3 编辑工具

编辑器底栏可横滑。点物品 ID 搜索源码中的物品，复制 ID、复制或插入当前语言的变量。仅能识别静态声明，插入前检查变量作用域。项目页右上角菜单也能打开清单。

复制默认取选区，无选区时复制当前编辑区。选取可通过系统选区手柄选择文本，点使用选区后可粘贴替换。仅点击粘贴时读取系统剪贴板的纯文本。中文模式可在墙体初始化块内添加 描述 = "由精铁制成。"; 。

## 0.3.2 离线编译修复

补齐 ECJ 解析器的 45 个 .rsc 文件和 readableNames.props。原版 0.3.1 的首次解析可能报 missing file parser1.rsc，之后可能报 NoClassDefFoundError。安装同一签名的修复版即可，无需修改模组。

build.sh 签名后会运行 bash check-apk.sh PixelStudio-0.3.3.apk。脚本在桌面 JVM 上只使用 ECJ 的类文件，单独从成品 APK 加载编译器资源和 API 索引，验证重复编译、中文变量名、语法诊断、DEX 输出与资源完整性。该检查不模拟 Android 运行时。

## 0.3.1 玻璃界面

- 默认使用日光。点首页右上角的图标可以切换日光与夜色，在「偏好」里还可选择网格。
- 拖动偏好面板中的透镜，观察下方方格和文字的偏折。松开后透镜归位。折射滑杆默认 68%，设为 0% 可保留明暗边缘并关闭位移。滑动底部导航的选中块或中英文选择器，松开时切换。动效开关和外观选项在本机保存。
- assets/lens.js 绘制背景，根据控件圆角和尺寸生成位移图。assets/glass.css 将折射面与阴影分开。具体视觉效果取决于 Android System WebView 对 SVG 滤镜的支持。Java 代码和贴图本身不参与折射。
- 与 0.3.0 的本地项目结构相同，沿用相同的应用 ID。发布的 APK 沿用之前的测试签名，构建包不含私钥。

### 界面验证

在构建机中将 CHROME 指向 Chromium，安装 Python Playwright。glasscheck.py 使用触摸事件验证透镜、滑杆、切换、外观记忆、代码缩放和底栏手势。upgradecheck.py 从两个 APK 读取网页资源，在同一浏览器来源验证既有示例工程与字号。两者都不覆盖安卓设备安装、系统文件选择器或真机帧率。

```sh
python3 glasscheck.py
python3 upgradecheck.py PixelStudio-0.3.2.apk PixelStudio-0.3.3.apk
```

## 编辑与贴图

- 项目 → 贴图库 → 导入 PNG。系统文件选择器中选择一张 PNG，设置关联内容、图层或自定义文件名，在画布中预览后点保存。文件名会跟随内容 ID 和所选后缀。可以从代码编辑页顶部的图片图标进入当前对象，右上角更多菜单可替换、导出、清空或删除贴图。
- 新建画布支持 1–2048 像素的宽和高。点调色盘首个颜色可打开色板和十六进制输入。使用画笔、橡皮、填充、取色和移动工具，双指平移或缩放，轻触比例复位。撤销记录仅在当前画布中保留，按图片大小最多 48 步。修改图片后点保存才会写入项目，导出 PNG 只保存当前图层。
- 画布左上角切换或增加关联图层。主图、底座、底部、转子、颜色层、顶部以独立 PNG 存储。合成预览居中排列，仅用于检查对齐，最终效果由游戏的绘制代码决定。自定义文件名、矿石变体等不保证自动组合。项目保存在设备本地，请定期备份。源文件 ZIP 超过 12 MiB 或解压超过 16 MiB 时本版不能重新导入。
- 在代码区双指缩放，或点底部字号打开 8–42 px 滑杆，最小步长 0.5 px。字号会跨项目保存。主页偏好可以切换精简动效。
- 新增 assets/sprites.js、motion.js、glass.css，负责贴图编辑、触控与动效、界面样式。Studio.java 通过安卓文档选择器读写文件，不需要联网。
- 复测需要 Python Playwright、Chromium、JDK 21。测试使用 Chromium 代替安卓 WebView 和系统文件选择器。设置 CHROME 指向浏览器可执行文件，运行 bash test.sh 后执行 java -m jdk.compiler/com.sun.tools.javac.Main -cp build/classes -d build/classes Runner.java 并创建 build/tested/config/mods。运行 regression.py、v3.py、compact.py 和 finalcheck.py 时传入《通用合金工艺》Beta 0.2 源码 ZIP 路径作为首个参数。录屏脚本 tour.py 需要 FFmpeg，按 30 fps 采样浏览器动画，不能用作设备帧率测试。

## 中文开发与内容库

安装旧版时可先从项目选项备份源码。此 APK 沿用 0.1、0.2 和 0.3 的包名、签名、存储位置，直接覆盖安装。自行构建的签名不同。

1. 打开示例，点「青玉墙」，将「生命值 = 560;」改为「生命值 ＝ ８００；」。切换 Java 即可看到 health = 800;。编辑和保存时保留源文件中片段之外的代码，分段不会移动注册顺序。请在切换语言前完成输入，切换会重建视图并清空该页撤销历史。
2. 语言仍遵循 Java 语法，关键词之间用空格分隔。默认中文，可在首页偏好中修改。519 个基础映射，支持常用全角标点、布尔值和中英文联想。注释、字符串、资源 ID 不翻译。中文变量与译名重名时使用反引号保护。词库未收录的标识符原样显示，可通过编辑页更多菜单配置项目译名。译名会随源码 ZIP 一起备份。补全使用静态词典，无类型推断。
3. 内容库自动扫描常见的构造器、匿名初始化块、紧随变量声明的配置及部分工厂方法。点类型筛选，或搜索 ID 和中文名。方法可能被多个内容共用。动态循环、复杂分支、跨文件间接注册不保证识别，打开「源文件」可查看全部代码。模板自动添加到 loadContent()，支持墙体、飞行单位、物品和加工厂。单位需在沙盒生成。模板贴图是示例，重复使用前可在备份中替换 PNG 并重新导入。
4. 选择「备份」保存 Java 源码 ZIP，选择「打包」生成含 class、classes.dex 和资源的 JAR。编译错误包含文件及行号时可以跳转查看。选择游戏模组管理导入成品并重启，不要同时启用相同 ID 的多个版本。
5. 编辑界面 assets/app.js，中文转换、分段和内置译名 assets/language.js，图标和场景 assets/art.js，界面样式 assets/theme.css。regression.py 使用 Playwright 和 CHROME 指定的浏览器，参数传入通用合金工艺 Beta 0.2 源码 ZIP。运行前编译 Runner.java、Engine.java 到 build/classes 并创建 build/tested/config/mods 目录。

## 范围

导入带 mod.json 或 assets/mod.json 和 Java 文件的 ZIP，限压缩后 12 MiB，解压后 16 MiB，1000 个文件。可编辑源码文本与 PNG 贴图。请只使用可信源码。Java 7，支持部分单行 Events.on(SimpleEvent.class, e -> method(e)); 写法的构建时转换。不解析 Gradle、第三方依赖、任意 Lambda 或方法引用。API 索引由 160.8 服务端及 Android 35 公共签名生成，不能保证所有 Java 库都可在游戏客户端使用。不能从成品 JAR 恢复源码。

## Linux 构建

JDK 21、zip、unzip。工程附带 ECJ、dx 和 API 索引。以下在工程根目录运行，生成自有测试签名。

```sh
(cd build && curl -fLO https://dl.google.com/android/repository/build-tools_r35_linux.zip && unzip -q build-tools_r35_linux.zip && curl -fLO https://dl.google.com/android/repository/platform-35_r02.zip && unzip -q platform-35_r02.zip)
keytool -genkeypair -alias dev -keystore build/key.p12 -storepass android -keyalg RSA -validity 9000 -dname CN=PixelDev
bash build.sh
```

修改 words 或 Main.java 后运行 python3 data.py。可选更新索引时，将对应版 Mindustry server-release.jar 放到 build/game.jar 后运行以下命令。

```sh
(cd build && java --add-exports java.base/jdk.internal.org.objectweb.asm=ALL-UNNAMED Api.java game.jar android-35/android.jar)
bash test.sh
```

Studio.java 负责系统文件选择与 WebView。Engine.java 负责 ECJ 编译及 dx 转换。assets/app.js 负责项目存储、补全、备份、打包。测试中以 Chromium 驱动页面并通过 Runner.java 替代安卓桥接运行同一 Engine，导出两个 JAR 并在 160.8 无头服务端加载。维护者已在 Android 16（API 36）手机上确认 0.3.3 可运行。

## 第三方

CodeMirror 5.65.16 和 JSZip 3.10.1 使用 MIT。ECJ 4.6.1 使用 EPL 1.0，源代码见 https://repo.maven.apache.org/maven2/org/eclipse/jdt/core/compiler/ecj/4.6.1/ 。Android dx 来自 Maven com.rover12421.android:dx:1.16，Apache 2.0。API 签名来自 https://github.com/Anuken/Mindustry 和 https://github.com/Anuken/Arc 以及 Android SDK。索引仅供编译，去除了方法实现。许可见 licenses 目录。

[原创部分的 MIT 许可](LICENSE) 与 [第三方声明](THIRD_PARTY_NOTICES.md) 分别列出。新构建会将许可文件放入 APK 的 assets/legal/ 目录，已发布的旧包不变。
