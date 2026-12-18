#include "llama.h"
#include <algorithm>
#include <memory>
#include <string>
#include <vector>
#include <mutex>

// Map read-only weights while answering. Free the context and mapping before
// the camera needs memory again. The Java bridge serializes inference.
static std::string answer(const char *path, const std::string &prompt) {
    static std::once_flag init;
    std::call_once(init, []{ llama_backend_init(); });
    auto mp = llama_model_default_params();
    mp.n_gpu_layers = 0;
    mp.use_mmap = true;
    std::unique_ptr<llama_model, decltype(&llama_model_free)> model(
        llama_model_load_from_file(path, mp), llama_model_free);
    if (!model) return "";
    auto vocab = llama_model_get_vocab(model.get());
    std::vector<llama_token> tokens(1856);
    int n = llama_tokenize(vocab, prompt.data(), (int)prompt.size(),
                           tokens.data(), (int)tokens.size(), false, true);
    if (n <= 0) return "This conversation is too long. Clear the chat or shorten your question.";
    auto cp = llama_context_default_params();
    cp.n_ctx = 2048;
    cp.n_batch = cp.n_ubatch = 128;
    cp.n_threads = cp.n_threads_batch = 3;
    std::unique_ptr<llama_context, decltype(&llama_free)> ctx(
        llama_init_from_model(model.get(), cp), llama_free);
    if (!ctx) return "";
    for (int i=0; i<n; i+=128) {
        auto batch = llama_batch_get_one(tokens.data()+i, std::min(n-i,128));
        if (llama_decode(ctx.get(),batch)) return "";
    }
    std::unique_ptr<llama_sampler, decltype(&llama_sampler_free)> sampler(
        llama_sampler_init_greedy(), llama_sampler_free);
    std::string result;
    for (int i=0;i<160;++i) {
        auto token = llama_sampler_sample(sampler.get(),ctx.get(),-1);
        if (llama_vocab_is_eog(vocab,token)) break;
        char piece[1024];
        int size = llama_token_to_piece(vocab,token,piece,sizeof(piece),0,false);
        if (size < 0) return "";
        result.append(piece,size);
        if (llama_decode(ctx.get(),llama_batch_get_one(&token,1))) return "";
    }
    return result;
}
#ifdef __ANDROID__
#include <jni.h>
extern "C" JNIEXPORT jbyteArray JNICALL
Java_app_tempo_coach_MainActivity_infer(JNIEnv *env,jclass,jstring path,jbyteArray prompt) {
    try {
        std::string input(env->GetArrayLength(prompt),'\0');
        env->GetByteArrayRegion(prompt,0,input.size(),reinterpret_cast<jbyte*>(input.data()));
        auto p=env->GetStringUTFChars(path,nullptr);
        if (!p) return nullptr;
        std::string file(p);
        env->ReleaseStringUTFChars(path,p);
        auto text=answer(file.c_str(),input);
        auto output=env->NewByteArray(text.size());
        if(output)env->SetByteArrayRegion(output,0,text.size(),reinterpret_cast<const jbyte*>(text.data()));
        return output;
    } catch (...) { return nullptr; }
}
#else
#include <iostream>
#include <iterator>
int main(int argc,char **argv) {
    if(argc!=2)return 2;
    std::string prompt(std::istreambuf_iterator<char>(std::cin),{});
    auto response=answer(argv[1],prompt);
    std::cout<<response;
    return response.empty();
}
#endif
