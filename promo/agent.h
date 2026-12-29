#pragma once
#include "pages.h"

// Twisting sheets of blue light. Each vertical cross-section has a grazing
// reflection, a broad pool of scattered light and a fine refracted edge.
struct Ribbon {
    float y,span,amp,twist,phase;
    V shade(float yy)const{
        float v=(yy-y)/span;
        if(fabsf(v)>4.f)return black;
        float sharp=2.7f+9.f*fabsf(twist);
        float band=bell(v*1.53f),a=(v-.51f*twist);
        float strip=glow((v+.75f)*sharp*2.1f)*.58f+glow((a-.2f)*sharp);
        float l=bell((v+.4f)*3.7f);
        float iridescence=bell((v-.41f)*2.3f);
        float side=glow((v-.87f)*7.f);
        float core=glow((a-.2f)*sharp*7.f);
        V result=V{.016,.11,.48}*band+V{.06,.42,.85}*l*.83f;
        result+=V{.16,.108,.42}*iridescence;
        result+=V{.2,.43,.93}*strip+V{.41,.76,.99}*core;
        result+=V{.18,.29,.86}*(.15f*side+.19f*glow((v+.32f)*33));
        result*=.81f+.19f*phase;
        return result*amp;
    }
};
void aurora(Frame& f,float t,float opacity){
    f.flush();
    float send=glide(23.27f,24.06f,t),open=out(19.49f,20.91f,t);
    float apex=bell((t-19.98f)*7)+bell((t-23.86f)*8);
    float phase=t-19.1f;
    float centerY=540+93*open*(1-send);
    vector<array<Ribbon,3>> sheets(f.W);
    vector<float> rim(f.W);
    for(int i=0;i<f.W;i++){
        float u=(i+.5f)*2/f.W-1,au=fabsf(u);
        float ed=au*au,reach=(.85f*ed+.15f)*(.05f+open*.95f)*(1-send);
        float shift=1.39f*phase;
        float top=centerY+(350*sinf(3.9f*u-shift*.65f)+148*sinf(7.7f*u+shift*.59f))*reach;
        float thick=7+reach*(98+132*fabsf(sinf(u*3+shift*.59f)));
        float weight=.22f+.68f*ed;
        float mid=centerY+reach*294*cosf(5.35f*u+.53f*shift);
        float bottom=centerY+reach*(354*cosf(4.2f*u-shift*.44f)+67*sinf(10.6f*u-shift));
        float amp=weight*(.84f+apex*.48f);
        sheets[i]={Ribbon{top,thick,amp,cosf(3.14f*u+shift*.52f),sinf(u*12-shift)},
                   Ribbon{mid,9+reach*104,.57f*amp,cosf(2.9f*u-shift*.56f),sinf(u*8+shift)},
                   Ribbon{bottom,8+reach*(175+90*cosf(u*7+shift)),.58f*amp,sinf(2*u+shift*.6f),cosf(u*8-shift)}};
        rim[i]=.18f+.82f*ed;
    }
    for(int j=0;j<f.H;j++){
        float y=(j+.5f)/f.d;
        float g=bell((y-centerY)/240.f);
        float gleam=apex*(.43f*bell((y-centerY)/25)+.68f*glow((y-centerY)/3.f));
        for(int i=0;i<f.W;i++){
            V base=V{.008,.017,.044}+V{.021,.081,.19}*(g*(.54f+rim[i]));
            auto &a=sheets[i];V c=a[0].shade(y)+a[1].shade(y)+a[2].shade(y);
            float n=(grain(i,j)-.5f)*.0095f;
            V outc=base+c+V{.65f,.84f,1.12f}*gleam+n;
            auto &p=f.pixels[j*f.W+i];
            p=pixel(opacity<1?mix(col(p),outc,opacity):outc);
        }
    }
}
void inputShot(Frame& f,float t){
    float opacity=glide(19.33f,20,t);
    if(!opacity)return;
    aurora(f,t,opacity);
    float title=out(19.92f,20.85f,t),close=s(23.28f,23.77f,t);
    float open=out(19.84f,20.61f,t);
    float compress=glide(23.50f,24.025f,t);
    if(open<=0)return;
    f.save();f.alpha(title*(1-close));
    f.origin(960,340+64*(1-title)-39*close);
    f.scale(.955f+.045f*title);
    // Keep the bilingual title on one baseline, with the comma supplying
    // the gap before Agent and a quarter-em before the Chinese resumes.
    constexpr float em=99;
    Line word("Agent",112,610,-4.f);
    float x=-(em*(5+.25f+3.4f)+word.w)*.5f;
    x+=f.text("你说一句，",x,34,em,white,610,0,1,0,false,false);
    x+=f.text("Agent",x,34,112,rgb(0x80c4ff),610,0,1,-4.f,false,false);
    f.text("写一页。",x+.25f*em,34,em,white,610,0,1,0,false,false);
    f.restore();
    if(compress>=1)return;
    float click=bell((t-23.38f)*17.f);
    float w=(1505.f*open+24*(1-open))*(1-compress);
    float h=(174.f*open+8)*(1-compress);
    Box b=box(960,636+38*(1-open)-92*compress,w,h);
    float strength=open*(1-compress);
    if(h<3 || w<4 || strength<.002f)return;
    // A continuous distance-based penumbra follows the pill. No tiled bitmap
    // shadow on the previous frame's ribbon at fractional pixel boundaries.
    f.flush();
    float r=h*.5f;
    for(int j=max(0,int((b.y-90)*f.d));j<min(f.H,int((b.y+h+128)*f.d));j++){
        float y=(j+.5f)/f.d-b.cy()-14;
        for(int i=max(0,int((b.x-100)*f.d));i<min(f.W,int((b.x+w+100)*f.d));i++){
            float x=max(fabsf((i+.5f)/f.d-b.cx())-w*.5f+r,0.f);
            float dist=max(0.f,sqrtf(x*x+y*y)-r);
            auto &p=f.pixels[j*f.W+i];
            p=pixel(col(p)*(1-.48f*strength*bell((dist+8)/45)));
        }
    }
    f.save();f.alpha(strength);
    f.rect(b,h*.5f,rgb(0x0f192b),.93f);
    f.save();f.clip(b,h*.5f);
    f.grad(0,b.y,0,b.y+b.h,white,rgb(0x538bff),.09,.018);
    f.radial(870+cosf(t*2)*650,b.y,560,114,rgb(0x498aff),.28f);
    f.restore();
    f.border(b,h*.5f,rgb(0x9fc6fc),2.25f,.54f);
    f.border(b.expand(-2),h*.5f,white,.85f,.22f);
    f.restore();
    float show=s(20.44f,20.69f,t)*(1-s(23.36f,23.52f,t));
    if(show<=0)return;
    f.save();f.alpha(show);
    float left=b.x+75,base=b.cy();
    float z=f.text("$zoxui",left,base,55,rgb(0x8bcaff),550,0,1,-1.6f,true);
    // Leave a short pause at the comma. Resume with the specific question
    // that the dining filter answers in the following shot.
    auto typed=[](const S& clause,float progress){
        size_t count=clause.size()/3; // Chinese characters and full-width punctuation
        size_t visible=min(count,size_t(progress*(count+.93f)));
        return clause.substr(0,3*visible);
    };
    float progress=ramp(21.28f,22.47f,t);
    S shown=typed("做个账本，",ramp(20.71f,21.18f,t))+
            typed("看看这个月吃饭花了多少。",progress);
    float cursor=left+z+28;
    if(shown.size())cursor+=f.text(shown,cursor,base+18,55,white,450,0,1,0,false,false);
    if(t<23.24f)f.rect({cursor+8,base-30,4,60},2,sky,progress>=1?s(.04f,.4f,.55f+.5f*sinf(t*12)):1);
    float active=s(20.66f,21.11f,t);
    f.disc(b.x+w-113,base,58*(1-.15f*click),mix(rgb(0x667283),white,active));
    drawIcon(f,Arrow,b.x+w-113,base,70*(1-.15f*click),ink);
    f.restore();
}
