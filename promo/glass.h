#pragma once
#include "controls.h"

// The 100-unit construction matches brand/Zox-Mark.svg. A round pen takes
// the path (44,12) -> (88,12) -> (12,88) -> (88,88). The two terminals
// describe the two states of a switch, in positive and negative space.
struct Mark{
    float x,y,size,yaw,pitch,roll,lightAt;
    float lit=1,flat=0,head=0,diagonal=0;
    bool day=false;
    struct Profile{
        float d;
        Vec normal;
        int part;
    };
    Profile boundary(Vec p) const {
        Vec q=p-Vec{clamp(p.x,-38.f,38.f),38};
        float best=simd_length_squared(q);int part=0;
        auto nearest=[&](Vec offset,int id){
            float d=simd_length_squared(offset);
            if(d<best){q=offset;best=d;part=id;}
        };
        // The stem is shortened along its centreline for the match cut.
        if(diagonal<1){
            float z=clamp((p.x-p.y)*.5f,-38.f,38.f-76*diagonal);
            nearest(p-Vec{z,-z},1);
        }
        if(diagonal==0){
            nearest(p-Vec{clamp(p.x,-6+44*head,38.f),-38},2);
            nearest(p-Vec{-38+76*head,-38},3);
        }
        float l=sqrtf(best);
        return {l-12,q/max(.0001f,l),part};
    }
    V surface(Vec p,float z,Profile a,V norm,V eye,bool thumb)const{
        float front=sat(simd_dot(eye,norm));
        float edge=1-sat(norm.z);
        float u=p.x*.02f,v=p.y*.02f;
        float k=u+.47f*v;
        float g=.68f*v+.38f*u;
        float sweep=k-lightAt;
        float broad=bell((sweep+.23f)*1.76f);
        float narrow=bell(sweep*10.f);
        V base=mix(rgb(0x2da2ff),rgb(0x0761e4),s(-1.22f,.05f,g));
        base=mix(base,rgb(0x1c31c4),s(.05f,1.05f,g));
        float fold=s(-.16f,.09f,u+v)*bell((v-.74f)*4.6f)*(1-s(-.30f,.36f,u));
        // Softbox across the face, blue bounce at the two inside corners.
        base*=1-.25f*fold-.09f*bell((u+v+.31f)*3.5f);
        base+=V{.083,.185,.23}*(broad+.38f*narrow);
        base+=V{.035,.125,.215}*(bell((k+.19f)*1.82f)+.48f*bell((g-.80f)*5.3f));
        base+=V{.20,.23,.29}*bell((k-lightAt*.67f-.94f)*6.f);
        // The inlaid porcelain thumb casts a short occlusion shadow.
        float knob=simd_length(p-Vec{38.38,38.81});
        base*=1-.54f*bell((knob-8.4f)*.56f);
        if(thumb){
            base=mix(rgb(0xc2d6ff),white,s(.98f,.47f,v));
            base+=V{.14,.12,.07}*(broad+.75f);
        }
        V reflection=norm*(2*front)-eye;
        float a1=reflection.x+.36f*reflection.y-.16f*reflection.z+.31f*k-.20f*lightAt;
        float a2=reflection.y-.24f*reflection.x+z*.08f-.14f*u;
        float streak=bell((a1+.53f)*6)+.60f*bell((a1-.46f)*14);
        float strip=bell((a2+.76f)*7)+.64f*bell((a2-.74f)*5);
        V side=thumb?rgb(0x85aaf5):rgb(0x05258a);
        side+=V{.05,.25,.57}*(.34f+broad+streak);
        side+=V{.53,.73,1.04}*((.49f+.42f*broad)*strip+.76f*streak);
        side+=V{.56,.84,1.24}*(.46f*glow((z+4.8f)*5.f)+.21f*glow((z+1.35f)*12.f));
        float fresnel=sq(sq(1-front));
        float rim=glow((a.d+1.26f)*6.65f);
        V c=mix(base,side,s(.02f,.97f,edge));
        float e=1-s(-1.42f,-.96f,a.d);
        c+=V{.36,.75,1.f}*(.38f*rim+.22f*e*glow((a.d+1.79f)*4.f));
        c+=V{.84,1.02,1.27}*((.08f+.73f*edge)*(streak+strip)+.87f*fresnel);
        c+=V{.48,.78,1.f}*(.30f+narrow)*edge;
        if(!day)c*=lit+(.24f*edge+.16f*rim+.33f*broad)*(1-lit);
        else c*=V{.94f,.97f,1};
        return mix(c,thumb?white:blue,flat);
    }
    void draw(Frame &f)const{
        float a=cosf(yaw),b=sinf(yaw),c=cosf(pitch),d=sinf(pitch),cr=cosf(roll),sr=sinf(roll);
        V u={a,b*d,b*c},v={0,c,-d},eye={-b,a*d,a*c};
        V right=u*cr-v*sr,down=u*sr+v*cr;
        float unit=size/100.f,aa=.58f/(unit*f.d);
        int x0=max(0,int((x-.81f*size)*f.d)),x1=min(f.W,int((x+.81f*size)*f.d+1));
        int y0=max(0,int((y-.81f*size)*f.d)),y1=min(f.H,int((y+.81f*size)*f.d+1));
        float thumbTop=1.22f*(1-flat);
        f.flush();
        for(int j=y0;j<y1;j++)for(int i=x0;i<x1;i++){
            V q=right*(((i+.5f)/f.d-x)/unit)+down*(((j+.5f)/f.d-y)/unit);
            V p=q-eye*(q.z/eye.z);p.z=0;
            auto &dst=f.pixels[j*f.W+i];
            if(max(fabsf(p.x),fabsf(p.y))>59)continue;
            Profile shape=boundary(p.xy);
            if(shape.d>8)continue;
            // Trace the rounded extrusion only in the border zone.
            V n={0,0,1};float coverage=1;
            if(shape.d>-1.30f){
                float dist=0;
                for(int k=0;k<23;k++){
                    float h=fabsf(p.z+3.12f)-1.82f,w=shape.d+1.30f;
                    Vec e=simd_max(Vec{w,h},Vec{0,0});
                    float L=simd_length(e);
                    dist=L-1.30f+min(max(h,w),0.f);
                    if(dist<.004f||k==22){
                        n=V{shape.normal.x*e.x,shape.normal.y*e.x,copysignf(e.y,p.z+3.12f)}/max(.0001f,L);
                        break;
                    }
                    p-=dist*eye;
                    if(p.z< -6.24f-aa)break;
                    shape=boundary(p.xy);
                }
                if(p.z< -6.24f-aa||dist>aa)continue;
                float projected=-shape.d;
                if(eye.z>.99995f)coverage=s(-aa,aa,projected);
                else coverage=1-s(.001f,aa,dist);
            }
            V color=surface(p.xy,p.z,shape,n,eye,false);
            if(p.x>23&&p.y>23){
                Vec e=p.xy+eye.xy*((thumbTop-p.z)/eye.z)-Vec{38,38};
                float r=simd_length(e),edge=r-9;
                if(edge<aa){
                    Vec g=e/max(.001f,r);
                    float sk=s(-1.04f,0,edge);
                    V rounded={g.x*sk,g.y*sk,sqrtf(max(0.f,1-sk*sk))};
                    V thumb=surface(p.xy,thumbTop,{edge,g,4},rounded,eye,true);
                    color=mix(color,thumb,s(aa,-aa,edge));
                }
            }
            color+=.005f*(grain(i,j)-.5f);
            if(dst.w==0){
                dst=pixel(simd_clamp(color,0.f,1.f)*coverage);
                dst.w=uint8_t(255*coverage+.5f);
            }else dst=pixel(mix(col(dst),color,coverage));
        }
    }
};

void midnight(Frame& f,float x,float y,float level){
    f.grad(160,0,1210,1160,rgb(0x01030a),rgb(0x06132a));
    f.radial(x-40,y,1130,900,rgb(0x0e459d),.48f*level);
    f.radial(x+275,y+120,780,540,rgb(0x1434b9),.21f*level);
    f.radial(x-80,1150,1150,390,rgb(0x047ddc),.18f*level);
}

void opener(Frame& f,float t){
    // Keep the lower rail in one coordinate system during the change from
    // the 100 x 24 mark into the library's native 40 x 24 switch.
    float pull=glide(-.28f,2.33f,t,.55f,.45f),lock=glide(2.06f,3.14f,t,.34f,.59f);
    float name=out(2.36f,3.11f,t)*(1-glide(3.79f,4.24f,t));
    float fade=glide(4.12f,4.94f,t);
    float energy=.12f+.88f*glide(-.04f,1.54f,t);
    float head=glide(3.89f,4.25f,t),diagonal=glide(4.25f,4.64f,t);
    float center=glide(3.90f,4.74f,t);
    float straighten=glide(.02f,2.38f,t);
    float mark=travel(4150,456,pull);
    constexpr float badge=268,fs=258;
    Line line("Zox UI",fs,610,-11.0f);
    const float left=(1920-badge-88-line.w)*.5f;
    float bx=left+badge*.5f;
    mark=mix(mark,badge,lock);
    float bottomY=mix(540.f+mark*.38f,540.f,center);
    float x=960-1090*(1-pull)+(bx-960)*lock*(1-center);
    float y=bottomY-mark*.38f-1034*(1-pull);
    if(fade<1)midnight(f,x+580*(1-pull),540,energy);
    if(fade>0){
        f.save();f.alpha(fade);
        CGContextBeginTransparencyLayer(f.ctx,nullptr);
        studioPaper(f,t);
        CGContextEndTransparencyLayer(f.ctx);f.restore();
    }
    if(t<4.64f){
        float yaw=-.55f*(1-straighten),pitch=.65f*(1-straighten);
        float roll=-.24f*(1-straighten);
        float glint=-1.6f+3.3f*glide(-.4f,1.95f,t)-3.38f*glide(1.86f,3.66f,t);
        Mark m{x,y,mark,yaw,pitch,roll,glint,energy,glide(4.15f,4.64f,t),head,diagonal};
        m.draw(f);
        if(name>0)f.text("Zox UI",x+.5f*mark+88+14*(1-name),540,fs,white,610,0,name,-11.0f);
    }else{
        float w=mix(badge,primaryWidth,glide(4.64f,5.51f,t,.38f,.55f));
        float units=mix(100.f,40.f,glide(4.64f,5.45f,t,.25f,.57f));
        float pos=1-glide(4.71f,5.37f,t);
        control(f,x,bottomY,w,pos,0,blue,0,t,units,glide(4.64f,4.95f,t));
    }
}
const S positioning="为你和 Agent 设计的 React 组件库";
void finish(Frame &f,float t){
    f.grad(0,0,550,1080,white,rgb(0xe6effb));
    f.radial(960,650,1250,760,white,.99f);
    f.radial(210,90,660,460,rgb(0xbbdafe),.22f);
    f.radial(1660,850,650,580,rgb(0xb7d6ff),.26f);
    float b=out(31.12f,32.60f,t),lock=glide(32.06f,33.35f,t);
    float y=540-200*lock,size=465+343*(1-b)-179*lock;
    float light=-1.8f+3.8f*glide(31.19f,33.45f,t);
    Mark logo{960,y,size,.72f*(1-b),-.48f*(1-b),-.105f*(1-b),light,1,0,0,0,true};
    f.radial(960,y+size*.56f,size*.64f,size*.08f,rgb(0x1653c0),.115f);
    f.radial(960,y+size*.39f,size*.86f,size*.51f,rgb(0x1653c0),.10f);
    logo.draw(f);
    float title=out(32.87f,33.64f,t),tag=out(33.10f,33.92f,t);
    f.text("Zox UI",960,645+49*(1-title),194,ink,610,.5,title,-8.65f);
    f.text(positioning,960,823+37*(1-tag),51,rgb(0x343b49),550,.5,tag);
}
void poster(Frame& f){
    midnight(f,1376,535,1.15f);
    Mark logo{1394,535,588,-.24f,.16f,-.065f,.12f};
    logo.draw(f);
    f.text("Zox UI",166,472,265,white,610,0,1,-11.25f);
    f.text(positioning,180,689,49,rgb(0xc6ddf9),550,0);
}


// Render the same frontal end-card geometry on a clear canvas for reuse.
void brandAsset(){
    Frame big(4096,4096,40.96f);
    Mark mark{50,50,95,0,0,0,.38f,1,0,0,0,true};
    mark.draw(big);big.flush();
    Image snapshot(CGBitmapContextCreateImage(big.ctx));
    Frame thumb(1024,1024,1);
    thumb.image(snapshot,{0,0,1024,1024});
    thumb.png("promo/brand/Zox-Glass.png");
}
