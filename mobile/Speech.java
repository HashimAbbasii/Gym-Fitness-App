package app.tempo.coach;

import android.Manifest;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import java.util.Locale;
import java.util.Comparator;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.media.*;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.util.Arrays;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.json.JSONObject;

final class Speech {
    private static native byte[] decode(AssetManager assets,short[] samples,boolean urdu);
    private static native short[] synthesize(String text,boolean female);
    private final MainActivity app;
    private final WebView web;
    private final ExecutorService input=Executors.newSingleThreadExecutor();
    private final ExecutorService output=Executors.newSingleThreadExecutor();
    private final AtomicInteger generation=new AtomicInteger();
    private volatile int session;
    private volatile boolean recording,foreground;
    private volatile boolean awaiting;
    private boolean urdu;
    private static final int RATE=16000;
    private TextToSpeech system;
    private volatile boolean ready;
    Speech(MainActivity a,WebView w){
        app=a;web=w;
        system=new TextToSpeech(app,status->app.runOnUiThread(()->{
            if(status!=TextToSpeech.SUCCESS||system==null||system.getVoices()==null)return;
            Voice best=system.getVoices().stream()
                .filter(v->!v.isNetworkConnectionRequired()&&"en".equals(v.getLocale().getLanguage())
                    &&!v.getFeatures().contains("notInstalled"))
                .max(Comparator.comparingInt(Voice::getQuality)
                    .thenComparingInt(v->Locale.US.equals(v.getLocale())?1:0)).orElse(null);
            ready=best!=null&&system.setVoice(best)==TextToSpeech.SUCCESS;
        }));
    }
    private void stopDevice(){app.runOnUiThread(()->{if(system!=null)system.stop();});}
    @JavascriptInterface public boolean deviceReady(){return ready;}
    @JavascriptInterface public void deviceSpeak(String raw,float rate){
        if(!foreground||recording||raw==null||raw.trim().isEmpty())return;
        final int ticket=generation.incrementAndGet();
        app.runOnUiThread(()->{
            if(ticket!=generation.get()||!foreground||recording)return;
            if(ready&&system!=null){
                system.setSpeechRate(Math.max(.75f,Math.min(1.25f,rate)));
                if(system.speak(raw.substring(0,Math.min(raw.length(),850)),TextToSpeech.QUEUE_FLUSH,
                    null,"tempo-"+ticket)==TextToSpeech.SUCCESS)return;
            }
            speak(raw,true);
        });
    }
    void resume(){foreground=true;}
    void pause(){
        foreground=false;
        if(awaiting){silence();return;}
        cancel();
        send(session,"error","Voice input paused. Tap the mic to start again.");
    }
    void destroy(){ready=false;if(system!=null){system.shutdown();system=null;}cancel();pause();input.shutdownNow();output.shutdownNow();}
    @JavascriptInterface public void cancel(){
        stopDevice();++session;recording=false;awaiting=false;generation.incrementAndGet();
    }
    @JavascriptInterface public void silence(){stopDevice();generation.incrementAndGet();}
    @JavascriptInterface public void finish(){recording=false;}
    @JavascriptInterface public void listen(boolean translate){
        app.runOnUiThread(()->{
            if(!foreground||recording||awaiting)return;
            silence();urdu=translate;
            if(app.checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED){
                awaiting=true;
                app.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},8);
            }else begin();
        });
    }
    void permission(boolean granted){
        if(!awaiting)return;
        awaiting=false;
        if(granted)begin();else send(session,"error","Allow microphone access in Android settings or type your question.");
    }
    private void send(int id,String state,String value){
        app.runOnUiThread(()->{
            if(session==id&&!app.isDestroyed())web.evaluateJavascript(
              "window.voiceEvent?.("+JSONObject.quote(state)+","+JSONObject.quote(value)+")",null);
        });
    }
    private void begin(){
        final int id=++session;
        final boolean translate=urdu;
        recording=true;
        input.execute(()->{
            try{
                System.loadLibrary("voice");
                short[] audio=new short[12*RATE];
                int n=0;
                int min=AudioRecord.getMinBufferSize(RATE,AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT);
                AudioRecord mic=new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION,RATE,
                    AudioFormat.CHANNEL_IN_MONO,AudioFormat.ENCODING_PCM_16BIT,Math.max(min,8192));
                try{
                    if(session!=id)return;
                    mic.startRecording();
                    send(id,"listening","");
                    while(recording&&session==id&&n<audio.length){
                        int count=mic.read(audio,n,Math.min(1600,audio.length-n));
                        if(count<=0)throw new IllegalStateException();
                        n+=count;
                    }
                }finally{mic.release();if(session==id)recording=false;}
                if(id!=session)return;
                send(id,"processing","");
                byte[] data=decode(app.getAssets(),Arrays.copyOf(audio,n),translate);
                String text=data==null?"":new String(data,"UTF-8").trim();
                if(text.isEmpty())send(id,"error","No clear speech. Move closer and tap the mic.");
                else send(id,"text",text);
            }catch(Exception|LinkageError e){
                if(session==id)recording=false;
                send(id,"error","Microphone or speech engine unavailable. Type your question.");
            }
        });
    }
    @JavascriptInterface public void speak(String raw,boolean female){
        if(!foreground||recording||raw==null||output.isShutdown())return;
        final String text=raw.substring(0,Math.min(raw.length(),850)).replaceAll("[^A-Za-z0-9 ,.'!?%-]"," ").trim();
        if(text.isEmpty())return;
        stopDevice();
        final int ticket=generation.incrementAndGet();
        output.execute(()->{
            if(ticket!=generation.get())return;
            AudioTrack player=null;
            try{
                System.loadLibrary("voice");
                short[] samples=synthesize(text,female);
                if(samples==null||samples.length==0||ticket!=generation.get())return;
                int min=AudioTrack.getMinBufferSize(RATE,AudioFormat.CHANNEL_OUT_MONO,AudioFormat.ENCODING_PCM_16BIT);
                player=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .setAudioFormat(new AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()).setBufferSizeInBytes(Math.max(8192,min)).build();
                player.play();
                int n=0;
                while(n<samples.length&&ticket==generation.get()){
                    int count=player.write(samples,n,Math.min(800,samples.length-n));
                    if(count<=0)break;
                    n+=count;
                }
                long end=android.os.SystemClock.elapsedRealtime()+1500;
                while(ticket==generation.get()&&player.getPlaybackHeadPosition()<n&&android.os.SystemClock.elapsedRealtime()<end)Thread.sleep(15);
            }catch(Exception|LinkageError e){
                send(session,"audioError","Unable to play speech. Check media output.");
            }finally{if(player!=null)player.release();}
        });
    }
}
