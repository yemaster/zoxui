#pragma once
#include "optics.h"

// Each screen is a thin, independently lit plane. Pre-filter the browser captures
// once at several scales so the small glyphs don't shimmer during the pullback.
struct Texture {
    vector<unique_ptr<Frame>> levels;
    explicit Texture(const Image &img){
        int w=img.w,h=img.h;
        while(w>210){
            auto m=make_unique<Frame>(w,h,1);
            m->image(img,{0,0,float(w),float(h)});m->flush();
            levels.push_back(std::move(m));w/=2;h/=2;
        }
    }
    struct Pair{
        const Frame *first,*second;
        float factor;
        V sample(float u,float v)const{
            auto c=first->sample(u*first->W,v*first->H);
            if(factor<=0)return c;
            return mix(c,second->sample(u*second->W,v*second->H),factor);
        }
    };
    Pair level(float width)const{
        for(size_t i=0;i+1<levels.size();i++){
            float rate=width/levels[i]->W;
            if(rate>=.50f)return {levels[i].get(),levels[i+1].get(),s(.78f,.50f,rate)};
        }
        return {levels.back().get(),nullptr,0};
    }
};
map<S,unique_ptr<Texture>> pageTextures;
const S templates[]={"landing-day","top-nav-day","auth-day","admin-day","drawer-day","docs-day"};
void precompute(){
    for(auto &name:templates)pageTextures[name]=make_unique<Texture>(asset(name));
    pageTextures["meeting"]=make_unique<Texture>(asset("meeting"));
}
void screen(Frame &f,const S &key,float x,float y,float width,float yaw,float tilt,float roll,float alpha=1){
    if(alpha<.004f||width<2)return;
    const Image &image=asset(key);
    float hw=width*.5f,artHeight=width*image.h/image.w;
    // Extend the blank top and bottom margins on the information page
    // without rescaling or stretching its typography.
    float hh=artHeight*.5f+(key=="meeting" ? width*.03125f : 0);
    float r=width*.024f,fl=2350;
    float cr=cosf(roll),sr=sinf(roll),ca=cosf(yaw),sa=sinf(yaw),ct=cosf(tilt),st=sinf(tilt);
    V u={cr*ca,sr*ca,-sa},v={cr*sa*st-sr*ct,sr*sa*st+cr*ct,st};
    V n=simd_cross(u,v);
    float x0=1.e6,y0=x0,x1=-x0,y1=-x0;
    auto tex=pageTextures.at(key)->level(width*f.d);
    for(int i=0;i<4;i++){
        V p=u*((i==0||i==3)?-hw:hw)+v*(i<2?-hh:hh);
        float z=fl/(fl-p.z),a=x+p.x*z,b=y+p.y*z;
        x0=min(x0,a);x1=max(x1,a);y0=min(y0,b);y1=max(y1,b);
    }
    float shadowStrength=key=="meeting" ? .52f : 1.f;
    float bleed=width*.112f;
    x0-=bleed;x1+=bleed;y0-=bleed;y1+=bleed;
    f.flush();
    float C=n.z*fl;
    for(int j=max(0,int(y0*f.d-3));j<min(f.H,int(y1*f.d+3));j++){
        float a=(j+.5f)/f.d-y;
        for(int i=max(0,int(x0*f.d-3));i<min(f.W,int(x1*f.d+3));i++){
            float b=(i+.5f)/f.d-x;
            V ray={b,a,-fl};
            float t=-C/simd_dot(n,ray);
            V pos=V{0,0,fl}+t*ray;
            float uu=simd_dot(u,pos),vv=simd_dot(v,pos);
            float dx=fabsf(uu)-hw+r,dy=fabsf(vv)-hh+r;
            float edge=r-(sqrtf(sq(max(0.f,dx))+sq(max(0.f,dy)))+min(0.f,max(dx,dy)));
            auto &outp=f.pixels[j*f.W+i];
            if(edge<1.1f/f.d){
                float dy=fabsf(vv-width*.014f)-hh+r;
                float sd=max(0.f,sqrtf(sq(max(0.f,dx))+sq(max(0.f,dy)))-r);
                float sh=.133f*bell(sd/(width*.053f))+.062f*bell(sd/(width*.019f));
                outp=pixel(mix(col(outp),rgb(0x0b2247),alpha*sh*shadowStrength));
                if(edge<-.52f/f.d)continue;
            }
            float fx=uu/width+.5f,fy=.5f+vv/artHeight;
            V color=tex.sample(fx,fy);
            float reflection=bell((.82f*fx-.52f*fy+yaw*1.54f)*3.f);
            color=mix(color,white,.125f*abs(yaw)*reflection);
            color=mix(color,rgb(0xbec9db),.24f*sat(1.55f-edge*f.d));
            outp=pixel(mix(col(outp),color,alpha*sat(.52f+f.d*edge)));
        }
    }
}

Box localRect(Box scene,float x,float y,float w,float h){
    float z=scene.w/1280.f;
    return {scene.x+z*x,scene.y+z*y,w*z,h*z};
}
void gallery(Frame &f,float t){
    float intro=glide(15.68f,16.74f,t,.34f,.53f);
    float z=1.126f;
    Box g=box(960,540,1280*z,808*z);
    float bg=glide(15.65f,16.65f,t);
    f.grad(660,100,1200,1060,mix(white,rgb(0xf3f6fa),bg),mix(white,rgb(0xd5e2f3),bg));
    f.radial(1040,360,1050,860,white,.83f*bg);
    if(t<17.02f){
        if(t<15.86f){
            float warm=1-glide(15.52f,15.78f,t);
            f.save();f.alpha(warm);f.clip({0,270,1920,760});
            f.image(asset("warm"),warmFrame);f.restore();
            glassTitle(f,t);
        }
        float matches=glide(16.55f,16.99f,t);
        float stage=glide(15.76f,16.60f,t);
        if(stage>0){
            Box pane=mixBox(g.expand(95),g,intro);
            f.save();f.alpha(stage);
            plateShadow(f,pane,34,1.1f,stage*(1-matches));
            f.restore();
            f.save();f.clip(pane,34);
            // Opposite sides of the grid have identical travel and timing.
            auto part=[&](Box b,float dx,float dy){
                float a=glide(15.92f,16.74f,t,.27f,.61f);
                if(a<=.001)return;
                f.save();f.origin(dx*(1-a),dy*(1-a));f.alpha(a*stage);
                f.clip(b);f.image(asset("top-nav-day"),g);f.restore();
            };
            part(localRect(g,0,0,1280,165),0,-85);
            part(localRect(g,45,171,362,541),-248,0);
            part(localRect(g,874,171,362,541),248,0);
            part(localRect(g,420,447,441,265),0,165);
            f.restore();
        }
        Box target=localRect(g,422.7f,176,434.45f,256);
        Box b=mixBox(album,target,intro);
        float r=mix(22.f*homeZoom,16.f*z,intro);
        if(t>15.52f){
            f.save();f.clip(b,r);f.image(asset("sail"),b,r);
            if(t<15.78f){
                f.alpha(1-glide(15.52f,15.78f,t));
                f.origin(b.cx(),b.cy());f.scale(b.w/album.w,b.h/album.h);
                f.origin(-album.cx(),-album.cy());f.image(asset("warm"),warmFrame);
            }
            f.restore();
        }
        if(matches>0)screen(f,templates[1],960,540,g.w,0,0,0,matches);
        return;
    }
    // A single camera move for all six pages. At the hold, each is exactly
    // 540 units wide with 32-unit gutters, with no residual yaw or drift.
    float expansion=glide(17.02f,18.38f,t,.31f,.54f);
    float exit=glide(19.16f,19.97f,t,.47f,.38f);
    float lift=sq(sinf(PI*expansion));
    auto panel=[&](int k){
        int row=k/3,col=k%3-1;
        float a=k==1?1.f:glide(17.075f,17.73f,t);
        float width=mix(k==1?g.w:990.f,540.f,expansion);
        float tx=960+col*572;
        float ty=409+row*(540.f*808/1280+32);
        float x=mix(960.f,tx,expansion);
        float y=mix(540.f,ty,expansion);
        float yaw=-col*.32f*lift;
        screen(f,templates[k],mix(x,960.f,exit),mix(y,540.f,exit),width*(1-.68f*exit),
            yaw,.17f*lift+exit*1.39f,0,a*(1-exit));
    };
    for(int k:{3,5,4,0,2,1})panel(k);
    featureTitle(f,"六套整页模板","不用从空白页开始。",149,83,t,17.79f,1-glide(19.04f,19.54f,t));
}

// The grid folds towards its horizontal centerline. A single page opens
// from the same axis, levels completely and holds still for reading.
void information(Frame &f,float t){
    if(t<19.97f)gallery(f,t);
    else {
        f.grad(660,100,1200,1060,rgb(0xf3f6fa),rgb(0xd5e2f3));
        f.radial(1040,360,1050,860,white,.83f);
    }
    float enter=glide(19.67f,20.64f,t,.26f,.63f);
    float leave=glide(23.13f,23.98f,t,.50f,.34f);
    float pose=enter*(1-leave);
    float alpha=glide(19.68f,20.12f,t)*(1-leave);
    screen(f,"meeting",960,540+82*pose,824+520*pose,0,
           -1.32f*(1-enter)+1.31f*leave,0,alpha);
    // Hold the first sentence in the center for a beat. Both phrases use
    // one baseline, including the optical margin of the final full stop.
    float appear=glide(19.99f,20.54f,t,.25f,.59f);
    float fade=glide(23.04f,23.52f,t);
    if(appear<=0||fade>=1)return;
    constexpr float size=92;
    float extend=glide(20.77f,21.49f,t,.37f,.52f);
    float answer=glide(21.13f,21.59f,t,.29f,.49f);
    float left=960-size*(2.20f+3.5f*extend);
    float base=139+size*.345f+23*(1-appear)-17*fade;
    float opacity=appear*(1-fade);
    f.text("一眼就懂。",left,base,size,ink,610,0,opacity,0,false,false);
    f.text("还想多看一眼。",left+5*size,base+17*(1-answer),
           size,ink,610,0,opacity*answer,0,false,false);
}
