#!/bin/bash
set -eu
B=build/android-15
A=build/android-35/android.jar
mkdir -p build/app build/dex
$B/aapt2 compile --dir res -o build/res.zip
$B/aapt2 link -I "$A" --manifest AndroidManifest.xml -A assets -o build/app.apk build/res.zip
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -cp "$A:build/compiler.jar:build/dx.jar" -d build/app Engine.java Studio.java
$B/d8 --lib "$A" --classpath build/compiler.jar --classpath build/dx.jar --min-api 26 --output build/dex build/app/app/pixel/*.class
if [ ! -f build/libs/classes.dex ];then mkdir -p build/libs; $B/d8 --min-api 26 --lib "$A" --output build/libs build/compiler.jar build/dx.jar;fi
cp build/libs/classes.dex build/dex/classes2.dex
(cd build/dex && zip -q ../app.apk classes*.dex)
mkdir -p build/resources
(cd build/resources && unzip -qo ../compiler.jar "*.properties" "*.rsc" "*.props" && zip -qr ../app.apk org)
legal=$(mktemp -d)
trap 'rm -rf "$legal"' EXIT
mkdir -p "$legal/assets/legal"
cp -R LICENSE THIRD_PARTY_NOTICES.md licenses "$legal/assets/legal/"
apk="$PWD/build/app.apk"
(cd "$legal" && zip -qr "$apk" assets/legal)
$B/zipalign -f 4 build/app.apk build/aligned.apk
$B/apksigner sign --ks build/key.p12 --ks-pass pass:android --out PixelStudio-0.3.3.apk build/aligned.apk
$B/apksigner verify --verbose PixelStudio-0.3.3.apk
unzip -q PixelStudio-0.3.3.apk "assets/legal/*" -d "$legal/check"
diff -qr "$legal/assets/legal" "$legal/check/assets/legal"
bash check-apk.sh PixelStudio-0.3.3.apk
