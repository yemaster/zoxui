#pragma once
#include "controls.h"
constexpr Box canvas{0,0,1920,1080};
constexpr float ratio=956.f/444.6484f;
constexpr float homeZoom=1.34f;
const Box album=box(960,633,956*homeZoom,444.6484f*homeZoom);
const Box warmFrame=box(960,633+(520-596.84f)*homeZoom,1400*homeZoom,1040*homeZoom);

void plateShadow(Frame &f,Box b,float r,float k=1.f,float a=1.f){
    f.save();f.shadow(0,23*k,58*k,rgb(0x0c1a38),.18f*a);f.rect(b,r,white);f.restore();
    f.save();f.shadow(0,3*k,12*k,ink,.09f*a);f.rect(b,r,white);f.restore();
}

void landscape(Frame& f,Box b,float r,float t,float warm,float zoom,float show=1){
    f.save();f.alpha(show);f.image(asset("sail"),b,r,zoom);f.restore();
    f.flush();
    float enhance=.12f*s(10,10.29f,t)+.12f*warm;
    for(int j=max(0,int(b.y*f.d));j<min(f.H,int((b.y+b.h)*f.d));j++){
        float y=(j+.5f)/f.d;
        float dy=max(fabsf(y-b.cy())-(b.h*.5f-r),0.f);
        float margin=r-sqrtf(max(0.f,r*r-dy*dy));
        int x0=max(0,int((b.x+margin)*f.d+.5f)),x1=min(f.W,int((b.x+b.w-margin)*f.d));
        float low=s(.18f,.92f,y/1080);
        // The editor's natural and warm presets. The full-bleed shot has a little
        // extra contrast which rolls away as it settles into the actual page.
        float grade=s(10,10.29f,t)*(1-s(13.78f,14.5f,t))*show;
        for(int i=x0;i<x1;i++){
            auto &p=f.pixels[j*f.W+i];V c=col(p);
            float l=simd_dot(c,V{.213,.715,.072});
            V u=c+(c-l)*enhance;
            V amber=V{l*1.35f,l*1.11f,l*.82f};
            V g=mix(u,amber,.32f*warm);
            g+=V{.05f,.002f,-.02f}*l*warm;
            g=g*(1+.058f*grade)-V{.042,.025,.006}*grade;
            g+=V{-.04f,.005f,.03f}*(low*grade);
            p=pixel(mix(c,g,show));
        }
    }
}

struct Snap {
    int x0,y0,w,h;
    float d;
    vector<Pixel> buf;
    Snap(Frame &f,Box b){
        f.flush();d=f.d;
        x0=clamp(int(b.x*d),0,f.W-2);y0=clamp(int(b.y*d),0,f.H-2);
        w=clamp(int((b.x+b.w)*d)+2,x0+2,f.W)-x0;h=clamp(int((b.y+b.h)*d)+2,y0+2,f.H)-y0;
        buf.resize(w*h);
        for(int k=0;k<h;k++)memcpy(buf.data()+k*w,f.pixels.data()+(k+y0)*f.W+x0,w*4);
    }
    V get(float x,float y)const{
        float a=clamp(x*d-.5f-x0,0.f,float(w-2)), b=clamp(y*d-.5f-y0,0.f,float(h-2));
        int i=int(a),j=int(b);a-=i;b-=j;
        auto p=&buf[j*w+i];
        return mix(mix(col(*p),col(p[1]),a),mix(col(p[w]),col(p[w+1]),a),b);
    }
};

// Refract the actual photograph through the curved edge of the control.
// A moving strip light reflects on the rim and a second reflection falls inside.
void lens(Frame& f,Box b,float radius,float t,float amount,V tint,float opacity,float refract=1.f){
    if(amount<.002f||b.w<1||b.h<1)return;
    float r=min({radius,b.h*.5f,b.w*.5f}),bevel=r*.37f;
    Snap source(f,b.expand(6));
    float q=b.h/210;
    f.save();f.shadow(0,9*q,23*q,black,.37f*amount);f.rect(b,r,tint,amount);f.restore();
    f.flush();
    float scan=.94f*sinf(t*1.5f+.5f);
    for(int j=max(0,int(b.y*f.d));j<min(f.H,int((b.y+b.h)*f.d+1));j++){
        float y=(j+.5f)/f.d;
        for(int i=max(0,int(b.x*f.d));i<min(f.W,int((b.x+b.w)*f.d+1));i++){
            float x=(i+.5f)/f.d;
            float ax=x-b.cx(),ay=y-b.cy();
            float dx=fabsf(ax)-b.w*.5f+r,dy=fabsf(ay)-b.h*.5f+r;
            float ox=max(0.f,dx),oy=max(0.f,dy);
            float len=sqrtf(ox*ox+oy*oy);
            float z=r-len-min(0.f,max(dx,dy));
            if(z<0)continue;
            float nx=copysignf(ox/max(.001f,len),ax),ny=copysignf(oy/max(.001f,len),ay);
            float edge=s(1,0,z/bevel);
            float bend=r*refract*(.52f*edge+.31f*bell((z/bevel-.23f)*6.f));
            float a=x-ax*.042f*refract-nx*bend,c=y-ay*.042f*refract-ny*bend;
            V g=source.get(a,c);
            if(edge>.02f){
                g.r=source.get(a-nx*edge*q*2.4f,c-ny*edge*q*2.4f).r;
                g.b=source.get(a+nx*edge*q*2.4f,c+ny*edge*q*2.4f).b;
            }
            g=mix(g,tint,opacity);
            float glint=bell((ax/b.w*2.f-scan+ay/r*.36f)*4.3f);
            float light=sat(.64f-.33f*nx-.43f*ny+.48f*glint);
            g*=1-.14f*edge;
            g+=V{.77,.88,1.03}*(.12f*edge*light+.06f*glint);
            float edgeLine=glow((z-q*1.55f)/(q*1.68f+.235f));
            float inner=bell((z/bevel-.61f)*7.4f);
            g=mix(g,white,min(.98f,(edgeLine*(.35f+light*.56f)+inner*(.12f+glint*.32f))));
            auto &dst=f.pixels[j*f.W+i];
            dst=pixel(mix(source.get(x,y),g,amount));
        }
    }
    f.border(b.expand(-.54f*q),r,white,1.15f*q,amount*.68f);
}

void toolbar(Frame& f,float t,float reveal){
    float in=glide(9.91f,10.86f,t,.28f,.68f),up=glide(11.69f,12.64f,t,.35f,.54f);
    float zoom=mix(1.14f,1.f,in);
    float z=mix(7.35f*zoom,2.44f,up);
    z=mix(z,homeZoom,reveal);
    float x=mix(960.f,1530.f,up);
    x=mix(x,960+482*homeZoom,reveal);
    float y=mix(465+106*(1-in),184.f,up);
    y=mix(y,633-118.29f*homeZoom,reveal);
    float appear=glide(10.f,10.48f,t),press=bell((t-11.38f)*11),fav=s(11.39f,11.52f,t);
    if(appear<.001)return;
    float beat=1.f-.20f*press+.18f*bell((t-11.57f)*10);
    float dim=up*.65f+.35f*reveal;
    Box b=box(x,y,z*132,z*48);
    lens(f,b,z*22,t,appear,mix(rgb(0x00264c),white,dim),.105f+.27f*dim);
    V color=mix(white,ink,s(.09f,.75f,dim));
    if(press>.005)f.disc(x-42*z,y,z*17.f,white,press*.22f);
    if(t>11.4f&&t<11.85f){
        float a=ramp(11.4f,11.82f,t);
        f.border(box(x-z*42,y,z*(19+20*a),z*(19+20*a)),44*z,white,z*.42f,(1-a)*.55f);
    }
    f.save();f.alpha(appear);f.shadow(0,z*.71f,z*1.5f,black,.25f*(1-dim));
    drawIcon(f,Heart,x-z*42,y,18*z*beat,mix(color,mix(rgb(0xff4662),rgb(0xc52e3d),dim),fav),fav);
    drawIcon(f,Undo,x,y,18*z,color);
    drawIcon(f,Maximize,x+z*42,y,18*z,color);f.restore();
}
void tonePicker(Frame &f,float t,float reveal){
    float slide=out(11.83f,12.69f,t);
    if(slide<=0)return;
    float z=mix(4.88f+.52f*(1-slide),homeZoom,reveal);
    float y=mix(876.f+440*(1-slide),633+(222.324f-40)*homeZoom,reveal);
    float x=960.f;
    if(y>1080+z*22)return;
    float held=s(12.55f,12.8f,t)*(1-s(13.43f,13.65f,t));
    float drag=glide(12.72f,13.48f,t,.41f,.53f);
    float pick=-90+60*drag;
    float alpha=s(11.92f,12.25f,t);
    lens(f,box(x,y,248*z,40*z),20*z,t,alpha,white,.6f+.13f*reveal,.84f);
    Box glass=box(x+pick*z,y,(60+12*held)*z,(32+12*held)*z);
    lens(f,glass,24*z,t+.6f,alpha,white,.95f-.61f*held,1);
    const char *labels[]={"自然","暖调","冷调","黑白"};
    for(int i=0;i<4;i++){
        float active=sat(1-fabsf(i-drag));
        f.text(labels[i],x+(-90+i*60)*z,y,14*z,mix(ink,blue,held*active),550,.5,alpha);
    }
}
void adjustments(Frame& f,float reveal){
    if(reveal<.04f)return;
    float z=homeZoom*(.78f+.22f*reveal);
    float x=960-490*homeZoom-350*(1-reveal),y=633-19.15f*homeZoom;
    float a=s(.05f,.61f,reveal);
    Box b=box(x,y,232*z,104*z);
    f.save();f.alpha(a);
    f.shadow(0,9,29,ink,.18f);f.rect(b,23*z,white,.88f);f.restore();
    f.save();f.alpha(a);
    drawIcon(f,Sun,x-87*z,y-18*z,18*z,ink);
    f.rect({x-66*z,y-21*z,162*z,6*z},4*z,rgb(0xe2e6ec));
    f.rect({x-66*z,y-21*z,96*z,6*z},4*z,blue);
    f.save();f.shadow(0,2,6,ink,.16f);f.disc(x+30*z,y-18*z,10*z,white);f.restore();
    f.text("增强色彩",x-96*z,y+20*z,14*z,ink,550,0);
    control(f,x+76*z,y+20*z,40*z,1,0,blue,0,0);f.restore();
}
void glassTitle(Frame& f,float t){
    featureTitle(f,"液态玻璃","按钮里，也有风景。",192,95,t,14.26f,1-glide(15.38f,15.85f,t));
}

void drawEditor(Frame &f,float t){
    float reveal=glide(13.62f,14.76f,t,.40f,.55f);
    float real=glide(14.71f,15.05f,t);
    if(t<10){
        switches(f,t);
        if(t<9.26f)return;
        Box crop=ThemeLayout(t).focus();
        f.save();f.clip(crop,crop.h*.5f);
        f.alpha(glide(9.26f,9.74f,t));f.image(asset("sail"),canvas,0,1.19f);
        f.fill(blue,(1-glide(9.28f,9.97f,t))*.69f);
        f.restore();
        return;
    }
    f.fill(white);
    if(real<1){
        Box photo=mixBox(canvas,album,reveal);
        float r=22*homeZoom*reveal;
        if(reveal>0)plateShadow(f,photo,r,1,reveal);
        float warm=s(13.43f,13.99f,t);
        landscape(f,photo,r,t,warm,1+.19f*(1-glide(10.f,13.65f,t)));
        toolbar(f,t,reveal);
        tonePicker(f,t,reveal);
        adjustments(f,reveal);
    }
    if(real>0){
        f.save();f.clip({0,270,1920,760});f.alpha(real);
        f.image(asset("warm"),warmFrame);f.restore();
    }
    glassTitle(f,t);
}
