#pragma once
#include <atomic>
#include <chrono>
#include "graphics.h"

// Integrate a short, symmetric shutter during tracking shots. The shutter
// eases shut at both ends of each move, leaving resting text pixel sharp.
static float shutter(float t){
    constexpr float moves[][2]={
        {0,2.13f},{2.16f,3.08f},{3.85f,5.45f},{5.64f,6.15f},{revealStart,revealEnd},
        {9.18f,10.00f},{11.72f,12.62f},{12.72f,13.49f},{13.69f,14.66f},
        {15.69f,16.70f},{17.08f,18.32f},{19.14f,20.63f},{20.77f,21.59f},{23.12f,23.98f},
        {27.93f,28.74f},{29.53f,30.26f},{30.33f,30.88f},{31.56f,33.f},{35.08f,35.86f}
    };
    for(const auto &m:moves)if(t>=m[0]&&t<m[1])
        return .214f*glide(m[0],m[0]+.135f,t)*glide(-m[1],-m[1]+.135f,-t);
    return 0;
}
static void expose(Frame& f,float t,float fps){
    float dt=shutter(t)/fps;
    paint(f,t);f.flush();
    if(dt<.00008f)return;
    Frame a(f.W,f.H),b(f.W,f.H);
    paint(a,t-dt);a.flush();paint(b,t+dt);b.flush();
    auto wide=[](Pixel v){return __builtin_convertvector(v,simd_ushort4);};
    for(size_t i=0;i<f.pixels.size();i++){
        auto sum=wide(a.pixels[i])+wide(f.pixels[i])*2+wide(b.pixels[i]);
        f.pixels[i]=__builtin_convertvector((sum+2)>>2,Pixel);
    }
}

void sequence(int width,int fps,int first,int end,int workers){
    // Bound both memory and completed frames. BGRA/RGBA conversion and encoding
    // run in the ffmpeg reader while independent frames are composed here.
    int cap=workers*2;
    vector<unique_ptr<Frame>> slots(cap);
    vector<thread> pool;
    mutex guard;
    condition_variable gate;
    int next=first,read=first;
    auto start=chrono::steady_clock::now();
    for(int i=0;i<workers;i++)pool.emplace_back([&]{
        while(true){
            unique_lock<mutex> lock(guard);
            gate.wait(lock,[&]{return next-read<cap;});
            if(next>=end)break;
            int k=next++;lock.unlock();
            auto f=make_unique<Frame>(width,width*9/16);
            expose(*f,float(k)/fps,fps);
            lock.lock();slots[k%cap]=std::move(f);lock.unlock();gate.notify_all();
        }
    });
    while(read<end){
        unique_lock<mutex> lock(guard);
        gate.wait(lock,[&]{return bool(slots[read%cap]);});
        auto f=std::move(slots[read%cap]);
        read++;lock.unlock();gate.notify_all();
        if(fwrite(f->pixels.data(),4,f->pixels.size(),stdout)!=f->pixels.size())abort();
        if((read-first)%fps==0||read==end){
            double elapsed=chrono::duration<double>(chrono::steady_clock::now()-start).count();
            fprintf(stderr,"%.2fs / %.2fs  %.1f fps  %.1fs elapsed\n",double(read)/fps,double(end)/fps,double(read-first)/elapsed,elapsed);
        }
    }
    for(auto &w:pool)w.join();
}
int main(int argc,char **argv){
    if(argc==2&&S(argv[1])=="--mark"){brandAsset();return 0;}
    loadFonts();loadPlates();precompute();
    if(argc==2&&S(argv[1])=="--poster"){
        Frame cover(3840,2160);poster(cover);cover.png("promo/output/Zox-UI-Cover.png");return 0;
    }
    if(argc==7&&S(argv[1])=="--raw"){
        int width=atoi(argv[2]), fps=atoi(argv[3]), first=atoi(argv[4]), end=atoi(argv[5]), workers=atoi(argv[6]);
        if(width<=0||width%16||fps<=0||workers<1||first<0||end<=first)return 2;
        sequence(width,fps,first,end,workers);
        return 0;
    }
    int width=getenv("WIDTH")?atoi(getenv("WIDTH")):960;
    for(int i=1;i<argc;i++){
        Frame f(width,width*9/16);
        paint(f,atof(argv[i]));
        f.png("artifacts/film/"+S(argv[i])+".png");
    }
}
