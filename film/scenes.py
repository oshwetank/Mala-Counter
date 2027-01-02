# v/bin/python scenes.py <scene> <ls|vt> <still t,t,..|range a b step> ; frames -> r/<scene>-<fmt>/
import sys,time,math,os,random,json; sys.path.insert(0,'/home/user/film')
from set import *
name,fmt,*rest=sys.argv[1:]; still=rest[0]=='still'
W,H=((1920,1080) if fmt=='ls' else (864,1536)); 
if still: W,H=W*6//10,H*6//10
s=reset(W,H,6); quick(s,int(os.environ.get('SPP',6))); R=random.Random(7); V=fmt=='vt'
WARM=(1,.72,.46); COOL=(.55,.68,1); GOLD=(1,.55,.25)
TH,_,_=mat('thread',lin('#a3180f'),.7); _kn=sphere(); _kn.materials.append(TH)
def rmeshes(n=3):
    m=rmat(); L=[rud(i*.37+.1) for i in range(n)]
    for a in L: a.materials.append(m)
    return L
def put(me,loc,s=1,rot=(0,0,0),parent=None):
    o=add(me,loc,s,rot); 
    if parent: o.parent=parent
    return o
def strand(ms,n,y=0,z=.96,r=1,gap=1.99,rot90=False,thread=True,x0=0):
    root=D.objects.new('strand',None); bpy.context.collection.objects.link(root); L=[]
    for i in range(-n,n+1):
        x=x0+i*gap*r; L.append(put(ms[i%len(ms)],(x,y,z),r,(i*1.3,0,0) if not rot90 else (i*1.3,math.pi/2,0),root))
        if thread: put(_kn,(x+gap*r/2,y,z),(.12*r,.2*r,.2*r),(0,0,0),root)
    return root,L
def loop_pts(a,b,n,wob=.0,seed=1,ph=0):
    t=np.linspace(0,2*np.pi,2000); rr=1+wob*np.sin(3*t+seed)+wob*.6*np.sin(5*t+seed*2); p=np.stack([a*rr*np.cos(t+ph),b*rr*np.sin(t+ph)],-1); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; k=np.linspace(0,d[-1],n+1)[:-1]; return np.stack([np.interp(k,d,p[:,0]),np.interp(k,d,p[:,1])],-1),d[-1]
def tassel(loc,ang,sc=1,col='#8e1610',n=170):
    m=D.materials.get('tas') or mat('tas',lin(col),.75,Sheen_Weight=.6)[0]; cu=D.curves.new('tas','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.022*sc; cu.bevel_resolution=1; cu.resolution_u=4
    dx,dy=math.cos(ang),math.sin(ang)
    for i in range(n):
        sp=cu.splines.new('BEZIER'); sp.bezier_points.add(2); u=R.gauss(0,1); v=R.random(); L=(5.2+R.uniform(-.5,.4))*sc
        for j,bp in enumerate(sp.bezier_points):
            f=j/2; w=(.16+.62*f**.8)*sc; x=f*L; y=max(-1.6,min(1.6,u))*w*.8+math.sin(i+f*3)*.08*sc; z=(.42*(1-f)**1.5+.05+v*(.5-.3*f))*sc
            bp.co=(loc[0]+dx*x-dy*y,loc[1]+dy*x+dx*y,z); bp.handle_left_type=bp.handle_right_type='AUTO'
    o=D.objects.new('tas',cu); bpy.context.collection.objects.link(o); cu.materials.append(m)
    g=D.materials.get('gold') or mat('gold',lin('#d9a441'),.22,1)[0]
    bpy.ops.mesh.primitive_torus_add(major_radius=.34*sc,minor_radius=.09*sc,location=(loc[0]+dx*.55*sc,loc[1]+dy*.55*sc,.42*sc),rotation=(0,math.pi/2,ang)); bpy.context.object.data.materials.append(g); bpy.context.object.data.shade_smooth()
def mala(ms,a,b,r,c=(0,0),wob=.02,ph=-math.pi/2,tas=True,seed=1,n=108,zt=0):
    P,L=loop_pts(a,b,n+1,wob,seed,ph); r=L/(n+1)/2*1.0; out=[]
    for i,(x,y) in enumerate(P):
        x2,y2=P[(i+1)%len(P)]; x1,y1=P[i-1]; an=math.atan2(y2-y1,x2-x1); q=r*(1.0 if i else 1.55); out.append(put(ms[i%len(ms)],(c[0]+x,c[1]+y,q*.97+zt),q,(i*1.3,0,an)))
    if tas: tassel((c[0]+P[0][0],c[1]+P[0][1]-r*1.5),-math.pi/2+.12,r*1.45)
    return out,r
def lathe(prof,seg=64,m=None,loc=(0,0,0),s=1):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg; v+=[(p[0]*math.cos(a),p[0]*math.sin(a),p[1]) for p in prof]
    for i in range(seg):
        for j in range(n-1): a=i*n+j;b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1))
    me=D.meshes.new('l'); me.from_pydata(v,[],f); me.shade_smooth(); return add(me,loc,s,(0,0,0),m)
FL=[]
def diya(loc,sc=1,power=260):
    m=D.materials.get('clay') or mat('clay',lin('#a3522b'),.6)[0]; br=D.materials.get('brass') or mat('brass',lin('#c98f35'),.2,1)[0]
    lathe([(0,0),(.9,0),(1.0,.08),(.95,.16),(1.5,.55),(1.95,.95),(2.0,1.02),(1.92,1.04),(1.4,.66),(.6,.42),(0,.4)],64,br,loc,sc)
    oil,_,_=mat('oil',lin('#5a2c08'),.05); lathe([(0,.72),(1.45,.72)],48,oil,loc,sc)
    fm=D.materials.new('flame'); fm.use_nodes=True; nt=fm.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); link(nt,tc.outputs['Object'],sx.inputs[0]); r=ramp(nt,[(0,(.05,.10,.5,1)),(.18,(1,.34,.05,1)),(.5,(1,.62,.2,1)),(1,(1,.42,.08,1))],sx.outputs[2]); link(nt,r.outputs[0],e.inputs[0]); e.inputs[1].default_value=7; link(nt,e.outputs[0],o.inputs[0])
    prof=[(0,0),(.16,.06),(.27,.22),(.29,.38),(.22,.6),(.11,.82),(.03,.96),(0,1)]; f=lathe(prof,24,fm,(loc[0],loc[1]-1.1*sc,loc[2]+.85*sc),(sc*.7,sc*.7,sc*1.35))
    l=D.lights.new('fl','POINT'); l.energy=power; l.color=(1,.52,.2); l.shadow_soft_size=.35*sc; lo=D.objects.new('fl',l); bpy.context.collection.objects.link(lo); lo.location=(loc[0],loc[1]-1.1*sc,loc[2]+1.6*sc); f.visible_shadow=False; FL.append((f,l,power,sc,f.location.copy()))
def flicker(fr):
    for k,(f,l,p,sc,b) in enumerate(FL):
        a=math.sin(fr*.31+k)+.6*math.sin(fr*.73+2*k)+.4*math.sin(fr*1.21); l.energy=p*(1+.055*a); f.scale=(sc*.7*(1-.02*a),sc*.7*(1-.02*a),sc*1.35*(1+.05*a)); f.rotation_euler=(.03*math.sin(fr*.23),.05*math.sin(fr*.19+1),0)
def marigold(loc,sc=1,col='#e8760c',rot=0):
    m=D.materials.get(col) or mat(col,lin(col),.6,Subsurface_Weight=.25,Subsurface_Scale=.1,Sheen_Weight=.3)[0]; v=[];f=[]
    for ring in range(9):
        q=ring/8; n=int(20-13*q); rad=1.15*(1-q)**.8+.08; z0=.18+.85*q**.8
        for i in range(n):
            a=2*math.pi*(i+.5*(ring%2))/n+R.uniform(-.1,.1)+rot; w=.30*(1-.45*q); L=.55*(1-.35*q); up=.35+1.1*q+R.uniform(-.15,.15); b=len(v)
            for iu in range(4):
                for iv in range(5):
                    u=iu/3; t=(iv/4-.5)*2; r=rad*.55+L*u*math.cos(up*u); z=z0+L*u*math.sin(up*u)*1.1+.06*math.sin(t*5+i)*u-.10*t*t*u; y=t*w*(.45+.75*u-.35*u**4); v.append((r*math.cos(a)-y*math.sin(a),r*math.sin(a)+y*math.cos(a),z))
            for iu in range(3):
                for iv in range(4): k=b+iu*5+iv; f.append((k,k+1,k+6,k+5))
    me=D.meshes.new('mg'); me.from_pydata(v,[],f); me.shade_smooth(); return add(me,loc,sc,(R.uniform(-.1,.1),R.uniform(-.1,.1),0),m)
def petals(n,area_,col='#e8760c',avoid=None,sc=.55):
    m=D.materials.get(col) or mat(col,lin(col),.6,Subsurface_Weight=.25,Subsurface_Scale=.1)[0]; v=[];f=[]
    for iu in range(6):
        for iv in range(5): u=iu/5;t=(iv/4-.5)*2; v.append((u*1.5,t*.5*math.sin(math.pi*(.12+.75*u))**.7,.28*u*u+.22*t*t*.6+.05*math.sin(6*u+t)))
    for iu in range(5):
        for iv in range(4): k=iu*5+iv; f.append((k,k+1,k+6,k+5))
    me=D.meshes.new('pt'); me.from_pydata(v,[],f); me.shade_smooth(); me.materials.append(m); i=0
    while i<n:
        x,y=R.uniform(*area_[:2]),R.uniform(*area_[2:])
        if avoid and avoid(x,y): continue
        add(me,(x,y,.03),sc*R.uniform(.7,1.2),(R.uniform(-.1,.1),R.uniform(-.1,.1),R.uniform(0,6.28))); i+=1
def lerp(a,b,t): return a+(b-a)*t
def L3(a,b,t): return tuple(lerp(x,y,t) for x,y in zip(a,b))
def bez(ps,t):
    ps=[Vector(p) for p in ps]
    while len(ps)>1: ps=[a.lerp(b,t) for a,b in zip(ps,ps[1:])]
    return ps[0]
bg=D.worlds['w'].node_tree.nodes['Background']; bg.inputs[0].default_value=(.0035,.0022,.0018,1)
c=camera(85,2); dof=c.data.dof; META={}
PH=None
def phone_black():
    global PH; root,sc,m,keys=phone('/home/user/film/black.png'); nt=m.node_tree; nt.nodes['em'].inputs[1].default_value=0; PH=(root,sc,keys); return root,sc,m,keys
def glow(root,z=.6,p=60):   # the screen's light on the things around it
    l=area((0,0,z),(0,0,z+5),6,p,(.95,.9,1),13,'glow'); l.parent=root; l.visible_camera=False; l.visible_glossy=False; return l.data
def corners(sc):
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); return [[v.x,1-v.y,v.z] for v in (wv(s,c,sc.matrix_world@Vector((x*6.72/2,y*14.56/2,0))) for x,y in((-1,1),(1,1),(1,-1),(-1,-1)))]
if not os.path.exists('/home/user/film/black.png'):
    im=D.images.new('k',8,8); im.filepath_raw='/home/user/film/black.png'; im.file_format='PNG'; im.pixels[:]=[0,0,0,1]*64; im.save()

def bead_():      # one bead out of the dark; the light crosses it
    ms=rmeshes(3); fast_table(); rt,L=strand(ms,5); D.objects.remove(L[5]) ; hero=put(ms[1],(0,0,.96),1,(.4,0,0))
    k=area((-6,-3.5,5.2),(0,0,1),1.4,0,WARM); area((3,-9,4.5),(0,0,1),4,150,WARM); rim=area((3.5,6,3.6),(0,0,1.1),2.4,0,GOLD,.5); co_=area((7,-1,3),(0,0,1),1.2,60,COOL)
    def f(t,fr):
        e=ease(t*1.5); rim.data.energy=560*ease(t*2.6); k.data.energy=900*ease((t-.16)*1.9); k.location=L3((-7,1.5,4),(-4,-5,5.6),e); k.rotation_euler=(Vector((0,0,1))-k.location).to_track_quat('-Z','Y').to_euler()
        d=lerp(1,.74,soft(t)); z=1.9 if V else 1; aim(c,(1.9*d*z,-11.2*d*z,2.5*d+.4),(.55*(1-t) if not V else 0,0,1.0 if not V else 1.25),(0,-.95,1.15)); dof.aperture_fstop=.34; hero.rotation_euler.x=.4+.25*t
    return f,6
def track():      # along the thread; one bead passes, as a thumb would draw it
    ms=rmeshes(3); fast_table(); rt,L=strand(ms,13)
    area((-5,-4,7),(0,0,1),2,900,WARM,8); area((3,-10,5),(0,0,1),4,520,(1,.8,.58)); area((0,7,2.4),(0,0,1.2),12,900,GOLD,.5); area((9,-3,3),(0,0,1),2,160,COOL); diya((3,11,0),1.6,420); diya((-9,13,0),1.5,350); petals(14,(-9,9,2.5,8))
    def f(t,fr):
        q=t*3.0; n=math.floor(q); u=q-n; rt.location.x=-1.99*(n+ease(min(1,u/.55))); flicker(fr); x=lerp(-1.2,1.0,soft(t)); z=1.75 if V else 1
        aim(c,(x+3.6*z,-8.2*z,lerp(1.55,2.5,t)*(1.25 if V else 1)),(x-.2,0,1.05 if not V else 1.5),(x-.1,-.95,1.15)); dof.aperture_fstop=.3
    return f,6
def crane():      # the whole mala by lamplight, the camera comes down to the head bead
    ms=rmeshes(4); fast_table(size=90); mala(ms,11.5,8,.5,(0,1)); diya((-1,2.2,0),1.45,1100); marigold((4.6,3.4,0),1.2); marigold((6.2,1.7,0),.9,'#f2a516'); marigold((-6,2.6,0),1.05,'#f2a516'); petals(46,(-17,17,-12,16),avoid=lambda x,y:abs(math.hypot(x/11.5,(y-1)/8)-1)<.13); petals(18,(-15,15,-10,14),'#b3201a',lambda x,y:abs(math.hypot(x/11.5,(y-1)/8)-1)<.13)
    area((-14,6,16),(0,0,0),7,3000,WARM); area((4,-22,12),(0,-5,0),7,1900,(1,.8,.6)); area((16,4,9),(0,0,0),5,700,COOL); area((0,26,7),(0,0,0),16,2200,GOLD,2)
    def f(t,fr):
        flicker(fr); u=soft(t)
        if V: p=bez([(7,-30,42),(3,-33,26),(1.2,-29,12)],u); to=L3((0,0,0),(0,-3,1.5),u)
        else: p=bez([(8,-17,36),(5,-25,19),(1.5,-22,5.6)],u); to=L3((0,.8,0),(0,-3.2,1.2),u)
        c.data.lens=lerp(50,62,u); aim(c,p,to,L3((0,-3,0),(0,-7.3,.8),u),roll=lerp(-.10,0,u)); dof.aperture_fstop=.28
    return f,7
def rows():       # many materials, side by side
    fast_table(('#1a0d07','#3b2012','#5d3720')); rm_=rmeshes(3); K=[rm_]+[[bead(k,i*.3+.1) for i in range(3)] for k in('tulsi','agate','moti','olive','rakta')]; y0=[0,2.5,5,7.5,10,12.5]; S=[]
    for i,(m,y) in enumerate(zip(K,y0)): S.append(strand(m,11,y-5,.96,1,1.99,i!=0 and True,i!=2)[0])
    area((-8,-8,10),(0,0,0),4,1900,WARM); area((3,15,6),(0,2,0),14,2400,GOLD,1.2); area((13,-4,5),(0,0,1),3,420,COOL)
    def f(t,fr):
        u=soft(t)
        for i,r in enumerate(S): r.location.x=(1 if i%2 else -1)*lerp(-1.2,1.2,t)
        p=bez([(-7,-12.5,3.6),(-1,-13.5,5.6),(6.5,-9.5,8.2)],u); 
        if V: p=p*1.35
        fy=lerp(-5.6,4.5,ease(t)); aim(c,p,(lerp(-1,.8,u),lerp(-3.4,1.2,u),.9),(lerp(-1,.8,u),fy,1.5)); c.data.lens=70; dof.aperture_fstop=.3
    return f,7
def solo(k,tcol):   # one strand of another faith's beads
    def g():
        ms=[bead(k,i*.3+.1) for i in range(3)]; fast_table(('#0b0908','#1d1713','#33281f')); TH.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(tcol); rt,L=strand(ms,13,rot90=True)
        area((-5,-4,7),(0,0,1),2,640,(1,.86,.7),8); area((0,7,2.6),(0,0,1.2),12,700,(1,.78,.55),.6); area((9,-3,3),(0,0,1),2,220,COOL)
        def f(t,fr):
            q=t*2; n=math.floor(q); u=q-n; rt.location.x=1.99*(n+ease(min(1,u/.6))); x=lerp(1.2,-1.0,soft(t)); z=1.75 if V else 1; aim(c,(x-3.8*z,-8.6*z,lerp(2.6,1.7,t)),(x+.1,0,1.05),(x+.1,-.95,1.15)); dof.aperture_fstop=.3
        return f,4
    return g
def reveal():     # the phone among the beads; the screen wakes as the camera comes round
    ms=rmeshes(4); fast_table(size=90); root,sc,m,keys=phone_black(); root.location=(0,0,.42); mala(ms,8.6,12.4,.5,(0,0),.025,-math.pi/2+.5); diya((-8.5,15,0),1.9,1100); diya((9.5,17,0),1.5,700); marigold((12.5,6,0),1.5); petals(30,(-16,16,-14,16),avoid=lambda x,y:abs(math.hypot(x/8.6,y/12.4)-1)<.15 or (abs(x)<4.4 and abs(y)<8.4))
    k=area((-13,4,14),(0,0,0),6,1700,WARM); area((3,-26,16),(0,-4,0),7,1300,(1,.8,.6)); area((14,10,9),(0,0,0),5,700,COOL); area((0,24,7),(0,0,0),18,1600,GOLD,1.5); gl=glow(root,.7,0)
    def f(t,fr):
        flicker(fr); u=ease(t*1.05); on=ease((t-.20)*5); gl.energy=110*on; META['on']=on
        p=bez([(-13,-17,3.2),(-10,-27,11),(-3,-24,33)],u) if not V else bez([(-15,-22,5),(-9,-33,16),(-2,-23,38)],u); aim(c,p,L3((-1.5,-3,.8),(0,-.1,.4),u),L3((-3,-6.5,.8),(0,-2,.8),u),roll=lerp(.06,0,u)); c.data.lens=lerp(70,(62 if not V else 70),u); dof.aperture_fstop=lerp(.4,1.6,u)
    return f,7
def close():      # over the glass, low and near
    ms=rmeshes(3); fast_table(size=90); root,sc,m,keys=phone_black(); root.location=(0,0,.42); mala(ms,8.6,12.4,.5,(0,0),.025,-math.pi/2+.5); diya((7.5,15,0),1.9,900); area((-13,4,14),(0,0,0),6,1700,WARM); area((14,-4,10),(0,-4,0),5,700,(1,.8,.6)); area((0,24,7),(0,0,0),18,1500,GOLD,1.5); gl=glow(root,.7,100)
    def f(t,fr):
        flicker(fr); u=soft(t); META['on']=1; z=1 if not V else 1.22
        p=bez([(10*z,-19*z,12*z),(4*z,-22*z,15*z),(-4.5*z,-20*z,18*z)],u); aim(c,p,L3((.3,-2.2,.4),(0,-1.5,.4),u),(0,-3.0,.6),roll=lerp(-.07,.03,u)); c.data.lens=66; dof.aperture_fstop=1.5
    return f,7
def key():        # the side of the phone in the dark: the volume key goes down
    fast_table(size=90); root,sc,m,keys=phone_black(); root.rotation_euler=(0,-math.pi/2+.30,0); root.location=(0,0,3.3); ms=rmeshes(3); mala(ms,9.5,6.5,.5,(2,9),.03); area((-3,-6,13),(0,2,6),2.2,2600,WARM,10); area((3,2,16),(0,2,6.8),3,900,(1,.85,.7),9); area((9,9,8),(0,0,6),3,1500,COOL); area((-10,12,9),(0,9,0),5,2200,GOLD); x0=[k.location.x for k in keys]
    def f(t,fr):
        u=soft(t); pr=0
        for a in(.22,.50,.78): pr=max(pr,math.exp(-((t-a)/.035)**2))
        keys[0].location.x=x0[0]-.13*pr; META['press']=pr; META['on']=0
        z=1 if not V else 1.35; aim(c,L3((5.5*z,-7.5*z,11.5*z),(3.6*z,-6.2*z,10.8*z),u),L3((0,2.0,6.2),(0,2.9,6.4),u),(0,2.6,6.9)); c.data.lens=72; dof.aperture_fstop=.55
    return f,5
def head():       # the head bead and its tassel; light rises as the round completes
    ms=rmeshes(4); fast_table(size=90); mala(ms,13.5,10,.5,(0,10.5)); diya((-4.5,7,0),1.5,700); diya((6.5,12,0),1.5,500); petals(16,(-10,10,2.5,9)); k=area((-5,-9,8),(0,0,.6),2.4,300,WARM); r=area((0,12,4),(0,0,.8),9,300,GOLD,1)
    def f(t,fr):
        flicker(fr); u=soft(t); g=ease((t-.25)*2.2); k.data.energy=520+760*g; r.data.energy=250+1500*g; z=1 if not V else 1.5
        aim(c,bez([(5.5*z,-10*z,2.4*z),(2.5*z,-10.5*z,3.8*z),(.6*z,-9.6*z,5.4*z)],u),L3((0,-.2,.8),(0,-1.2,.5),u),(0,-.1,1.1)); c.data.lens=80; dof.aperture_fstop=.34
    return f,5
def end():        # from above: the round closes and leaves room for the name
    ms=rmeshes(4); fast_table(size=120); a,b=(13.4,7.5) if not V else (7.2,11.2); M,r=mala(ms,a,b,.5,(0,0),.0); pos=[(o.location.copy(),o.rotation_euler.copy()) for o in M]; n=len(M); TT=[(o,o.location.copy()) for o in (D.objects['tas'],bpy.context.object)]
    diya((-14.6,7.6,0) if not V else (-6.4,15.5,0),1.25,520); diya((14.6,7.6,0) if not V else (6.4,15.5,0),1.25,520); petals(34,(-20,20,-13,13) if not V else (-11,11,-19,19),avoid=lambda x,y:math.hypot(x/a,y/b)<1.13)
    area((-13,9,20),(0,0,0),9,5200,WARM); area((2,-20,16),(0,-4,0),8,2600,(1,.8,.6)); area((16,-2,14),(0,0,0),7,700,COOL)
    def f(t,fr):
        flicker(fr)
        for i,o in enumerate(M):
            p,q=pos[i]; d=min(i,n-i)/(n/2); u=ease((t-.02-.34*(1-d))*3.2); k=1-u; o.location=(p.x*(1+.55*k),p.y*(1+.55*k),p.z+7*k*k); o.rotation_euler=(q.x+3*k,q.y,q.z+1.2*k)
        k=1-ease((t-.36)*3.2)
        for o,q in TT: o.location=(q.x*(1+.55*k),q.y+pos[0][0].y*.55*k,q.z+7*k*k)
        h=lerp(46,41,ease(t*1.0)) if not V else lerp(60,54,ease(t)); aim(c,(0,-7 if not V else -9,h),(0,.3,0),(0,0,.5)); c.data.lens=50; dof.aperture_fstop=1.2
    return f,7
SC=dict(bead=bead_,track=track,crane=crane,rows=rows,agate=solo('agate','#1b1b1b'),olive=solo('olive','#6d4320'),reveal=reveal,close=close,key=key,head=head,end=end)
f,sec=SC[name](); N=sec*24; out=f'/home/user/film/r/{name}-{fmt}'; os.makedirs(out,exist_ok=True)
frames=[int(float(x)*(N-1)) for x in rest[1].split(',')] if still else list(range(0,N+1,int(os.environ.get("STEP",2))))
if V and not still: frames=[x for x in frames if x<=dict(track=144,close=100,key=76,head=104).get(name,999)]
if not still and PH:   # the screen's corners for every one of the 24 frames, for the live picture laid on later
    M_=[]
    for fr in range(N+1): f(fr/N,fr); M_.append(dict(c=corners(PH[1]),**{k:float(v) for k,v in META.items()}))
    json.dump(M_,open(out+'/track.json','w'))
if still and PH: json.dump([(f(fr/N,fr),dict(c=corners(PH[1]),**{k:float(v) for k,v in META.items()}))[1] for fr in frames],open(out+'/strack.json','w'))
frames=[x for x in frames if x>=int(os.environ.get('FROM',0))]
for fr in frames:
    p=f'{out}/{"s" if still else ""}{fr:04d}.png'
    if not still and os.path.exists(p): continue
    t=time.time(); f(fr/N,fr); s.cycles.seed=fr; s.render.filepath=p+'.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(p+'.tmp.png',p); print('T',name,fr,round(time.time()-t,1),flush=True)
