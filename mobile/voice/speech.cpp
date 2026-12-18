#include "whisper.h"
#include <vector>
#include <cmath>
#include <string>
#include <memory>

static std::string recognize(void *data, size_t bytes, const short *pcm, int n, bool urdu) {
    if (!data || n<4800 || n>240000) return "";
    std::vector<float> samples(n);
    double energy=0;
    for (int i=0;i<n;i++) {
        samples[i]=pcm[i]/32768.f;
        energy+=samples[i]*samples[i];
    }
    if (energy/n<0.000003) return "";
    auto cfg=whisper_context_default_params();
    cfg.use_gpu=false;
    std::unique_ptr<whisper_context,decltype(&whisper_free)> ctx(
        whisper_init_from_buffer_with_params(data,bytes,cfg), whisper_free);
    if (!ctx) return "";
    auto p=whisper_full_default_params(WHISPER_SAMPLING_GREEDY);
    p.n_threads=3;
    p.print_progress=p.print_realtime=p.print_timestamps=p.print_special=false;
    p.no_context=p.no_timestamps=p.suppress_blank=p.suppress_nst=true;
    p.language=urdu?"ur":"en";
    p.translate=urdu;
    p.temperature_inc=0;
    p.greedy.best_of=1;
    if(whisper_full(ctx.get(),p,samples.data(),n)!=0)return "";
    std::string result;
    for(int i=0;i<whisper_full_n_segments(ctx.get());i++)
        result+=whisper_full_get_segment_text(ctx.get(),i);
    return result;
}
#ifdef __ANDROID__
#include <jni.h>
#include <android/asset_manager_jni.h>
#include "flite.h"
extern "C" cst_voice *register_cmu_us_slt(const char *);
extern "C" cst_voice *register_cmu_us_rms(const char *);
extern "C" JNIEXPORT jbyteArray JNICALL
Java_app_tempo_coach_Speech_decode(JNIEnv *env,jclass,jobject assets,jshortArray audio,jboolean urdu){
    try {
        std::unique_ptr<AAsset,decltype(&AAsset_close)> model(
          AAssetManager_open(AAssetManager_fromJava(env,assets),"tiny.bin",AASSET_MODE_BUFFER),AAsset_close);
        if(!model)return nullptr;
        int n=env->GetArrayLength(audio);
        std::vector<short> pcm(n);
        env->GetShortArrayRegion(audio,0,n,pcm.data());
        auto text=recognize(const_cast<void*>(AAsset_getBuffer(model.get())),AAsset_getLength(model.get()),pcm.data(),n,urdu);
        auto out=env->NewByteArray(text.size());
        if(out)env->SetByteArrayRegion(out,0,text.size(),reinterpret_cast<const jbyte*>(text.data()));
        return out;
    }catch(...){return nullptr;}
}
extern "C" JNIEXPORT jshortArray JNICALL
Java_app_tempo_coach_Speech_synthesize(JNIEnv *env,jclass,jstring text,jboolean female){
    static int initialized=flite_init();
    static auto slt=register_cmu_us_slt(nullptr);
    static auto rms=register_cmu_us_rms(nullptr);
    auto input=env->GetStringUTFChars(text,nullptr);
    if (!input)return nullptr;
    auto wave=flite_text_to_wave(input,female?slt:rms);
    env->ReleaseStringUTFChars(text,input);
    if(!wave)return nullptr;
    auto out=env->NewShortArray(wave->num_samples);
    if(out)env->SetShortArrayRegion(out,0,wave->num_samples,wave->samples);
    delete_wave(wave);
    return out;
}
#else
#include <iostream>
#include <fstream>
int main(int argc,char **argv){
    if(argc!=3)return 2;
    std::ifstream model(argv[1],std::ios::binary),audio(argv[2],std::ios::binary);
    std::vector<char> weights((std::istreambuf_iterator<char>(model)),{});
    std::vector<short> raw(240000);
    audio.read((char*)raw.data(),raw.size()*2);
    auto result=recognize(weights.data(),weights.size(),raw.data(),audio.gcount()/2,false);
    std::cout<<result;
    return result.empty();
}
#endif
