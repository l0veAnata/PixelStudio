import java.nio.file.*;
import java.util.*;
import app.pixel.Engine;

class ApkCheck {
    public static void main(String[] args) throws Exception {
        String api = args[0];
        String demo = Files.readString(Path.of("Main.java"));
        for (int i=0; i<2; ++i) {
            try {
                check(api,"pixel/Main", demo);
            } catch (LinkageError e) {
                e.printStackTrace();
                if (i==1) throw e;
            }
        }
        check(api,"sample/Wall","package sample; public class Wall { public int 生命值 = 800; }");
        try {
            check(api,"sample/Bad","package sample; public class Bad { int x = ; }");
            throw new AssertionError("Invalid Java accepted");
        } catch (Exception expected) {
            if (!expected.getMessage().contains("Bad.java:1")) throw expected;
            System.out.println("Syntax error diagnosed correctly");
        }
        if(args.length>1)check(api,"uac/AlloyMod",Files.readString(Path.of(args[1])));
    }
    static void check(String api,String name,String code) throws Exception {
        Map<String,byte[]> out=new HashMap<>();
        Engine.compile(api,Collections.singletonMap("src/"+name+".java",code),out);
        byte[] dex=out.get("classes.dex");
        if(!out.containsKey(name+".class") || dex==null || dex.length<112 || dex[0]!='d'||dex[1]!='e'||dex[2]!='x') throw new AssertionError(name);
        System.out.println(name+" OK, dex bytes "+dex.length);
    }
}
