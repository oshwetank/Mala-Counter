precision highp float;
uniform float uRot;      // rotation about the thread (x) axis
uniform float uSeed;
uniform int uShape;      // 0 sphere 1 rudraksha 2 seed 3 disc 4 knot 5 teardrop 6 turned(tulsi) 7 facet
uniform int uSurf;       // 0 polished stone 1 wood 2 glass/crystal 3 pearl 4 rudraksha 5 metal 6 matte root 7 wool 8 porous lava 9 seed-spots
uniform vec3 uA, uB, uC;
uniform float uGloss, uVein, uAlpha;
uniform vec2 uRes; uniform float uGrain;

float h1(vec3 p){ p=fract(p*.3183099+vec3(.1,.17,.13)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+7.1; a*=.5; } return s; }
// cellular distance for rudraksha tubercles and lava pores
vec2 cell(vec3 x){ vec3 n=floor(x),f=fract(x); vec2 d=vec2(8.);
 for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec3 g=vec3(float(i),float(j),float(k));
  vec3 o=vec3(h1(n+g),h1(n+g+31.7),h1(n+g+57.3)); vec3 r=g+o-f; float q=dot(r,r); if(q<d.x){d.y=d.x;d.x=q;} else if(q<d.y)d.y=q; } return sqrt(d); }
mat3 rx(float a){ float c=cos(a),s=sin(a); return mat3(1,0,0,0,c,s,0,-s,c); }

vec3 obj(vec3 p){ return rx(uRot)*p; }
float groove(vec3 q){ // 5 mukhi: five meridian lines, pole to pole along the thread
  float a=atan(q.z,q.y)+.13*sin(q.x*5.+uSeed*9.); float k=6.2831853/5.; a=mod(a+uSeed*2.,k)-k*.5; return abs(a)*length(q.yz); }
float map(vec3 p){
  vec3 q=obj(p); float R=.80, d;
  if(uShape==1){
    float r=length(q*vec3(1.07,1.,1.)); d=r-R*.94;
    vec3 u=q/max(r,.001);
    vec2 c=cell(u*3.1+.35*vec3(fbm(u*6.),fbm(u*6.+9.),fbm(u*6.+4.))+uSeed*13.); float ridge=smoothstep(.0,.62,c.y-c.x); ridge=ridge*ridge*(3.-2.*ridge);
    float w=fbm(u*7.+uSeed*5.);
    float g=groove(q); float gg=smoothstep(.0,.13,g);
    d-= .115*ridge*gg + .07*(w-.5) + .018*(fbm(u*22.)-.5);
    d+= .075*(1.-smoothstep(.0,.055,g));
    float hole=length(q.yz); d=max(d,.10-hole-.02*w); d+= .10*smoothstep(.34,.05,hole);
    return d*.55;
  }
  if(uShape==2){ d=length(q*vec3(.94,1.10,1.10))-R; d+=.012*fbm(q*5.+uSeed*7.); }
  else if(uShape==3){ vec2 e=vec2(abs(q.x)-.20,length(q.yz)-.66); d=length(max(e,0.))-.16+min(max(e.x,e.y),0.); }
  else if(uShape==4){ float a=atan(q.z,q.y); d=length(q*vec3(1.05,1.,1.))-R*.86; float t=sin(a*4.+q.x*9.)*sin(a*4.-q.x*9.); d-=.075*t+.02*sin((a*9.+q.x*30.)); return d*.5; }
  else if(uShape==5){ vec3 s=q; s.yz*=1.+.38*(s.x+.1); d=length(s*vec3(.93,1.10,1.10))-R; d=d*.8; }
  else if(uShape==6){ float l=length(q.yz); float prof=.77*sqrt(max(0.,1.-pow(abs(q.x)/.79,2.15)))+.006*sin(q.x*46.)+.03*(fbm(q*3.+uSeed*11.)-.5); d=(l-prof)*.6; d=max(d,abs(q.x)-.72); }
  else if(uShape==7){ d=length(q)-R; vec3 u=normalize(q); float m=-1.; 
    for(int i=0;i<4;i++){ float fi=float(i); float la=-.95+fi*.633; for(int j=0;j<8;j++){ float an=(float(j)+.5*mod(fi,2.))*.7854; vec3 n=normalize(vec3(sin(la),cos(la)*cos(an),cos(la)*sin(an))); m=max(m,dot(q,n)); } } d=max(d,m-.755); }
  else d=length(q)-R;
  if(uSurf==8){ vec2 c=cell(q*5.+uSeed*9.); vec2 c2=cell(q*11.+uSeed*4.); d+=.07*(1.-smoothstep(.05,.42,c.x))+.03*(1.-smoothstep(.05,.45,c2.x)); d*=.6; }
  if(uSurf==1) d+=.004*fbm(q*vec3(3.,22.,22.));
  if(uSurf==6) d+=.03*fbm(q*4.+uSeed*3.);
  float hole=length(q.yz); d+= .06*smoothstep(.19,.04,hole);
  return d;
}
vec3 nrm(vec3 p){ vec2 e=vec2(.0022,0.); return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx))); }
// A dim shrine: one warm lamp high left, cool sky opposite, soft floor bounce.
vec3 env(vec3 d){ float up=d.y*.5+.5; vec3 c=mix(vec3(.10,.075,.06),vec3(.34,.35,.40),smoothstep(.2,1.,up));
  float w=smoothstep(.80,.97,dot(d,normalize(vec3(-.50,.72,.60)))); c+=w*vec3(3.4,2.9,2.3);
  float s=smoothstep(.90,.99,dot(d,normalize(vec3(.85,.25,.35)))); c+=s*vec3(.5,.62,.8); 
  c+=vec3(.42,.25,.12)*smoothstep(.1,-.9,d.y); return c; }
vec3 albedo(vec3 q,vec3 p){
  if(uSurf==4){ vec3 u=normalize(q); vec2 c=cell(u*3.1+.35*vec3(fbm(u*6.),fbm(u*6.+9.),fbm(u*6.+4.))+uSeed*13.); float ridge=smoothstep(.0,.62,c.y-c.x); float g=groove(q);
     vec3 a=mix(uB,uA,ridge*.8+.2*fbm(u*9.)); a=mix(uB*.45,a,smoothstep(.0,.08,g)); return mix(a,uC,.35*ridge*smoothstep(.5,.8,fbm(u*4.+uSeed))); }
  if(uSurf==1){ float g=fbm(vec3(q.x*1.6+uSeed*9.,length(q.yz+vec2(.9,.4))*uGrain,uSeed*7.)+.8*fbm(q*2.)); float f=fbm(q*vec3(5.,38.,38.)); return mix(mix(uB,uA,smoothstep(.25,.75,g)),uC,.35*smoothstep(.55,.8,f)); }
  if(uSurf==9){ float s=0.; vec2 c=cell(q*7.+uSeed*8.); s=1.-smoothstep(.10,.24,c.x); vec3 b=mix(uA,uB,fbm(q*3.+uSeed)*.7); return mix(b,uC,s*.85); }
  if(uSurf==7){ return mix(uB,uA,fbm(q*18.)); }
  if(uSurf==8) return mix(uB,uA,fbm(q*6.));
  if(uSurf==6) return mix(uB,uA,smoothstep(.3,.7,fbm(q*5.+uSeed*3.)))*(.85+.3*fbm(q*24.));
  float v=fbm(q*2.2+uSeed*9.+1.6*fbm(q*2.+uSeed)); vec3 a=mix(uB,uA,smoothstep(.3,.68,v));
  float vein=smoothstep(.035,.0,abs(fbm(q*3.+uSeed*5.)-.5)); return mix(a,uC,vein*uVein);
}
void main(){
  vec4 sum=vec4(0.);
  for(int sy=0;sy<2;sy++)for(int sx=0;sx<2;sx++){
    vec2 uv=((gl_FragCoord.xy+vec2(float(sx),float(sy))*.5)/uRes*2.-1.);
    vec3 ro=vec3(uv,3.),rd=vec3(0,0,-1); float t=1.6; bool hit=false;
    for(int i=0;i<110;i++){ float d=map(ro+rd*t); if(d<.0012){hit=true;break;} t+=d; if(t>4.3)break; }
    if(!hit) continue;
    vec3 p=ro+rd*t,n=nrm(p),q=obj(p),v=-rd; vec3 L=normalize(vec3(-.50,.72,.60));
    vec3 a=albedo(q,p); a*=a; // to linear
    float nl=max(dot(n,L),0.), wrap=max((dot(n,L)+.35)/1.35,0.);
    float ao=1.; for(int i=1;i<5;i++){ float h=.035*float(i); ao-=(h-map(p+n*h))*(1.6/float(i)); } ao=clamp(ao,.12,1.);
    float sh=1.; if(uShape==1||uSurf==8||uShape==4){ float s=.03; for(int i=0;i<14;i++){ float d=map(p+L*s); sh=min(sh,8.*d/s+.15); s+=clamp(d,.02,.08);} sh=clamp(sh,.25,1.); }
    float fr=.04+.96*pow(1.-max(dot(n,v),0.),5.); vec3 r=reflect(rd,n);
    vec3 amb=mix(vec3(.16,.10,.07),vec3(.40,.40,.44),n.y*.5+.5);
    vec3 col=a*(amb*ao+vec3(2.5,2.2,1.85)*nl*sh);
    float gl=uGloss; vec3 H=normalize(L+v);
    if(uSurf==2){ // light crosses the bead and pools on the far side; background shows inverted
      vec3 rf=refract(rd,n,1./1.54); vec3 q2=p+rf*1.35; float in1=fbm(obj(q2)*2.+uSeed*8.);
      float caus=pow(max(dot(normalize(q2),-L),0.),3.)*2.4; vec3 back=env(-refract(rf,-normalize(q2),1.2)+vec3(0,.001,0));
      col=a*(.30+.55*back+caus*vec3(1.2,1.1,.95)+.30*smoothstep(.45,.75,in1)); col*=mix(.55,1.,ao); gl=1.;
      col*=1.-.45*pow(1.-max(dot(n,v),0.),2.5);
    } else if(uSurf==3){ vec3 ir=.5+.5*cos(6.283*(dot(n,v)*1.1+vec3(0.,.33,.67))); col=a*(amb+vec3(1.55,1.4,1.25)*wrap)+a*ir*.10; }
    else if(uSurf==5){ col=a*(env(r)*1.15+.16)*mix(.32,1.,smoothstep(-.55,.25,r.y))+a*vec3(.5,.36,.2)*smoothstep(-.6,-1.,r.y); fr=0.; }
    else if(uSurf==7){ col=a*(amb*1.3*ao+vec3(1.9,1.7,1.45)*wrap*sh)+a*.25*pow(1.-max(dot(n,v),0.),2.); }
    else col+=a*vec3(.55,.32,.18)*max(wrap-nl,0.);
    col+=env(r)*fr*gl*ao; col+=gl*vec3(1.5,1.35,1.15)*pow(max(dot(n,H),0.),mix(18.,240.,gl))*sh;
    if(gl<.5) col+=gl*.35*vec3(1.,.9,.8)*pow(max(dot(n,H),0.),14.)*sh;
    float hole=length(q.yz); if(uShape!=1) col*=mix(.12,1.,smoothstep(.05,.13,hole)); else col*=mix(.2,1.,smoothstep(.10,.20,hole));
    col=col*(1.+col*.12)/(1.+col*.62); col=pow(max(col,0.),vec3(1./2.2));
    float al=mix(1.,uAlpha,pow(max(dot(n,v),0.),.6)*(1.-clamp(dot(col,vec3(.33))-.35,0.,1.))); sum+=vec4(col*al,al);
  }
  gl_FragColor=vec4(sum.rgb/4.,sum.a/4.); // premultiplied
}
