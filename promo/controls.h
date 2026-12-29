#pragma once
#include "graphics.h"

constexpr V accents[]={rgb(0x23262b),rgb(0x087962),blue,rgb(0x6952ce),rgb(0xbf375e),rgb(0xb64e0b)};
const S names[]={"石墨","松绿","钴蓝","鸢尾","玫红","陶橙"};
map<S,unique_ptr<Image>> plates;
const Image &asset(S key){return *plates.at(key);}
void loadPlates(){
    for(S id:{"warm","ledger","filtered","choose","dark-food","night-food","phone-food",
              "meeting","admin-day","landing-day","docs-day","auth-day","drawer-day","top-nav-day"}){
        plates[id]=make_unique<Image>("promo/media/"+id+".png");
    }
    plates["sail"]=make_unique<Image>("public/daybreak.webp");
}

void studioPaper(Frame& f,float t){
    f.grad(350,0,1470,1080,rgb(0xe9eff7),rgb(0xf9fafb));
    f.radial(940+180*sinf(t),490,1490,1250,white,.95f);
    f.radial(1550,986,1060,800,rgb(0xcedef1),.32f);
}

// The 40 x 24 track, 18px thumb and 16px travel are the library's default Switch.
// At macro scale a narrow bevel, two contact shadows and a moving softbox bring
// out the brief stretch of the thumb on press.
void control(Frame& f,float x,float y,float w,float a,float press,V accent,float view,float time,float units=40,float studio=1){
    if(w<1)return;
    float q=w/units;
    // Core Graphics takes shadows in device units, even when the whole
    // switch grid is scaled. Include the parent scale at the camera cut.
    CGAffineTransform ctm=CGContextGetCTM(f.ctx);
    float scale=q*float(hypot(ctm.a,ctm.b))/f.d;
    f.save();f.origin(x,y);f.scale(q);
    Box track=box(0,0,units,24);
    V grey=rgb(0xcdd2db);
    V tint=mix(grey,accent,sat(a));
    f.save();f.shadow(.32f*scale,1.18f*scale,2.55f*scale,tint*.44f,.14f*studio);
    f.rect(track,12,tint);f.restore();
    f.save();f.clip(track,12);if(studio<1)f.alpha(studio);
    f.grad(0,-12,1,12,tint*.87f,mix(tint,white,.095f));
    f.radial(-13.f+5*sinf(time),-15,26,21,white,.22f);
    f.radial(4,10,21,15,white,.09f);
    f.border(track.expand(-.12f),12,ink,.27f,.082f);
    f.border(track.expand(-.44f),12,white,.13f,.28f);
    f.restore();
    float cx=(units-24)*(a-.5f),th=1.f+.184f*press;
    f.save();f.origin(cx,-.87f*view);f.scale(th,1);
    f.save();f.shadow(.25f*scale,.69f*scale,1.28f*scale,rgb(0x101e31),.25f*studio);
    f.disc(0,.21f*studio,9,rgb(0xd6dfed),studio);f.restore();
    f.save();f.shadow(.22f*scale,.24f*scale,.33f*scale,rgb(0x14203b),.17f*studio);
    f.disc(0,0,9,white);f.restore();
    f.save();f.clip(box(0,0,18,18),9);if(studio<1)f.alpha(studio);
    f.grad(-5,-8,6,8,rgb(0xe7ecf2),white);
    f.radial(-2,-4,15,13,white,.97f);
    f.border(box(0,.34f,17.95f,17.95f),9,white,.71f,.97f);
    f.border(box(0,-.24f,18,18),9,tint,.27f,.20f);
    f.restore();f.restore();f.restore();
}
// A short feature name leads the headline. Align the visible glyphs
// rather than the spare half-em at the end of the punctuation.
void featureTitle(Frame& f,const S& topic,const S& copy,float y,float size,
                  float t,float start,float opacity){
    if(t<=start||opacity<=0)return;
    float a=out(start,start+.49f,t);
    float b=out(start+.07f,start+.57f,t);
    float margin=size*(copy.ends_with("？")?.09f:.30f);
    f.text(topic,960,y-.93f*size+size*.13f*(1-a),size*.42f,
           rgb(0x565e6c),550,.5f,a*opacity);
    f.text(copy,960+margin,y+size*.21f*(1-b),
           size,ink,610,.5f,b*opacity);
}

constexpr float primaryWidth=1015;
constexpr float themeWidth=201,themePitch=266;
constexpr float revealStart=6.50f,revealEnd=8.30f;
struct ThemeLayout{
    float z,tx,ty,exit;
    ThemeLayout(float t){
        // The switch finishes its click on the strong beat. Hold that pose
        // until the next beat, then let the camera run on one quiet arc.
        float pull=glide(revealStart,revealEnd,t,.34f,.43f);
        float slide=glide(revealStart,8.03f,t,.45f,.43f);
        exit=glide(9.12f,10.08f,t,.46f,.36f);
        z=sq(mix(sqrtf(primaryWidth/themeWidth),1.f,pull));
        if(exit>0)z=sq(mix(1.f,3.59f,exit));
        float offset=slide-glide(9.17f,9.85f,t);
        tx=960-themePitch*.5f*offset;
        ty=540+30*offset;
    }
    float column(int col)const{
        if(col==0)return tx;
        if(exit>0)return tx+col*themePitch*z;
        return tx+col*themePitch+copysignf(.5f*themeWidth*(z-1),float(col));
    }
    Box focus()const{return box(tx,ty,z*themeWidth,z*themeWidth*.6f);}
};
void switches(Frame& f,float t){
    studioPaper(f,t);
    ThemeLayout m(t);
    float gone=glide(8.97f,9.48f,t);
    float when=5.73f;
    float push=glide(when-.19f,when,t)*(1-glide(when,when+.24f,t));
    float pos=glide(when,when+.40f,t,.31f,.62f);
    // Only the final six controls enter. Their nearest edges follow the
    // contracting rail with an even gutter instead of rushing past the lens.
    for(int j=0;j<6;j++){
        int col=j-2;
        if(col==0)continue;
        float at=6.85f+.24f*(abs(col)-1);
        float enter=glide(at,at+.81f,t,.35f,.50f);
        if(enter<=0||gone>=1)continue;
        float x=m.column(col);
        float width=themeWidth*(.68f+.32f*enter)*(1-gone)*(m.exit>0?m.z:1.f);
        float lift=glide(at,at+.60f,t);
        f.save();
        if(lift<1){
            f.clip(box(x,m.ty,width+96,width*.6f+108));
            f.alpha(lift);CGContextBeginTransparencyLayer(f.ctx,nullptr);
        }
        control(f,x,m.ty,width,.68f+.32f*enter,0,accents[j],0,t);
        if(lift<1)CGContextEndTransparencyLayer(f.ctx);
        f.restore();
    }
    control(f,m.tx,m.ty,themeWidth*m.z,pos,push,blue,0,t);
    float opacity=1-glide(8.94f,9.36f,t);
    featureTitle(f,"六种主题色","你会选哪一种？",340,103,t,7.46f,opacity);
    float labels=out(7.78f,8.28f,t);
    for(int j=0;j<6;j++){
        float x=t<revealEnd?m.column(j-2):295+themePitch*j;
        f.text(names[j],x,716+20*(1-labels),38,accents[j],550,.5,labels*opacity);
    }
}

enum Icon{Heart,Undo,Maximize,Sun,Arrow};
void drawIcon(Frame &f,Icon type,float x,float y,float size,V color,float fill=0,float opacity=1){
    f.save();f.origin(x,y);f.scale(size/24);f.origin(-12,-12);
    auto ctx=f.ctx;
    auto M=[&](float a,float b){CGContextMoveToPoint(ctx,a,b);};
    auto L=[&](float a,float b){CGContextAddLineToPoint(ctx,a,b);};
    auto C=[&](float a,float b,float c,float d,float e,float g){CGContextAddCurveToPoint(ctx,a,b,c,d,e,g);};
    f.stroke(color,1.8f,opacity);
    switch(type){
        case Heart:
            M(2,9.5); C(2,4.35,8.17,2.1,11.6,5.82);C(11.83,6.1,12.18,6.1,12.4,5.82);
            C(15.8,2.1,22,4.35,22,9.5);C(22,11.8,20.5,13.52,19,15);L(13.5,20.3);
            C(12.7,21.2,11.4,21.2,10.5,20.3);L(5,15);C(3.5,13.5,2,11.8,2,9.5);
            CGContextClosePath(ctx);break;
        case Undo:
            M(3,12);CGContextAddArc(ctx,12,12,9,PI,-PI/2,1);
            C(8,3,6.1,4.96,3,8);M(3,3);L(3,8);L(8,8);break;
        case Maximize:
            M(15,3);L(21,3);L(21,9);M(21,3);L(14,10);M(3,21);L(10,14);M(9,21);L(3,21);L(3,15);break;
        case Sun:
            CGContextAddEllipseInRect(ctx,CGRectMake(8,8,8,8));
            for(int i=0;i<8;i++){float a=i*PI/4;M(12+cosf(a)*8,12+sinf(a)*8);L(12+cosf(a)*10,12+sinf(a)*10);}break;
        case Arrow:M(5,12);L(12,5);L(19,12);M(12,19);L(12,5);break;
    }
    f.tint(color,fill*opacity);CGContextDrawPath(ctx,kCGPathFillStroke);f.restore();
}
