# Third-Party Notices

PixelStudio Beta 0.3.3 contains original project code and separately licensed third-party components. The root `LICENSE` file applies only to original PixelStudio code and content for which the PixelStudio contributors hold the relevant rights. It does not replace or relicense any third-party component.

The existing files in `licenses/` must be retained. This notice supplements those files; it does not replace them.

## 1. Component inventory

| Component | Version | Location / included form | Applicable terms |
|---|---:|---|---|
| CodeMirror | 5.65.16 | `assets/codemirror.min.js`, `assets/codemirror.min.css`, `assets/clike.min.js`, `assets/hint.js`, `assets/hint.css` | MIT; see `licenses/CodeMirror` and Appendix A |
| JSZip | 3.10.1 | `assets/zip.js` (the upstream `dist/jszip.min.js` browser bundle) | MIT OR GPL-3.0-or-later; **PixelStudio elects MIT**. See `licenses/JSZip` and Appendix A |
| pako | 1.0.11 | Bundled inside `assets/zip.js` | MIT; see Appendix A |
| lie | 3.3.0 | Bundled inside `assets/zip.js` | MIT; see Appendix A |
| immediate | 3.0.6 | Bundled inside `assets/zip.js` | MIT; see Appendix A |
| setimmediate | 1.0.5 | Bundled inside `assets/zip.js` | MIT; see Appendix A |
| Eclipse Compiler for Java (ECJ) | 4.6.1; bundle 3.12.1.v20160829-0950 | `build/compiler.jar`; compiled into the application DEX by the build process; ECJ resources are also packaged | EPL-1.0; see `licenses/EPL.html` and the JAR's `about.html` |
| Android dx / AndroidDx | 1.16 | `build/dx.jar`; compiled into the application DEX by the build process | Maven POM declares MIT; underlying Android source files carry Apache-2.0 notices. Both are disclosed below; this is **not** a claim that recipients may arbitrarily choose only one |
| Mindustry API-derived signatures | 160.8 is declared by the README; matching binary recorded in Section 5 | `mindustry/**` entries in `assets/api.jar` | GPL version 3; see `licenses/GPL-3` and Section 2 |
| Arc API-derived signatures | 160.8 is declared by the README; matching binary recorded in Section 5 | `arc/**` entries in `assets/api.jar` | Apache-2.0; see `licenses/Apache-2.0` |
| Android SDK API-derived signatures | Platform 35 is declared by the README; matching binary recorded in Section 5 | `java/**` and `javax/**` entries in `assets/api.jar` | Not relicensed under the project MIT license. See the unresolved issue in Section 5 |

### Verified upstream artifacts

The following bundled files are byte-identical to the stated upstream artifacts:

| File | Upstream artifact | SHA-256 |
|---|---|---|
| `build/compiler.jar` | [`org.eclipse.jdt.core.compiler:ecj:4.6.1`](https://repo.maven.apache.org/maven2/org/eclipse/jdt/core/compiler/ecj/4.6.1/ecj-4.6.1.jar) | `9cddda75f4a1b4469e73f44e7b61a3e897d0f657df4797f9106ffe88c4eeade0` |
| `build/dx.jar` | [`com.rover12421.android:dx:1.16`](https://repo.maven.apache.org/maven2/com/rover12421/android/dx/1.16/dx-1.16.jar) | `4518e5eff4ebe37ee6c30099ef4d932a3112959047a2cbb8fc20ceaedff3f835` |
| `assets/zip.js` | [`jszip@3.10.1/dist/jszip.min.js`](https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js) | `acc7e41455a80765b5fd9c7ee1b8078a6d160bbbca455aeae854de65c947d59e` |

The CodeMirror core file contains `CodeMirror.version = "5.65.16"`. The bundled JSZip file's header identifies JSZip 3.10.1 and pako; the versions of pako, lie, immediate and setimmediate come from the JSZip 3.10.1 lockfile. JSZip's browser mapping leaves Node's `stream` implementation external, so the lockfile's readable-stream dependency family is not listed here as bundled code.

## 2. GPL-3.0 analysis

### JSZip

JSZip is dual licensed. Its package metadata states `MIT OR GPL-3.0-or-later`. PixelStudio selects the MIT branch. Consequently, JSZip's GPL option does not itself impose GPL copyleft on PixelStudio. The GPL text retained in `licenses/JSZip` documents the alternative upstream license; it is not an election of GPL for JSZip.

### Mindustry-derived entries in `assets/api.jar`

The README states that API signatures are generated from Mindustry, Arc and the Android SDK, with method implementations removed. `build/Api.java` reads upstream class files and writes transformed class files to `assets/api.jar`. The Mindustry v160.8 repository provides `LICENSE` containing GNU GPL version 3. Accordingly, the `mindustry/**` transformed class entries must be treated as GPL-3.0-covered material unless the copyright holders provide a different applicable grant.

For source or binary distribution, retain copyright and license notices, provide the GPL-3.0 text, mark the transformation, and provide access to the complete corresponding source and the transformation script. Relevant links are:

- Upstream project: <https://github.com/Anuken/Mindustry>
- Declared-version source tree: <https://github.com/Anuken/Mindustry/tree/v160.8>
- License: <https://github.com/Anuken/Mindustry/blob/v160.8/LICENSE>
- Local transformation script: `build/Api.java`

The transformation removes method implementations and private members; this is a modification of the upstream class representation, not a change of the upstream license. No separate upstream permission for “GPL-3.0 or any later version” was verified, so this notice does not assert such additional permission.

The application reads `api.jar` as compiler API data; the PixelStudio application code does not directly import Mindustry implementation classes. On that structure, original PixelStudio code can be offered under MIT while the Mindustry-derived component remains under GPL-3.0. If a legally relevant combined or derivative work is created beyond mere aggregation, GPL-3.0 may instead govern that combined work as a whole. Adding MIT to the repository must never be presented as removing GPL obligations from the Mindustry-derived entries.

## 3. ECJ and Android dx

### ECJ 4.6.1

- Project: <https://eclipse.dev/jdt/>
- Binary and metadata: <https://repo.maven.apache.org/maven2/org/eclipse/jdt/core/compiler/ecj/4.6.1/>
- Corresponding source JAR: <https://repo.maven.apache.org/maven2/org/eclipse/jdt/core/compiler/ecj/4.6.1/ecj-4.6.1-sources.jar>
- License: Eclipse Public License 1.0, reproduced in `licenses/EPL.html`.

The bundled JAR is unmodified relative to Maven Central. EPL-1.0 remains applicable to ECJ. When distributing ECJ in object form, retain its notices and license and inform recipients how to obtain its source. The separate original PixelStudio modules may remain under MIT; ECJ itself is not relicensed as MIT.

### Android dx / AndroidDx 1.16

- Binary and POM: <https://repo.maven.apache.org/maven2/com/rover12421/android/dx/1.16/>
- Source JAR: <https://repo.maven.apache.org/maven2/com/rover12421/android/dx/1.16/dx-1.16-sources.jar>
- Repackager source repository: <https://github.com/rover12421/AndroidDx>
- Maven POM and `build.gradle`: MIT License.
- Underlying source headers: Apache License 2.0; typical copyright line: `Copyright (C) 2007 The Android Open Source Project`.
- Apache-2.0 text: `licenses/Apache-2.0`.
- MIT permission text: Appendix A. The POM does not provide a distinct copyright line for the repackager, and none is invented here.

These are complementary pieces of provenance, not a verified “MIT or Apache-2.0 at your option” dual-license grant. Both notices must be preserved. No `NOTICE` file was present in the examined dx binary or source JAR.

## 4. Arc and Android SDK signatures

### Arc

The Arc v160.8 repository provides an Apache License 2.0 `LICENSE` file. The `arc/**` entries remain under Apache-2.0 and are not covered by the root MIT grant.

- Project: <https://github.com/Anuken/Arc>
- Declared-version source tree: <https://github.com/Anuken/Arc/tree/v160.8>
- License: <https://github.com/Anuken/Arc/blob/v160.8/LICENSE>
- Local license text: `licenses/Apache-2.0`.

### Android SDK

The README identifies Android SDK Platform 35 as a source of API signatures. The archive does not include the corresponding Android SDK license or a NOTICE establishing the redistribution basis for the derived `java/**` and `javax/**` class entries. Their presence must not be described as MIT-licensed PixelStudio code.

## 5. Unresolved provenance and distribution items

1. **API index reproduction.** Running build/Api.java with these local inputs in order reproduced all 3,855 entry names and uncompressed contents of the checked-in index. ZIP timestamps may differ. This verifies matching binaries, not upstream source commits. See the Linux build section of README.md.

   | Artifact | SHA-256 |
   | --- | --- |
   | Mindustry server 160.8 including Arc (build/game.jar) | faeaf247a8b622de940181a96cb21cb20692d3c3da4e8ac3f79cb4af5059aa6c |
   | Android Platform 35 (build/android-35/android.jar) | 4566663c3876e022b4fa4ced8c8697c4ab1688267f090114fd92d027b32e619b |
   | Checked-in assets/api.jar | 720ecaccf7a19201d56948155ed09a21e2d0a58ec57c31bb7c2689f8e76c352f |

2. **Android SDK-derived entries:** The redistribution basis for the Android SDK-derived entries is not established by the supplied archive. This notice does not cure that issue. Review the applicable Android SDK terms and AOSP notices, or obtain an appropriately licensed replacement, before treating binary redistribution as cleared.

3. **APK notice packaging.** The original v0.3.3-beta APK predates this change. New builds include LICENSE, THIRD_PARTY_NOTICES.md and the licenses directory under assets/legal/ and compare them after signing. This does not resolve the SDK question above.

4. **Build-only tools:** JDK 21, Android SDK Build Tools 35, Python Playwright, Chromium, FFmpeg, zip and unzip are described as build or test tools, not as bundled PixelStudio runtime components. Their license obligations depend on how those tools are separately obtained or redistributed. The README setup commands download Android tools separately; this notice does not grant rights to those downloads.

## Appendix A — MIT copyright notices and permission text

The following copyright notices apply to their respective components. The common MIT permission and disclaimer below apply to each component listed here. Existing `licenses/CodeMirror` and `licenses/JSZip` files also remain part of the distribution.

- **CodeMirror:** Copyright (C) 2017 by Marijn Haverbeke <marijn@haverbeke.berlin> and others.
- **JSZip:** Copyright (c) 2009-2016 Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso.
- **pako:** Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn.
- **lie:** Copyright (c) 2014-2018 Calvin Metcalf, Jordan Harband.
- **immediate:** Copyright (c) 2012 Barnesandnoble.com, llc, Donavon West, Domenic Denicola, Brian Cavalier.
- **setimmediate:** Copyright (c) 2012 Barnesandnoble.com, llc, Donavon West, and Domenic Denicola.
- **AndroidDx repackaging:** The Maven POM declares MIT but supplies no separate copyright line. See the POM and underlying Apache-2.0 notices described in Section 3.

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
