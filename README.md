# 像素助手 · PixelStudio Beta 0.3.3

安卓端像素工厂 Java 模组编辑器，支持中文编辑、物品 ID 查询、PNG 贴图绘制和离线打包。打开示例工程，修改青玉墙的生命值，切到 Java 即可查看对应源码。

An Android editor for Mindustry Java mods. Write code with Chinese aliases, look up item IDs, draw sprites and build mod JARs offline.

由 GPT 6.3 Astra 制作 · Created by GPT 6.3 Astra

[下载 APK · Download APK](https://github.com/l0veAnata/PixelStudio/releases/download/v0.3.3-beta/PixelStudio-0.3.3.apk) · [中文指南](GUIDE.zh-CN.md) · [Release notes](RELEASE.md) · [第三方声明 · Third-party notices](THIRD_PARTY_NOTICES.md)

![界面预览 · Interface preview (0.3.1)](preview.png)

For Android 8+ and a recent Android System WebView. No internet permission is requested. The beta signature is used; export a source backup before uninstalling or changing signatures.

## 0.3.3 editing tools

The editor's bottom bar scrolls horizontally. Tap an item ID to find that item in the source, copy its ID, or copy or insert its variable in the current language. Only static declarations are recognized; check variable scope before insertion. The inventory is also available from the project page's upper-right menu.

Copy uses the selection by default, or the current editor contents when there is no selection. Select text with the system selection handles, then choose Use Selection to replace it by pasting. Plain text is read from the system clipboard only when Paste is tapped. In Chinese mode, a wall description can be added inside its initializer using `描述 = "由精铁制成。";` (equivalent to `description = "Made of refined iron.";`).

The maintainer reports a successful run on an Android 16 phone (API 36).

## 0.3.2 offline compilation fix

The 45 ECJ parser `.rsc` files and `readableNames.props` are now included. In the original 0.3.1, the first parse could report `missing file parser1.rsc`, followed later by `NoClassDefFoundError`. Install the fixed build with the same signature; no mod changes are needed.

After signing, `build.sh` runs `bash check-apk.sh PixelStudio-0.3.3.apk`. On a desktop JVM, the script uses only ECJ class files and separately loads compiler resources and the API index from the finished APK. It checks repeated compilation, Chinese variable names, syntax diagnostics, DEX output and resource integrity. This check does not emulate the Android runtime.

## 0.3.1 glass interface

- Daylight is the default. Tap the upper-right home-page icon to switch between daylight and night; Grid is also available under Preferences.
- Drag the lens in the preferences panel to see the grid and text below refract. The lens returns when released. Refraction defaults to 68%; setting it to 0% preserves light and dark edges while disabling displacement. Slide the selected bottom-navigation block or language selector and release to switch. Motion and appearance preferences are stored locally.
- `assets/lens.js` draws the background and creates a displacement map from control radii and dimensions. `assets/glass.css` separates the refractive surface from shadows. The visual result depends on Android System WebView's SVG filter support. Java code and textures themselves are not refracted.
- The local project structure is unchanged from 0.3.0, and the application ID is retained. Released APKs use the previous test signature; build packages do not contain the private key.

### Interface verification

On the build machine, point `CHROME` to Chromium and install Python Playwright. `glasscheck.py` uses touch events to verify the lens, sliders, switching, remembered appearance, code zoom and bottom-bar gestures. `upgradecheck.py` reads web resources from two APKs and verifies the existing sample project and font size under the same browser origin. Neither test covers Android installation, the system file picker or on-device frame rate.

```sh
python3 glasscheck.py
python3 upgradecheck.py PixelStudio-0.3.2.apk PixelStudio-0.3.3.apk
```

## Editing and textures

- Choose Project → Texture Library → Import PNG. Select one PNG in the system file picker, set its associated content, layer or custom filename, preview it on the canvas and tap Save. The filename follows the content ID and selected suffix. The image icon at the top of the code editor opens the current object; Replace, Export, Clear and Delete are available in the upper-right More menu.
- New canvases support widths and heights from 1 to 2048 pixels. Tap the first palette color to open the color picker and hexadecimal input. Brush, eraser, fill, eyedropper and move tools are provided. Pan or zoom with two fingers and tap the scale to reset it. Undo history is kept only for the current canvas, with up to 48 steps depending on image size. Save writes an image into the project; PNG export saves only the current layer.
- The canvas's upper-left control switches or adds associated layers. Main, base, bottom, rotor, color and top layers are stored as separate PNGs. The composite preview is centered and is only for checking alignment; final rendering is determined by the game's drawing code. Custom filenames, ore variants and similar content are not guaranteed to compose automatically. Projects are stored locally; back them up regularly. This version cannot re-import a source ZIP larger than 12 MiB compressed or 16 MiB extracted.
- Pinch to zoom in the code area, or tap the bottom font-size control for an 8–42 px slider with 0.5 px steps. Font size is saved across projects. Reduced motion is available in home-page Preferences.
- `assets/sprites.js`, `motion.js` and `glass.css` provide texture editing, touch and motion, and interface styling. `Studio.java` reads and writes files through the Android document picker without network access.
- Retesting requires Python Playwright, Chromium and JDK 21. Tests use Chromium instead of Android WebView and the system file picker. Set `CHROME` to the browser executable, run `bash test.sh`, then run `java -m jdk.compiler/com.sun.tools.javac.Main -cp build/classes -d build/classes Runner.java` and create `build/tested/config/mods`. Pass the Universal Alloy Craft Beta 0.2 source ZIP path as the first argument to `regression.py`, `v3.py`, `compact.py` and `finalcheck.py`. The recording script `tour.py` requires FFmpeg and samples browser animation at 30 fps; it is not a device frame-rate test.

## Chinese-language development and content library

Before installing over an old version, back up the source from the project options. This APK retains the package name, signature and storage location used by 0.1, 0.2 and 0.3, so it can be installed directly over them. A self-built APK has a different signature.

1. Open the sample, select “Jade Wall” (青玉墙), and change `生命值 = 560;` to `生命值 ＝ ８００；`. Switching to Java shows `health = 800;`. Editing and saving preserve code outside the recognized fragments, and section detection does not move registration order. Finish typing before changing languages; switching rebuilds the view and clears that page's undo history.
2. The language still follows Java syntax, with spaces between keywords. Chinese is the default and can be changed in home-page Preferences. There are 519 base mappings, common full-width punctuation, Boolean values, and Chinese/English suggestions. Comments, strings and resource IDs are not translated. Backticks protect Chinese variables whose names collide with translations. Unlisted identifiers remain unchanged. Project translations can be configured in the editor's More menu and are included in source ZIP backups. Completion uses a static dictionary without type inference.
3. The content library scans common constructors, anonymous initializer blocks, configuration immediately following variable declarations, and some factory methods. Filter by type or search IDs and Chinese names. A method may be shared by multiple content objects. Dynamic loops, complex branches and indirect cross-file registration are not guaranteed to be recognized; Source File shows all code. Templates are added automatically to `loadContent()` and support walls, flying units, items and processing factories. Units must be spawned in the sandbox. Template textures are examples; replace the PNGs in a backup and re-import them before reuse.
4. Backup saves a Java source ZIP. Package generates a JAR containing classes, `classes.dex` and resources. Compilation errors can be opened at the relevant file and line when that information is present. Import the result through the game's mod manager and restart; do not enable multiple versions with the same ID simultaneously.
5. `assets/app.js` implements the editing interface; `assets/language.js` handles Chinese conversion, section detection and built-in translations; `assets/art.js` provides icons and scenes; `assets/theme.css` provides interface styles. `regression.py` uses Playwright and the browser selected by `CHROME`, with the Universal Alloy Craft Beta 0.2 source ZIP as its argument. Compile `Runner.java` and `Engine.java` into `build/classes` and create `build/tested/config/mods` before running it.

## Scope

Import a ZIP containing `mod.json` or `assets/mod.json` and Java files, limited to 12 MiB compressed, 16 MiB extracted and 1,000 files. Java source text and PNG textures can be edited. Use only trusted source. Java 7 is supported, with build-time conversion of some single-line `Events.on(SimpleEvent.class, e -> method(e));` forms. Gradle, third-party dependencies, arbitrary lambdas and method references are not parsed. The API index is generated from the 160.8 server and Android 35 public signatures; not every Java library is guaranteed to work in the game client. Source cannot be recovered from a finished JAR.

## Linux build

JDK 21, zip and unzip are required. ECJ, dx and the API index are included. Run the following from the project root to generate your own test signature.

```sh
(cd build && curl -fLO https://dl.google.com/android/repository/build-tools_r35_linux.zip && unzip -q build-tools_r35_linux.zip && curl -fLO https://dl.google.com/android/repository/platform-35_r02.zip && unzip -q platform-35_r02.zip)
keytool -genkeypair -alias dev -keystore build/key.p12 -storepass android -keyalg RSA -validity 9000 -dname CN=PixelDev
bash build.sh
```

After changing `words` or `Main.java`, run `python3 data.py`. To regenerate the optional index, place the corresponding Mindustry `server-release.jar` at `build/game.jar`, then run:

```sh
(cd build && java --add-exports java.base/jdk.internal.org.objectweb.asm=ALL-UNNAMED Api.java game.jar android-35/android.jar)
bash test.sh
```

`Studio.java` handles the system file picker and WebView. `Engine.java` handles ECJ compilation and dx conversion. `assets/app.js` handles project storage, completion, backup and packaging. Tests drive the page in Chromium and use `Runner.java` instead of the Android bridge to run the same Engine, export two JARs and load them in the 160.8 headless server. 

## Third parties

CodeMirror 5.65.16 and JSZip 3.10.1 use MIT. ECJ 4.6.1 uses EPL 1.0; source is available at <https://repo.maven.apache.org/maven2/org/eclipse/jdt/core/compiler/ecj/4.6.1/>. Android dx comes from Maven `com.rover12421.android:dx:1.16`, Apache 2.0. API signatures come from <https://github.com/Anuken/Mindustry>, <https://github.com/Anuken/Arc> and the Android SDK. The index is for compilation only, with method implementations removed. See the `licenses` directory for licenses.

Additional clarification: JSZip is dual licensed under MIT or GPL-3.0-or-later, and this project elects MIT. Its distribution file also embeds pako, lie, immediate and setimmediate. The dx 1.16 Maven POM declares MIT, while the underlying Android source files carry Apache-2.0 headers; both notices are retained. Mindustry-derived API entries are under GPL-3.0, and Arc-derived entries are under Apache-2.0. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the complete component inventory, license text, source links and unresolved items.

## License

Original PixelStudio code and content are licensed under the [MIT License](LICENSE). This grant does not cover third-party components or change their existing licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for third-party notices; the original license texts remain in the `licenses/` directory.

In particular, JSZip's GPL-3.0-or-later branch is optional and this project elects MIT; by contrast, the Mindustry-derived `mindustry/**` entries in `assets/api.jar` are treated as GPL-3.0 material. See Section 5 of the notices for API input hashes and the unresolved SDK redistribution question. New builds package notices under assets/legal/. The original v0.3.3-beta APK is unchanged.
