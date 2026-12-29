#include "glass.h"
#include "ledger.h"

void resolveLogo(Frame &f,float t){
    float k=s(31.05f,31.90f,t);
    if(k==1){finish(f,t);return;}
    resultShot(f,t);
    if(k==0)return;
    Frame light(f.W,f.H);
    finish(light,t);
    f.flush();light.flush();
    float sweep=1.38f*glide(31.05f,31.90f,t,.32f,.32f)-.18f;
    for(int j=0;j<f.H;j++)for(int i=0;i<f.W;i++){
        float u=(i+.5f)/f.W-.5f,v=(j+.5f)/f.H-.5f;
        float dist=sqrtf(sq(u*1.63f)+sq(v*.925f-u*.36f));
        float z=sweep-dist;
        float a=s(-.12f,.17f,z);
        auto &p=f.pixels[j*f.W+i];V c=mix(col(p),col(light.pixels[j*f.W+i]),a);
        c+=V{.45,.64,.81}*(bell(z*11)*.30f+glow(z*30)*.13f)*s(31.1f,31.4f,t);
        p=pixel(c);
    }
}
void paint(Frame& f,float t){
    if(t<5.55f)opener(f,t);
    else if(t<15.52f)drawEditor(f,t);
    else if(t<19.16f)gallery(f,t);
    else {
        if(t<24)information(f,t);
        // The Agent sequence has its own clock. Its first transition
        // is drawn over the departing page until it fills the frame.
        t-=4.f;
        if(t<19.33f)return;
        if(t<24)inputShot(f,t);
        else if(t<31.05f)resultShot(f,t);
        else resolveLogo(f,t);
    }
}
#include "output.h"
