import java.util.*;
import java.nio.file.*;
class Runner{
public static void main(String[] args)throws Exception{
Map<String,byte[]> r=new HashMap<>();
app.pixel.Engine.compile("assets/api.jar",Collections.singletonMap(args[0],Files.readString(Path.of("build/in.java"))),r);
for(String n:r.keySet())System.out.println(n+" "+Base64.getEncoder().encodeToString(r.get(n)));
}}
