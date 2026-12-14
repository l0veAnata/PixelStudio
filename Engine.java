package app.pixel;
import java.util.*;
import java.io.*;
import org.eclipse.jdt.internal.compiler.*;
import org.eclipse.jdt.internal.compiler.batch.*;
import org.eclipse.jdt.internal.compiler.impl.CompilerOptions;
import org.eclipse.jdt.internal.compiler.problem.DefaultProblemFactory;
import com.android.dx.cf.direct.*;
import com.android.dx.dex.cf.*;
import com.android.dx.dex.file.*;
import com.android.dx.dex.DexOptions;
import com.android.dx.command.dexer.DxContext;
public class Engine{
 public static void compile(String api,Map<String,String> files,Map<String,byte[]> output)throws Exception{
 FileSystem fs=new FileSystem(new String[]{api},new String[0],"UTF-8");
 try{
 StringBuilder errors=new StringBuilder();
 Map<String,String> opts=new HashMap<>();
 opts.put(CompilerOptions.OPTION_Source,"1.7");opts.put(CompilerOptions.OPTION_TargetPlatform,"1.7");opts.put(CompilerOptions.OPTION_Compliance,"1.7");
 org.eclipse.jdt.internal.compiler.Compiler c=new org.eclipse.jdt.internal.compiler.Compiler(fs,DefaultErrorHandlingPolicies.proceedWithAllProblems(),opts,r->{
 if(r.hasErrors())for(org.eclipse.jdt.core.compiler.CategorizedProblem p:r.getErrors())errors.append(p.getOriginatingFileName()).append(":").append(p.getSourceLineNumber()).append("  ").append(p.getMessage()).append("\n");
 else for(ClassFile f:r.getClassFiles())output.put(new String(f.fileName())+".class",f.getBytes());
 },new DefaultProblemFactory(Locale.ENGLISH));
 ArrayList<CompilationUnit> units=new ArrayList<>();
 for(String name:files.keySet())units.add(new CompilationUnit(files.get(name).toCharArray(),name,"UTF-8"));
 c.compile(units.toArray(new CompilationUnit[0]));
 if(errors.length()>0)throw new Exception(errors.toString());
 if(output.isEmpty())throw new Exception("未生成任何类");
 DexOptions opt=new DexOptions();opt.minSdkVersion=21;
 DexFile dex=new DexFile(opt);DxContext ctx=new DxContext();
 for(String n:output.keySet()){
 byte[] b=output.get(n);DirectClassFile cf=new DirectClassFile(b,n,true);
 cf.setAttributeFactory(StdAttributeFactory.THE_ONE);cf.getMagic();
 dex.add(CfTranslator.translate(ctx,cf,b,new CfOptions(),opt,dex));
 }
 output.put("classes.dex",dex.toDex(null,false));
 }finally{fs.cleanup();}
 }
}
