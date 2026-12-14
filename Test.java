import java.util.*;
class Test{public static void main(String[] args)throws Exception{
Map<String,byte[]> result=new HashMap<>();
app.pixel.Engine.compile("assets/api.jar",Collections.singletonMap("src/pixel/Main.java",java.nio.file.Files.readString(java.nio.file.Path.of("Main.java"))),result);
for(String n:result.keySet()){System.out.println(n);java.nio.file.Files.write(java.nio.file.Path.of("build/"+n.replace('/','_')),result.get(n));}
}}
