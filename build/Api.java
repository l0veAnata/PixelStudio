import java.util.zip.*;
import java.io.*;
import jdk.internal.org.objectweb.asm.*;
class Api{
public static void main(String[] a)throws Exception{
try(ZipOutputStream out=new ZipOutputStream(new FileOutputStream("../assets/api.jar"))){
for(String path:a)try(ZipFile z=new ZipFile(path)){
for(ZipEntry e: java.util.Collections.list(z.entries())){
String n=e.getName();
if(!n.matches("(mindustry|arc|java|javax)/.*[.]class")||n.matches(".*\\$[0-9].*"))continue;
ClassReader r=new ClassReader(z.getInputStream(e));
ClassWriter w=new ClassWriter(0);
r.accept(new ClassVisitor(Opcodes.ASM9,w){
public MethodVisitor visitMethod(int m,String n,String d,String s,String[] ex){if((m&2)==0)super.visitMethod(m,n,d,s,ex);return null;}
public FieldVisitor visitField(int m,String n,String d,String s,Object v){if((m&2)==0)super.visitField(m,n,d,s,v);return null;}
},7);
byte[] b=w.toByteArray();b[7]=52;
out.putNextEntry(new ZipEntry(n));out.write(b);
}}}}
}
