package app.tempo.coach;
import android.app.Activity;
import android.os.Bundle;
import android.Manifest;
import android.content.pm.PackageManager;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.Arrays;

public class MainActivity extends Activity {
    private static native byte[] infer(String file,byte[] prompt);
    private static final java.util.concurrent.atomic.AtomicBoolean busy=new java.util.concurrent.atomic.AtomicBoolean();
    private static final long MODEL_SIZE=1117320736L;
    private final class LocalTrainer {
        String reply(String prompt) {
            if(prompt==null||prompt.length()>16000)return "";
            try {
                System.loadLibrary("tempo");
                File dir=getNoBackupFilesDir();
                File model=new File(dir,"qwen-6a1a2eb6.gguf");
                if(model.length()!=MODEL_SIZE){
                    File part=new File(dir,"qwen.tmp");
                    if(dir.getUsableSpace()+part.length()<MODEL_SIZE+134217728L)
                        return "Free at least 1.3 GB of phone storage for the offline model and try again.";
                    java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
                    try(InputStream in=getAssets().open("tempo.gguf",android.content.res.AssetManager.ACCESS_STREAMING);
                        FileOutputStream out=new FileOutputStream(part)){
                        byte[] buf=new byte[262144];
                        int n;
                        while((n=in.read(buf))!=-1){out.write(buf,0,n);digest.update(buf,0,n);}
                        out.getFD().sync();
                    }
                    String hash=String.format("%064x",new java.math.BigInteger(1,digest.digest()));
                    if(!hash.equals("6a1a2eb6d15622bf3c96857206351ba97e1af16c30d7a74ee38970e434e9407e")
                        ||!part.renameTo(model))return "Could not prepare the AI model. Check storage and reinstall the signed APK if needed.";
                }
                byte[] result=infer(model.getAbsolutePath(),prompt.getBytes("UTF-8"));
                return result==null?"":new String(result,"UTF-8");
            } catch(Exception|LinkageError ignored){return "";}
        }
    }
    private WebView web;
    private Speech speech;
    private PermissionRequest pending;
    private static final String ORIGIN="https://tempo.invalid";
    private boolean active;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web=new WebView(this);
        speech=new Speech(this,web);
        web.addJavascriptInterface(speech,"TempoVoice");
        web.setBackgroundColor(0xff101114);
        // Resize the WebView itself. Web content can otherwise draw behind
        // navigation controls even when padding is set directly on WebView.
        FrameLayout safe=new FrameLayout(this);
        safe.setBackgroundColor(0xff0c0d11);
        safe.addView(web);
        safe.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),
                         i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        setContentView(safe);
        safe.requestApplyInsets();
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String s=r.getUrl().toString();
                if(s.startsWith(ORIGIN+"/")){
                    String name=r.getUrl().getPath().substring(1);
                    String type=name.endsWith(".wasm")?"application/wasm":
                        name.endsWith(".js")||name.endsWith(".mjs")?"text/javascript":
                        name.endsWith(".css")?"text/css":name.endsWith(".html")?"text/html":
                        name.endsWith(".woff2")?"font/woff2":"application/octet-stream";
                    if(!name.contains("..")&&!name.endsWith(".gguf")&&!name.endsWith(".bin"))try{
                        return new WebResourceResponse(type,type.startsWith("text/")?"UTF-8":null,getAssets().open(name));
                    }catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){
                if(!active||pending!=null||!ORIGIN.equals(r.getOrigin().toString().replaceFirst("/$",""))||
                  !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){
                    r.deny();return;
                }
                if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED)
                    r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else{
                    pending=r;
                    requestPermissions(new String[]{Manifest.permission.CAMERA},7);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r){if(r==pending)pending=null;}
        });
        web.addJavascriptInterface(new Object(){
            final LocalTrainer coach=new LocalTrainer();
            @JavascriptInterface public void ask(int id,String payload){
                if(!busy.compareAndSet(false,true)){deliver(id,"The previous reply is still running. Try again shortly.");return;}
                new Thread(()->{
                    try {deliver(id,coach.reply(payload));}
                    finally {busy.set(false);}
                }).start();
            }

            private void deliver(int id,String answer){
                runOnUiThread(()->{
                    if(!isDestroyed())web.evaluateJavascript("window.tempoAnswer?.("+id+","+
                        org.json.JSONObject.quote(answer)+")",null);
                });
            }
        },"TempoLocal");
        web.loadUrl(ORIGIN+"/index.html");
    }
    @Override public void onRequestPermissionsResult(int id,String[] names,int[] grants){
        if(id==8)speech.permission(grants.length>0&&grants[0]==PackageManager.PERMISSION_GRANTED);
        if(id==7&&pending!=null){
            if(grants.length>0&&grants[0]==PackageManager.PERMISSION_GRANTED)
                pending.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pending.deny();
            pending=null;
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.tempoBack ? window.tempoBack() : false", handled->{
            if(!"true".equals(handled))super.onBackPressed();
        });
    }
    @Override public void onResume(){super.onResume();active=true;speech.resume();web.onResume();}
    @Override public void onPause(){active=false;speech.pause();web.onPause();super.onPause();}
    @Override public void onStop(){web.evaluateJavascript("window.releaseCamera?.()",null);super.onStop();}
    @Override public void onDestroy(){speech.destroy();web.destroy();super.onDestroy();}
}
