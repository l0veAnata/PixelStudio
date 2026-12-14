set -e
C=build/compiler.jar:build/dx.jar:build/classes
java -m jdk.compiler/com.sun.tools.javac.Main -cp "$C" -d build/classes Engine.java Test.java
java -cp "$C" Test
