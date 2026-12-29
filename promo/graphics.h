#pragma once
#include <CoreGraphics/CoreGraphics.h>
#include <CoreText/CoreText.h>
#include <ImageIO/ImageIO.h>
#include <Accelerate/Accelerate.h>
#include <simd/simd.h>
#include <vector>
#include <map>
#include <algorithm>
#include <functional>
#include <memory>
#include <thread>
#include <mutex>
#include <condition_variable>
#include <cstdio>
#include <cmath>
#include <string>
#include <cassert>
using namespace std;
using V = simd_float3;
using Vec = simd_float2;
using Pixel = simd_uchar4;
using S = string;
constexpr float PI=3.14159265358979f;
constexpr V white={1,1,1}, black={0,0,0};
constexpr V rgb(int c){ return V{float(c>>16&255),float(c>>8&255),float(c&255)}/255.f; }
constexpr V ink=rgb(0x1d1d1f), blue=rgb(0x006ad5), sky=rgb(0x79bbff), paper=rgb(0xf5f5f7);
inline float sat(float x){return max(0.f,min(1.f,x));}
template<class T> inline T mix(T a,T b,float f){return a+(b-a)*f;}
inline float sq(float x){return x*x;}
inline float sm(float x){float f=sat(x);return f*f*(3-2*f);}
inline float s(float a,float b,float t){return sm((t-a)/(b-a));}
inline float ramp(float a,float b,float t){return sat((t-a)/(b-a));}
inline float ease(float a,float b,float t){float x=ramp(a,b,t);return x*x*x*(10+x*(6*x-15));}
// Integrated smoothstep velocity with a cruise between its two ramps.
// Both speed and acceleration match the stationary poses at each endpoint.
inline float glide(float a,float b,float t,float accel=.34f,float brake=.40f){
    float x=ramp(a,b,t),norm=1.f-(accel+brake)*.5f;
    auto integral=[](float v){return v*v*v*(1-.5f*v);};
    if(x<accel)return accel*integral(x/accel)/norm;
    if(x>1-brake)return 1-brake*integral((1-x)/brake)/norm;
    return (x-.5f*accel)/norm;
}
inline float out(float a,float b,float t){return glide(a,b,t,.19f,.78f);}
inline float travel(float start,float end,float p){
    return expf(mix(logf(start),logf(end),p));
}
inline float bell(float x){float t=1+0.168f*x*x; t=t*t*t; return 1/(t*t);}
inline float glow(float x){return 1/(1+x*x);}
inline float grain(int i,int j){unsigned h=unsigned(i)*0x9e3779b1+unsigned(j)*0x85ebb163; h^=h>>15; h*=0x93d765dd;h^=h>>16; return (h&65535)/65535.f;}
inline Pixel pixel(V val){V c=simd_clamp(val*255.f+.5f,0.f,255.f);return {(uint8_t)c.x,(uint8_t)c.y,(uint8_t)c.z,255};}
inline V col(Pixel p){return __builtin_convertvector(p.xyz,V)*(1/255.f);}
struct Box {
    float x,y,w,h;
    float cx()const{return x+w*.5f;}
    float cy()const{return y+h*.5f;}
    CGRect rect()const{return CGRectMake(x,y,w,h);}
    Box expand(float a)const{return {x-a,y-a,w+a*2,h+a*2};}
    Box move(float a,float b)const{return {x+a,y+b,w,h};}
};
Box box(float x,float y,float w,float h){return {x-w*.5f,y-h*.5f,w,h};}
Box mixBox(Box a,Box b,float p){return {mix(a.x,b.x,p),mix(a.y,b.y,p),mix(a.w,b.w,p),mix(a.h,b.h,p)};}
constexpr auto rgba=kCGImageAlphaPremultipliedLast|uint32_t(kCGBitmapByteOrder32Big);
CGColorSpaceRef space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
CFStringRef str(const S& x){return CFStringCreateWithCString(nullptr,x.c_str(),kCFStringEncodingUTF8);}
CFURLRef url(const S& name){return CFURLCreateFromFileSystemRepresentation(nullptr,(const UInt8*)name.data(),name.size(),false);}
CGColorRef color(V v,float a=1){CGFloat vals[]={v.x,v.y,v.z,a};return CGColorCreate(space,vals);}
struct Image {
    CGImageRef im=nullptr;
    int w=0,h=0;
    explicit Image(CGImageRef img): im(img),w(CGImageGetWidth(img)),h(CGImageGetHeight(img)){}
    explicit Image(S path){
        auto u=url(path);auto src=CGImageSourceCreateWithURL(u,nullptr);CFRelease(u);
        if(!src){fprintf(stderr,"Cannot open %s\n",path.c_str());abort();}
        im=CGImageSourceCreateImageAtIndex(src,0,nullptr);CFRelease(src); assert(im);
        w=CGImageGetWidth(im);h=CGImageGetHeight(im);
    }
    Image(const Image&)=delete;
    ~Image(){CGImageRelease(im);}
};
map<int,CGFontRef> geist;
void loadFonts(){
    for(int w:{450,550,610,660}){
        auto u=url("artifacts/film/cache/geist"+to_string(w)+".ttf");
        auto data=CGDataProviderCreateWithURL(u);assert(data);
        geist[w]=CGFontCreateWithDataProvider(data);assert(geist[w]);
        CFRelease(data);CFRelease(u);
    }
    auto pf=CTFontCreateWithName(CFSTR("PingFangSC-Semibold"),80,nullptr);
    auto n=CTFontCopyPostScriptName(pf);char buf[128];CFStringGetCString(n,buf,sizeof(buf),kCFStringEncodingUTF8);
    fprintf(stderr,"Chinese font %s\n",buf);CFRelease(n);CFRelease(pf);
}
struct Line {
    CTLineRef line;
    float w,bot,top;
    Line(S label,float size,int weight,float track=0,bool mono=false){
        auto a=str(label);
        bool latin=all_of(label.begin(),label.end(),[](unsigned char c){return c<128;});
        auto font=mono?CTFontCreateWithName(CFSTR("Menlo-Regular"),size,nullptr):
            latin?CTFontCreateWithGraphicsFont(geist.at(weight),size,nullptr,nullptr):
            CTFontCreateWithName(weight>=610?CFSTR("PingFangSC-Semibold"):weight>=550?CFSTR("PingFangSC-Medium"):CFSTR("PingFangSC-Regular"),size,nullptr);
        auto attrs=CFDictionaryCreateMutable(nullptr,0,&kCFTypeDictionaryKeyCallBacks,&kCFTypeDictionaryValueCallBacks);
        CFDictionarySetValue(attrs,kCTFontAttributeName,font);
        CFDictionarySetValue(attrs,kCTForegroundColorFromContextAttributeName,kCFBooleanTrue);
        auto kern=CFNumberCreate(nullptr,kCFNumberFloatType,&track);
        if(track!=0)CFDictionarySetValue(attrs,kCTKernAttributeName,kern);
        auto astr=CFAttributedStringCreate(nullptr,a,attrs);
        line=CTLineCreateWithAttributedString(astr);
        w=CTLineGetTypographicBounds(line,nullptr,nullptr,nullptr)-track;
        auto bounds=CTLineGetBoundsWithOptions(line,kCTLineBoundsUseGlyphPathBounds);
        bot=bounds.origin.y;top=bot+bounds.size.height;
        CFRelease(astr);CFRelease(attrs);CFRelease(kern);CFRelease(font);CFRelease(a);
    }
    ~Line(){CFRelease(line);}
};
struct Frame {
    int W,H;float d;
    vector<Pixel> pixels;CGContextRef ctx;
    Frame(int width=1920,int height=1080,float scale=0):W(width),H(height),d(scale?scale:width/1920.f),pixels(W*H){
        ctx=CGBitmapContextCreate(pixels.data(),W,H,8,W*4,space,rgba);
        CGContextSetShouldSmoothFonts(ctx,false);
        CGContextSetShouldSubpixelPositionFonts(ctx,true);
        CGContextSetShouldSubpixelQuantizeFonts(ctx,false);
        CGContextSetInterpolationQuality(ctx,kCGInterpolationHigh);
        CGContextTranslateCTM(ctx,0,H);CGContextScaleCTM(ctx,d,-d);
    }
    ~Frame(){CGContextRelease(ctx);}
    Frame(const Frame&)=delete;
    void save(){CGContextSaveGState(ctx);}
    void restore(){CGContextRestoreGState(ctx);}
    void origin(float x,float y){CGContextTranslateCTM(ctx,x,y);}
    void scale(float x,float y){CGContextScaleCTM(ctx,x,y);}
    void scale(float z){scale(z,z);}
    void rotate(float a){CGContextRotateCTM(ctx,a);}
    void alpha(float a){CGContextSetAlpha(ctx,sat(a));}
    void tint(V c,float a=1){CGContextSetRGBFillColor(ctx,c.x,c.y,c.z,sat(a));}
    void stroke(V c,float width,float a=1){CGContextSetRGBStrokeColor(ctx,c.x,c.y,c.z,sat(a));CGContextSetLineWidth(ctx,width);CGContextSetLineCap(ctx,kCGLineCapRound);CGContextSetLineJoin(ctx,kCGLineJoinRound);}
    void shadow(float x,float y,float blur,V c=ink,float a=.15f){
        auto co=color(c,a);CGContextSetShadowWithColor(ctx,CGSizeMake(x*d,-y*d),blur*d,co);CFRelease(co);
    }
    void path(Box b,float r){
        r=min(r,min(b.w,b.h)*.5f);if(r<.01){CGContextAddRect(ctx,b.rect());return;}
        auto rr=CGPathCreateWithRoundedRect(b.rect(),r,r,nullptr);CGContextAddPath(ctx,rr);CGPathRelease(rr);
    }
    void clip(Box b,float r=0){path(b,r);CGContextClip(ctx);}
    void rect(Box b,float r,V c,float a=1){if(a<=0||b.w<=0||b.h<=0)return;path(b,r);tint(c,a);CGContextFillPath(ctx);}
    void border(Box b,float r,V c,float width,float a=1){if(a<=0)return;path(b,r);stroke(c,width,a);CGContextStrokePath(ctx);}
    void fill(V c,float a=1){tint(c,a);CGContextFillRect(ctx,CGRectMake(0,0,W/d,H/d));}
    void disc(float x,float y,float r,V c,float a=1){if(r<=0||a<=0)return;tint(c,a);CGContextFillEllipseInRect(ctx,CGRectMake(x-r,y-r,2*r,2*r));}
    void line(float x,float y,float u,float v,V c,float width,float a=1){stroke(c,width,a);CGContextMoveToPoint(ctx,x,y);CGContextAddLineToPoint(ctx,u,v);CGContextStrokePath(ctx);}
    void grad(float x,float y,float u,float v,V a,V b,float a0=1,float a1=1){
        CGFloat stops[]={a.x,a.y,a.z,a0,b.x,b.y,b.z,a1};
        auto g=CGGradientCreateWithColorComponents(space,stops,nullptr,2);
        CGContextDrawLinearGradient(ctx,g,CGPointMake(x,y),CGPointMake(u,v),3);CGGradientRelease(g);
    }
    void radial(float x,float y,float rx,float ry,V c,float a){
        if(a<=0||rx<=0||ry<=0)return;
        save();origin(x,y);scale(rx,ry);
        CGFloat stops[]={c.x,c.y,c.z,a,c.x,c.y,c.z,a*.54,c.x,c.y,c.z,a*.105,c.x,c.y,c.z,0};
        auto g=CGGradientCreateWithColorComponents(space,stops,nullptr,4);
        CGContextDrawRadialGradient(ctx,g,CGPointZero,0,CGPointZero,1,0);CGGradientRelease(g);restore();
    }
    void image(const Image& im,Box b,float r=0,float zoom=1,float fx=.5,float fy=.5){
        save();clip(b,r);float z=max(b.w/im.w,b.h/im.h)*zoom;
        float w=im.w*z,h=im.h*z;
        origin(b.x+(b.w-w)*fx,b.y+(b.h-h)*fy+h);scale(1,-1);
        CGContextDrawImage(ctx,CGRectMake(0,0,w,h),im.im);restore();
    }
    float text(const S &label,float x,float y,float size,V c=ink,int weight=610,float align=.5,float a=1,float track=0,bool mono=false,bool centerInk=true){
        if(label.empty()||a<=0||size<=0)return 0;
        Line l(label,size,weight,track,mono);
        save();tint(c,a);origin(x-align*l.w,y+(centerInk?(l.top+l.bot)*.5f:0.f));
        scale(1,-1);CGContextSetTextMatrix(ctx,CGAffineTransformIdentity);CGContextSetTextPosition(ctx,0,0);
        CTLineDraw(l.line,ctx);restore();return l.w;
    }
    void flush(){CGContextFlush(ctx);}
    void png(S file){
        flush();auto im=CGBitmapContextCreateImage(ctx);auto u=url(file);auto dest=CGImageDestinationCreateWithURL(u,CFSTR("public.png"),1,nullptr);
        assert(dest);CGImageDestinationAddImage(dest,im,nullptr);assert(CGImageDestinationFinalize(dest));CFRelease(dest);CFRelease(u);CGImageRelease(im);
    }
    V sample(float x,float y)const{
        float a=clamp(x*d-.5f,0.f,float(W-2)), b=clamp(y*d-.5f,0.f,float(H-2));
        int i=int(a),j=int(b);a-=i;b-=j;
        auto p=&pixels[j*W+i];
        return mix(mix(col(*p),col(p[1]),a),mix(col(p[W]),col(p[W+1]),a),b);
    }
    void blur(float radius){
        if(radius*d<.75)return;
        flush();int k=int(radius*d*.90f)*2+1;
        vector<Pixel> temp(pixels.size());
        vImage_Buffer a={pixels.data(),(unsigned long)H,(unsigned long)W,size_t(W*4)},b={temp.data(),(unsigned long)H,(unsigned long)W,size_t(W*4)};
        for(int i=0;i<2;i++){vImageBoxConvolve_ARGB8888(&a,&b,nullptr,0,0,k,k,nullptr,kvImageEdgeExtend|kvImageDoNotTile);vImageBoxConvolve_ARGB8888(&b,&a,nullptr,0,0,k,k,nullptr,kvImageEdgeExtend|kvImageDoNotTile);}
    }
};
