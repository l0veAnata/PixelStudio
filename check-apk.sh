#!/bin/bash
# Use only class bytecode from the host ECJ. All compiler resources must
# resolve via the signed APK on the class path, just as on device.
set -eu
apk=$(realpath "$1")
shift
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
unzip -q build/compiler.jar '*.class' -d "$temp"
unzip -p "$apk" assets/api.jar > "$temp/api.jar"
cp="$temp:build/dx.jar:$apk"
java -m jdk.compiler/com.sun.tools.javac.Main -cp "$cp" -d "$temp" Engine.java ApkCheck.java
java -cp "$cp" ApkCheck "$temp/api.jar" "$@"
unzip -q build/compiler.jar '*.props' '*.rsc' '*.properties' -d "$temp/ref"
unzip -q "$apk" 'org/*' -d "$temp/packaged"
diff -qr "$temp/ref/org" "$temp/packaged/org"
