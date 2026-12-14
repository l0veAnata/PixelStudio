package app.pixel;
import android.app.*;
import android.os.*;
import android.content.*;
import android.webkit.*;
import android.util.Base64;
import java.io.*;
import java.util.*;
import org.json.*;
public class Studio extends Activity{
 WebView web; byte[] pending;
 android.widget.FrameLayout frame;
 private void chrome(String style){
  boolean light=!"night".equals(style);
  int sky=light?("grid".equals(style)?0xffe8edf1:0xffd5eeef):0xff478997;
  int base=light?("grid".equals(style)?0xffe8edf1:0xfff3d4c9):0xff516888;
  int flags=android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
  android.view.View decor=getWindow().getDecorView();
  int mode=decor.getSystemUiVisibility();
  decor.setSystemUiVisibility(light?mode|flags:mode&~flags);
  getWindow().setStatusBarColor(sky);
  getWindow().setNavigationBarColor(base);
  frame.setBackground(new android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,new int[]{sky,base}));
 }

 void call(String f,String s){runOnUiThread(()->web.evaluateJavascript(f+"("+JSONObject.quote(s)+")",null));}
 void fail(Throwable t){call("failure",t.toString());}
 public void onCreate(Bundle b){
 super.onCreate(b);
 frame=new android.widget.FrameLayout(this);
 chrome("day");
 web=new WebView(this);
 frame.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
 setContentView(frame);
 web.setBackgroundColor(0x00000000);
 frame.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i.consumeSystemWindowInsets();});
 WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
 web.setWebChromeClient(new WebChromeClient());
 web.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
 public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
 String p=r.getUrl().getPath().substring(1);
 if(p.matches("[a-zA-Z0-9.-]+[.](html|css|js)"))try{return new WebResourceResponse(p.endsWith("js")?"application/javascript":p.endsWith("css")?"text/css":"text/html","UTF-8",getAssets().open(p));}catch(Exception e){}
 return new WebResourceResponse("text/plain","UTF-8",null);
 }});
 web.addJavascriptInterface(new Bridge(),"Host");web.loadUrl("https://pixel.local/index.html");
 }
 public void onBackPressed(){web.evaluateJavascript("back()",v->{if(!"true".equals(v))moveTaskToBack(true);});}
 static byte[] read(InputStream in)throws Exception{
 try(InputStream stream=in; ByteArrayOutputStream out=new ByteArrayOutputStream()){
 byte[] buf=new byte[16384];int k;while((k=stream.read(buf))!=-1){if(out.size()+k>12*1024*1024)throw new IOException("文件超过 12 MB");out.write(buf,0,k);}return out.toByteArray();}
 }
 public final class Bridge{
 @JavascriptInterface public void writeClip(String s){runOnUiThread(()->{
  try{
   if(s.length()>200000)throw new IllegalArgumentException();
   ((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("代码",s));
   call("notice","已复制");
  }catch(Exception e){call("notice","复制失败，请缩短选区后重试");}
 });}
 @JavascriptInterface public void readClip(int request){runOnUiThread(()->{
  String s="";
  try{
   if(hasWindowFocus()){
    ClipData data=((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip();
    if(data!=null&&data.getItemCount()>0&&data.getItemAt(0).getText()!=null)s=data.getItemAt(0).getText().toString();
   }
  }catch(Exception ignored){}
  call("acceptClip",request+"|"+s);
 });}
 @JavascriptInterface public void appearance(String theme){runOnUiThread(()->chrome(theme));}
 @JavascriptInterface public void pick(){runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE),1));}
 @JavascriptInterface public void pickPNG(){
  runOnUiThread(()->{
   try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/png").addCategory(Intent.CATEGORY_OPENABLE),3);}
   catch(Exception e){fail(e);}
  });
 }
 @JavascriptInterface public void save(String name,String data){
 pending=Base64.decode(data,0);
 runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/octet-stream").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,name),2));
 }
 @JavascriptInterface public void build(String src){
 try{
 File api=new File(getCacheDir(),"api.jar");
 try(FileOutputStream out=new FileOutputStream(api)){out.write(read(getAssets().open("api.jar")));}
 JSONObject j=new JSONObject(src);Map<String,String> files=new HashMap<>();
 for(Iterator<String> it=j.keys();it.hasNext();){String n=it.next();files.put(n,j.getString(n));}
 Map<String,byte[]> result=new HashMap<>();Engine.compile(api.getAbsolutePath(),files,result);
 JSONObject o=new JSONObject();for(String k:result.keySet())o.put(k,Base64.encodeToString(result.get(k),2));
 call("compiled",o.toString());
 }catch(Throwable t){fail(t);}
 }
 }
 protected void onActivityResult(int code,int result,Intent data){
 super.onActivityResult(code,result,data);
 if(result!=RESULT_OK||data==null){pending=null;call("notice","已取消");return;}
 new Thread(()->{try{
 if(code==3){
  android.net.Uri uri=data.getData();
  String name="sprite.png";
  try(android.database.Cursor cur=getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){
   if(cur!=null&&cur.moveToFirst())name=cur.getString(0);
  }catch(Exception ignored){}
  byte[] png=read(getContentResolver().openInputStream(uri));
  if(png.length<33||png[0]!=(byte)137||png[1]!=80||png[2]!=78||png[3]!=71)throw new IOException("请选择 PNG 格式的贴图");
  call("pickedPNG",new JSONObject().put("name",name).put("data",Base64.encodeToString(png,2)).toString());
 }else if(code==1)call("receive",Base64.encodeToString(read(getContentResolver().openInputStream(data.getData())),2));
 else if(code==2&&pending!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){out.write(pending);}pending=null;call("notice","文件已保存");}
 }catch(Throwable t){fail(t);}}).start();
 }
}
