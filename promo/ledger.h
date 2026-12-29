#pragma once
#include "agent.h"

// The label, leader, marker and screenshot all use one transform. In the
// exploded pose each crop has the same left edge, scale and 60-unit gutter.
struct Strip{
    float top,bottom;
    S name;
    float targetX,targetY;
};
const Strip cuts[]={
    {0,96,"AdminLayout",65,60},
    {96,288,"Progress",714,162},
    {288,756,"Select",763,423}
};
const Box desktopFull=box(960,540,1430,1430*756.f/1152);
void explode(Frame &f,float t){
    float bg=glide(24.0f,24.55f,t),join=glide(25.52f,26.30f,t,.38f,.49f);
    if(bg<1)aurora(f,t,1);
    f.save();f.alpha(bg);
    CGContextBeginTransparencyLayer(f.ctx,nullptr);
    auto col1=mix(rgb(0x03091a),rgb(0xf5f8fe),join),col2=mix(rgb(0x062356),rgb(0xd5e5f7),join);
    f.grad(140,0,1720,1080,col1,col2);
    f.radial(1360,529,1050,938,mix(rgb(0x116ad5),white,join),.48f);
    f.radial(144,700,622,562,rgb(0x094585),.22f*(1-join));
    CGContextEndTransparencyLayer(f.ctx);f.restore();
    float anchor=desktopFull.w/1152;
    float spread=glide(23.98f,24.73f,t,.23f,.69f);
    float x=mix(960.f,1230.f,spread*(1-join));
    float z=mix(mix(.815f,1.055f,spread),anchor,join);
    float w=(1038+114*join)*z;
    float gap=60*spread*(1-join);
    float stretch=.06f+.94f*spread;
    float a=glide(23.99f,24.35f,t);
    float lift=glide(24.22f,24.64f,t)*(1-glide(25.37f,25.73f,t));
    if(join>0){
        f.save();f.alpha(glide(.62f,.98f,join));
        f.shadow(0,25,58,rgb(0x0c1a38),.19f);
        f.rect(box(x,540,w,756*z),30*z,white);
        f.restore();
    }
    if(join<1&&a>0){
        f.save();f.alpha(a);
        CGContextBeginTransparencyLayer(f.ctx,nullptr);
        for(int i=0;i<3;i++){
            const auto &c=cuts[i];
            auto py=[&](float css){return 540+(css-378)*z*stretch+(i-1)*gap;};
            float top=py(c.top),bottom=py(c.bottom),h=bottom-top;
            Box crop{x-w*.5f,top,w,h};
            float r=min(27.f,(1-join)*42);
            f.save();f.clip(box(x,540,w+110*(1-join),756*z*stretch+gap*2+90*(1-join)),join*z*30);
            f.save();f.shadow(0,13,30,black,.19f*(1-join));
            f.rect(crop.move(0,4*(1-join)),r,rgb(0xb0d1ff));f.restore();
            f.clip(crop,r);
            f.origin(x,py(0));f.scale(z,z*stretch);
            f.image(asset("ledger"),{-576,0,1152,756});
            f.restore();
            if(lift<=0)continue;
            // Markers stay attached even while the stack is moving.
            float px=x+(c.targetX-576)*z,ty=py(c.targetY);
            float base=i?(top+bottom)*.5f:ty;
            float sx=478,bend=x-w*.5f-70,rail=top-gap*.5f;
            float names=out(24.12f,24.65f,t)*(1-glide(25.36f,25.70f,t));
            float k=44,ex=449-24*(1-names);
            Line code(c.name,k,550,0,true);
            f.save();f.alpha(names);
            f.text("<",ex-31-code.w-3,base+14,k,sky,550,1,1,0,true,false);
            f.text(c.name,ex-31,base+14,k,white,550,1,1,0,true,false);
            f.text(">",ex-2,base+14,k,sky,550,1,1,0,true,false);
            f.alpha(lift);
            auto ctx=f.ctx;
            f.stroke(rgb(0x82bfff),2.45f,.94f);
            CGContextMoveToPoint(ctx,sx,base);
            if(i>0){
                CGContextAddLineToPoint(ctx,bend-16,base);
                CGContextAddQuadCurveToPoint(ctx,bend,base,bend,base-16);
                CGContextAddLineToPoint(ctx,bend,rail+16);
                CGContextAddQuadCurveToPoint(ctx,bend,rail,bend+16,rail);
                CGContextAddLineToPoint(ctx,px-16,rail);
                CGContextAddQuadCurveToPoint(ctx,px,rail,px,rail+16);
            }
            CGContextAddLineToPoint(ctx,px,ty);CGContextStrokePath(ctx);
            f.disc(px,ty,10.5f,white);f.disc(px,ty,6.8f,blue);f.restore();
        }
        CGContextEndTransparencyLayer(f.ctx);f.restore();
    }
    if(join>.70f){
        f.save();f.alpha(glide(.70f,1,join));
        f.image(asset("ledger"),box(x,540,w,756*z),30*z);f.restore();
    }
}
void finalGround(Frame &f,float t,float dark){
    f.grad(140,0,1720,1080,mix(rgb(0xf5f8fe),rgb(0x060a14),dark),mix(rgb(0xd5e5f7),rgb(0x040c20),dark));
    f.radial(1360,529,1050,938,mix(white,rgb(0x1250a5),dark),.48f);
    f.radial(345,838,842,555,rgb(0x113874),.28f*dark);
    (void)t;
}
void finishedProduct(Frame &f,float t,bool night){
    float close=glide(26.25f,26.93f,t)*(1-glide(27.56f,28.42f,t));
    float shift=glide(27.72f,28.99f,t,.40f,.51f);
    float retreat=glide(30.78f,31.78f,t);
    float push=bell((t-26.72f)*20);
    float opening=s(26.71f,26.88f,t),select=s(27.37f,27.58f,t);
    float w=mix(1430.f,1180.f,shift)+430*close;
    float x=960-254*shift;
    float y=540+72.8f*shift+35*close;
    finalGround(f,t,night?1:0);
    float z=w/1152;
    float fov=1-.17f*retreat;
    f.save();f.origin(960,540);f.scale(fov);f.origin(-960,-540);
    auto b=box(x,y,w,w*756/1152);
    float radius=30*z;
    f.save();f.shadow(0,25,58,rgb(0x0c1a38),night?.42f:.19f);
    f.rect(b,radius,night?rgb(0x101012):white);f.restore();
    f.save();f.clip(b,radius);
    if(select<1){
        f.image(asset("ledger"),b);
        if(push>.002f){
            Box q={b.x+582*z,b.y+404*z,472*z,40*z};
            f.rect(q,12*z,rgb(0x007c68),.16f*push);
        }
        if(opening>0){
            f.save();f.alpha(opening);f.image(asset("choose"),b);f.restore();
            float focus=.22f*opening*(1-select);
            if(focus>0){
                f.rect(b,0,rgb(0x111c2b),focus);
                f.save();f.alpha(opening);f.clip({b.x+582*z,b.y+102*z,472*z,296*z},16*z);
                f.image(asset("choose"),b);f.restore();
            }
        }
    }
    if(select>0){
        f.save();f.alpha(select);f.image(asset(night?"dark-food":"filtered"),b);f.restore();
    }
    f.restore();
    f.border(b,radius,white,1.6f,night?.27f:.85f);
    float phone=glide(27.98f,29.06f,t,.33f,.54f);
    if(phone>0){
        float width=396;
        Box p=box(1600+675*(1-phone),994-width*422/390,width,width*844/390);
        f.save();
        f.save();f.shadow(0,21,55,rgb(0x051842),night?.35f:.24f);
        f.rect(p.expand(6),45,night?rgb(0x26354a):white);f.restore();
        f.image(asset(night?"night-food":"phone-food"),p,39);
        f.border(p.expand(5),44,white,1.7f,night?.36f:.97f);f.restore();
    }
    f.restore();
    float textIn=out(28.65f,29.27f,t)*(1-glide(30.78f,31.2f,t));
    float tx=706,ty=134-24*(1-textIn);
    f.text("屏幕换了，代码一行没改。",tx+24,ty,80,night?white:ink,610,.5,textIn);
}
void resultShot(Frame&f,float t){
    if(t<26.30f){explode(f,t);return;}
    float dark=glide(29.1f,30.12f,t,.25f,.31f);
    if(dark==0||dark==1){finishedProduct(f,t,dark==1);return;}
    finishedProduct(f,t,false);
    Frame other(f.W,f.H);finishedProduct(other,t,true);
    f.flush();other.flush();
    float center=2570*dark-220;
    for(int j=0;j<f.H;j++)for(int i=0;i<f.W;i++){
        float u=(f.W-i)/f.d+.202f*j/f.d-center;
        auto &p=f.pixels[j*f.W+i];V c=mix(col(p),col(other.pixels[j*f.W+i]),s(91,-91,u));
        c+=V{.22,.36,.47}*(.27f*glow(u/35.f)+.15f*glow(u/8.f))*s(0,.10f,dark)*s(1,.9f,dark);
        p=pixel(c);
    }
}
