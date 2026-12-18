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
    private WebView web;
    private PermissionRequest pending;
    private static final String ORIGIN="https://tempo.invalid";
    private boolean active;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web=new WebView(this);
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
                    if(!name.contains(".."))try{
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
        web.loadUrl(ORIGIN+"/index.html");
    }
    @Override public void onRequestPermissionsResult(int id,String[] names,int[] grants){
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
    @Override public void onResume(){super.onResume();active=true;web.onResume();}
    @Override public void onPause(){active=false;web.onPause();super.onPause();}
    @Override public void onStop(){web.evaluateJavascript("window.releaseCamera?.()",null);super.onStop();}
    @Override public void onDestroy(){web.destroy();super.onDestroy();}
}
