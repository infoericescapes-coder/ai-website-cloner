/** Shaders for ring3d.ts. Plain WebGL2, no library. */
export const VS = `#version 300 es
in vec3 a;in float face;uniform mat4 vp;uniform vec2 size;uniform float th,R,push,mir,T;out vec2 q;out float vf,wy,dz;
void main(){vf=face;q=a.xy;float x=a.x*size.x,y=a.y*size.y+.006,z=a.z*T;float c=cos(th),s=sin(th);
 vec3 p=vec3(s*(R+push)+c*x+s*z,y*mir,c*(R+push)-R-s*x+c*z);wy=y;dz=p.z;gl_Position=vp*vec4(p,1.);}`;

export const FS = `#version 300 es
precision highp float;in vec2 q;in float vf,wy,dz;out vec4 o;uniform sampler2D tex;uniform float lum,mir,gq,gd,gout,rows,fogd,ready,sig,dv,tm,asp;uniform vec2 dp;
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 pick(vec2 u,float l){return textureLod(tex,vec2(u.x,1.-u.y),l).rgb;}
vec3 soft(vec2 u,float l){if(l<.3)return texture(tex,vec2(u.x,1.-u.y)).rgb;float s=exp2(l)*.0011;return(pick(u,l)*2.+pick(u+vec2(s,0),l)+pick(u-vec2(s,0),l)+pick(u+vec2(0,s*1.6),l)+pick(u-vec2(0,s*1.6),l))/6.;}
vec3 signal(vec2 u){const float L=92.;float y=u.y*L,b=0.,w=max(fwidth(y),.06);for(int k=0;k<7;k++){float j=floor(y)-float(k);if(j<0.)break;vec3 c=pick(vec2(u.x,(j+.5)/L),2.2);float l=dot(c,vec3(.3,.59,.11)),t=j+.5+l*5.2+sin(u.x*24.+tm*1.7+j*.33)*(.10+l*.55);b=max(b,smoothstep(.20+w,.20,abs(y-t))*(.10+1.05*pow(l,.7)));}
 return mix(vec3(.30,.84,.42),pick(u,2.)*1.5+.08,.30)*b;}
vec3 dev(vec2 u,vec3 c){float n=floor(u.y*rows/1.6),R=dv*1.75,dy=u.y-dp.y,e=sqrt(max(0.,R*R-dy*dy))*(.70+.55*h1(n));float in2=dv>=1.?1.:step(abs((u.x-dp.x)*asp),e)*step(.001,dv);return mix(signal(u),c,in2);}
void main(){
 float r=mir<0.?1.:0.,l=r>.5?1.4+wy*4.6:0.;vec2 u=vec2(q.x+.5,q.y);
 // floor: faint brushed ripple, stronger further from the contact line
 if(r>.5)u.x+=(h1(floor(wy*170.))-.5)*.010*(.25+wy);
 bool inside=u.x>=0.&&u.x<=1.;vec3 c=vec3(0);float al=0.;
 if(vf>.5){c=pick(clamp(u,.004,.996),3.)*(vf>2.5?.62:.40)*(sig>.5?dv:1.)+.012;al=1.;}
 else{
  vec3 base=inside?(r>.5?soft(u,l):texture(tex,vec2(u.x,1.-u.y)).rgb):vec3(0);if(sig>.5&&inside)base=dev(u,base);al=inside?1.:0.;c=base;
  if(gq<1.){float y=1.-q.y,n=floor(y*rows),v=clamp(gq*1.75-y*.45-h1(n+7.)*.3,0.,1.),e=1.-pow(1.-v,3.),k=h1(floor(n/6.)+3.)-.5;
   float off=gout>.5?-gd*e:gd*(1.-e);off=clamp(off*(.13+k*.36),-.14,.14);vec2 w=vec2(u.x-off,(floor(u.y*rows)+.5)/rows);
   bool in2=w.x>=0.&&w.x<=1.;float a2=in2?(gout>.5?1.-v*.75:min(1.,v*1.6)):0.;vec3 g=in2?(r>.5?soft(w,l):texture(tex,vec2(w.x,1.-w.y)).rgb):vec3(0);if(sig>.5&&in2)g=dev(w,g);
   float ghost=gout>.5?.22:1.-.74*(1.-gq*gq);
   vec3 m=mix(base*ghost,g,a2);
   if(gout<.5&&v>.02&&v<.5&&h1(n*3.+1.)>.9&&inside)m=mix(m,vec3(.373,.71,.235),.45*(1.-v*2.));
   if(gout>.5)m=mix(m,base,smoothstep(.62,1.,gq));
   c=m;al=max(al,a2);}
 }
 if(al<.01)discard;
 c*=lum*ready*exp(dz*fogd);
 if(r>.5){float f=.74*exp(-wy*2.1)*smoothstep(1.1,.15,wy);o=vec4(c*f,f*al);o.rgb+=0.;}
 else o=vec4(c*al,al);
}`;

// the room: floor sheen rising to a dim horizon
export const VB = `#version 300 es
in vec3 a;out vec2 p;void main(){p=a.xy;gl_Position=vec4(a.xy,.9999,1.);}`;
export const FB = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform float hz;uniform vec2 res;float h2(vec2 v){return fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453);}
void main(){float d=p.y-hz;vec3 c=vec3(.0196,.0235,.0196);c+=vec3(.052,.060,.053)*exp(-abs(d)*(d>0.?4.2:2.3))*(1.-.75*p.x*p.x);c+=(h2(gl_FragCoord.xy)-.5)/140.;o=vec4(max(c,0.),1.);}`;

// the light the front photo throws on the floor
export const VG = `#version 300 es
in vec3 a;uniform mat4 vp;uniform vec4 g;out vec2 p;void main(){p=a.xy*vec2(2.,1.);vec3 w=vec3(g.x+a.x*g.z*2.6,.002,g.y+(a.y*-1.)*g.w+g.w*.12);gl_Position=vp*vec4(w,1.);p=vec2(a.x*2.,a.y);}`;
export const FG = `#version 300 es
precision highp float;in vec2 p;out vec4 o;uniform sampler2D tex;uniform float amt;void main(){vec3 c=textureLod(tex,vec2(.5+p.x*.32,.92-p.y*.5),6.5).rgb;float f=exp(-p.y*3.1)*smoothstep(0.,.30,p.y)*1.5*pow(max(0.,1.-abs(p.x)),2.2);o=vec4(c*f*amt,0.);}`;
