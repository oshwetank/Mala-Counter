import bpy,numpy as np,math,random
from mathutils import Vector,Euler
D=bpy.data
def lin(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def reset(w=1920,h=1080,spp=20,fps=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.06; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=4; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.fps=fps; s.render.use_persistent_data=True; s.view_settings.view_transform='AgX'; 
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    s.render.image_settings.file_format='PNG'; s.render.image_settings.compression=30
    W=D.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.012,.010,.011,1); W.node_tree.nodes['Background'].inputs[1].default_value=1
    return s
def mat(name,base=(.5,.5,.5,1),rough=.5,metal=0,**k):
    m=D.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=base; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def link(nt,a,b): nt.links.new(a,b)
def noise(nt,scale,detail=6,vec=None,dist=0):
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Distortion'].default_value=dist
    if vec: link(nt,vec,n.inputs['Vector'])
    return n
def ramp(nt,stops,fac):
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for x,(p,c) in zip(e,stops): x.position=p; x.color=c if len(c)==4 else lin(c)
    link(nt,fac,r.inputs[0]); return r
def bump(nt,b,h,strength,dist=.01):
    n=nt.nodes.new('ShaderNodeBump'); n.inputs['Strength'].default_value=strength; n.inputs['Distance'].default_value=dist; link(nt,h,n.inputs['Height']); link(nt,n.outputs[0],b.inputs['Normal'])
def objc(nt,sx=1,sy=1,sz=1):
    t=nt.nodes.new('ShaderNodeTexCoord'); m=nt.nodes.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=(sx,sy,sz); link(nt,t.outputs['Object'],m.inputs[0])
    i=nt.nodes.new('ShaderNodeObjectInfo'); mm=nt.nodes.new('ShaderNodeVectorMath'); mm.operation='MULTIPLY_ADD'; link(nt,i.outputs['Random'],mm.inputs[0]); mm.inputs[1].default_value=(37,23,11); link(nt,m.outputs[0],mm.inputs[2]); return mm.outputs[0]
# ---------- rudraksha: displaced sphere, five faces, tubercles
def _h(p): 
    q=np.sin((p*np.array([127.1,311.7,74.7])).sum(-1)); return (q*43758.5453)%1
def _h3(p): return np.stack([_h(p),_h(p+31.7),_h(p+57.3)],-1)
def _ns(x):
    i=np.floor(x); f=x-i; f=f*f*(3-2*f); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): r=r+_h(i+np.array([a,b,c]))*(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
    return r
def fbm(x,o=5):
    s=0;a=.5
    for _ in range(o): s=s+a*_ns(x); x=x*2.03+7.1; a*=.5
    return s
def cell(x):
    n=np.floor(x); f=x-n; d1=np.full(x.shape[0],9.); d2=d1.copy()
    for i in(-1,0,1):
        for j in(-1,0,1):
            for k in(-1,0,1):
                g=np.array([i,j,k]); r=g+_h3(n+g)-f; q=(r*r).sum(-1); m=q<d1; d2=np.where(m,d1,np.minimum(d2,q)); d1=np.where(m,q,d1)
    return np.sqrt(d1),np.sqrt(d2)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def rudraksha_mesh(seed,sub=6):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub+1,radius=1); o=bpy.context.object; me=o.data; n=len(me.vertices); v=np.empty(n*3,np.float32); me.vertices.foreach_get('co',v); u=v.reshape(-1,3).astype(float); u/=np.linalg.norm(u,axis=1)[:,None]
    w=np.stack([fbm(u*6),fbm(u*6+9),fbm(u*6+4)],-1); a,b=cell(u*3.4+.4*w+seed*13.); r=ss(0,.6,b-a); r=r*r*(3-2*r)
    ang=np.arctan2(u[:,2],u[:,1])+.13*np.sin(u[:,0]*5+seed*9); k=2*np.pi/5; an=(ang+seed*2)%k-k/2; g=np.abs(an)*np.linalg.norm(u[:,1:],axis=1); gg=ss(0,.16,g)
    R=.92+.17*r*gg+.10*(fbm(u*7+seed*5)-.5)+.035*(fbm(u*24)-.5)-.10*(1-ss(0,.06,g)); ax=np.linalg.norm(u[:,1:],axis=1); R=R-.34*ss(.34,.05,ax)
    p=u*R[:,None]*np.array([.94,1,1]); me.vertices.foreach_set('co',p.astype(np.float32).ravel())
    at=me.attributes.new('ridge','FLOAT','POINT'); at.data.foreach_set('value',(r*gg*.85+.15*gg).astype(np.float32)); me.shade_smooth(); me.update(); D.objects.remove(o); return me
def rud_mat():
    m,nt,b=mat('rud',rough=.52); at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='ridge'; oc=objc(nt); n=noise(nt,5,6,oc)
    mx=nt.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY_ADD'; link(nt,n.outputs[0],mx.inputs[0]); mx.inputs[1].default_value=.35; link(nt,at.outputs['Fac'],mx.inputs[2])
    r=ramp(nt,[(0,'#1d0903'),(.35,'#4a1c0c'),(.75,'#8d4524'),(1,'#c07a48')],mx.outputs[0]); link(nt,r.outputs[0],b.inputs['Base Color']); b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.3; f=noise(nt,60,4,oc); bump(nt,b,f.outputs[0],.35,.02); return m
def wood_mat(name,a,b_,c,rough=.3,grain=10,coat=.3):
    m,nt,b=mat(name,rough=rough); oc=objc(nt,1.5,grain,grain); n=noise(nt,1.2,8,oc,1.2); r=ramp(nt,[(.25,c),(.5,b_),(.75,a)],n.outputs[0]); link(nt,r.outputs[0],b.inputs['Base Color']); b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15; bump(nt,b,n.outputs[0],.15,.01); return m
def stone_mat(name,a,b_,c,rough=.12,sub=0):
    m,nt,b=mat(name,rough=rough); oc=objc(nt); n=noise(nt,1.6,8,oc,2.2); r=ramp(nt,[(.3,b_),(.55,a),(.72,c)],n.outputs[0]); link(nt,r.outputs[0],b.inputs['Base Color']); b.inputs['Coat Weight'].default_value=.6; b.inputs['Coat Roughness'].default_value=.05; b.inputs['Subsurface Weight'].default_value=sub; b.inputs['Subsurface Radius'].default_value=(.3,.15,.08); return m
def pearl_mat():
    m,nt,b=mat('pearl',lin('#f3e8d6'),.2); b.inputs['Coat Weight'].default_value=.8; b.inputs['Coat Roughness'].default_value=.08; b.inputs['Sheen Weight'].default_value=.3; b.inputs['Subsurface Weight'].default_value=.3; b.inputs['Subsurface Radius'].default_value=(.3,.25,.2); return m
def glass_mat(name,c,rough=.03):
    m,nt,b=mat(name,lin(c),rough); b.inputs['Transmission Weight'].default_value=1; b.inputs['IOR'].default_value=1.52; return m
def area(loc,to,size,power,col=(1,.82,.62),sy=None,name='a'):
    l=D.lights.new(name,'AREA'); l.energy=power; l.size=size; l.color=col
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=D.objects.new(name,l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def add(me,loc=(0,0,0),s=1,rot=(0,0,0),m=None,name='o'):
    o=D.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc; o.scale=(s,s,s) if not hasattr(s,'__len__') else s; o.rotation_euler=rot
    if m and not me.materials: me.materials.append(m)
    return o
def sphere():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48); o=bpy.context.object; me=o.data; me.shade_smooth(); D.objects.remove(o); return me
def table(kind='wood',size=60):
    bpy.ops.mesh.primitive_plane_add(size=size); o=bpy.context.object
    if kind=='wood':
        m,nt,b=mat('table',rough=.34); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.25,2.2,1); link(nt,tc.outputs['Object'],mp.inputs[0]); n=noise(nt,1.4,9,mp.outputs[0],.9); r=ramp(nt,[(.25,'#0d0604'),(.5,'#23110a'),(.8,'#3c1f11')],n.outputs[0]); link(nt,r.outputs[0],b.inputs['Base Color']); f=noise(nt,22,6,mp.outputs[0]); bump(nt,b,f.outputs[0],.18,.03); b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.22
    else:
        m,nt,b=mat('table',lin(kind),.38)
    o.data.materials.append(m); return o
def camera(lens=85,f=2.0):
    c=D.cameras.new('c'); c.lens=lens; c.dof.use_dof=True; c.dof.aperture_fstop=f; c.sensor_width=36; o=D.objects.new('cam',c); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def aim(cam,loc,to,focus=None,roll=0):
    cam.location=loc; q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y'); e=q.to_matrix().to_4x4()
    if roll: 
        from mathutils import Matrix; e=e@Matrix.Rotation(roll,4,'Z')
    cam.rotation_euler=e.to_euler(); cam.data.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
def ease(t): t=min(1,max(0,t)); return t*t*t*(t*(6*t-15)+10)
def soft(t): t=min(1,max(0,t)); return t-.06*math.sin(2*math.pi*t)   # nearly linear, gently settling
# ---------- phone: 7.2 x 15.2 x 0.8 units (cm), front faces +Z, origin in the middle
def phone(first_image):
    from math import pi
    def slab(w,h,d,r,name,b=.12):
        pts=[]
        for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
            for i in range(17): a=math.radians(a0+i*90/16); pts.append((cx+r*math.cos(a),cy+r*math.sin(a),0))
        me=D.meshes.new(name); me.from_pydata(pts,[],[list(range(len(pts)))]); o=D.objects.new(name,me); bpy.context.collection.objects.link(o); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=d; s.offset=0
        if b: v=o.modifiers.new('b','BEVEL'); v.width=b; v.segments=5; v.limit_method='ANGLE'; v.angle_limit=.9
        for p in me.polygons: p.use_smooth=False
        return o
    root=D.objects.new('phone',None); bpy.context.collection.objects.link(root)
    body=slab(7.2,15.2,.82,1.05,'body',.2); mt,_,_=mat('ti',lin('#3a3431'),.28,1); body.data.materials.append(mt); body.parent=root
    gl=slab(6.98,14.98,.06,.95,'glass',.02); g,_,gb=mat('blk',(.004,.004,.005,1),.05); gl.data.materials.append(g); gl.location.z=.40; gl.parent=root
    # screen 6.75 x 14.62 (9:19.5)
    w,h,r=6.72,14.56,.82; pts=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(17): a=math.radians(a0+i*90/16); pts.append((cx+r*math.cos(a),cy+r*math.sin(a),0))
    me=D.meshes.new('scr'); me.from_pydata(pts,[],[list(range(len(pts)))]); uv=me.uv_layers.new(name='u'); 
    for l in me.loops: p=pts[l.vertex_index]; uv.data[l.index].uv=(p[0]/w+.5,p[1]/h+.5)
    sc=D.objects.new('scr',me); bpy.context.collection.objects.link(sc); sc.parent=root; sc.location.z=.4325
    m=D.materials.new('scr'); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.name='em'; em.inputs[1].default_value=1.0; im=nt.nodes.new('ShaderNodeTexImage'); im.name='im'; im.image=D.images.load(first_image); gls=nt.nodes.new('ShaderNodeBsdfGlossy'); gls.inputs['Roughness'].default_value=.04; fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.45; mix=nt.nodes.new('ShaderNodeMixShader')
    link(nt,im.outputs[0],em.inputs[0]); link(nt,fr.outputs[0],mix.inputs[0]); link(nt,em.outputs[0],mix.inputs[1]); link(nt,gls.outputs[0],mix.inputs[2]); link(nt,mix.outputs[0],out.inputs[0]); me.materials.append(m)
    keys=[]
    for y,l in((3.6,1.9),(1.3,1.9)):   # volume up, volume down: right side
        k=slab(.34,l,.16,.15,'key',.05); k.data.materials.append(mt); k.rotation_euler=(0,pi/2,0); k.location=(3.64,y,0); k.parent=root; keys.append(k)
    return root,sc,m,keys
def screen(m,path):
    i=m.node_tree.nodes['im']; old=i.image; i.image=D.images.load(path,check_existing=True)
# ---------- fast versions: colour baked into the mesh, table into a picture
def _lin(h): return np.array(lin(h)[:3])
def _ramp(x,stops):
    xs=[a for a,_ in stops]; cs=np.stack([_lin(c) for _,c in stops]); return np.stack([np.interp(x,xs,cs[:,i]) for i in range(3)],-1)
def setcol(me,c):
    a=me.attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([c,np.ones((len(c),1))],1).astype(np.float32).ravel())
def vmat(name,rough,**k):
    m,nt,b=mat(name,rough=rough,**k); at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='col'; link(nt,at.outputs['Color'],b.inputs['Base Color']); return m
def co(me):
    v=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',v); return v.reshape(-1,3).astype(float)
def rud(seed,sub=5):
    me=rudraksha_mesh(seed,sub); u=co(me); u/=np.linalg.norm(u,axis=1)[:,None]; r=np.empty(len(u),np.float32); me.attributes['ridge'].data.foreach_get('value',r)
    x=r*.95+.38*(fbm(u*6+seed*7)-.5)+.12*(fbm(u*40)-.5)+.06; setcol(me,_ramp(x,[(0,'#1f0a04'),(.3,'#58230f'),(.7,'#a0552c'),(1,'#cf8f5c')])); return me
KIND={ # shape, colours dark mid light, rough, coat, extra
 'tulsi':('turned',['#7d4f26','#b98450','#dcb985'],.42,.12,9),'chandan':('ball',['#9a6632','#c68f52','#e2b880'],.34,.3,11),'rakta':('ball',['#3f0f0a','#7a1f12','#ab4028'],.28,.5,12),
 'rosewood':('ball',['#230c07','#571f12','#8a4a30'],.26,.5,12),'olive':('ball',['#5b3617','#b07a40','#d8ae70'],.28,.45,7),'agate':('ball',['#4a1408','#a8431c','#e9b184'],.08,.8,0),
 'moti':('ball',['#e9dac6','#f4e9d8','#fdf7ec'],.18,.9,0),'turquoise':('ball',['#1f7f7a','#35a89f','#63cdc2'],.2,.6,0)}
def bead(kind,seed,seg=96):
    sh,cs,ro,coat,gr=KIND[kind]; me=sphere() if seg==96 else None; u=co(me)
    if sh=='turned':
        l=np.linalg.norm(u[:,:2],axis=1)+1e-6; z=u[:,2]; R=np.sqrt(np.clip(1-np.abs(z/1.0)**2.4,0,1))*.97+.012*np.sin(z*60)*(l>.3)+.05*(fbm(u*3+seed*11)-.5); p=np.stack([u[:,0]/l*R,u[:,1]/l*R,z*.9],-1); p[l<.01]=u[l<.01]*[1,1,.9]
    else: p=u*(1+.012*(fbm(u*2.5+seed*5)-.5))[:,None]
    me.vertices.foreach_set('co',p.astype(np.float32).ravel())
    if gr: g=fbm(np.stack([u[:,0]*gr+seed*9,u[:,1]*gr+.9*fbm(u*2)*3,u[:,2]*1.3+seed*3],-1)); g=.7*g+.3*fbm(u*np.array([38,38,5]))
    else: g=fbm(u*2.2+seed*9+1.6*fbm(u*2+seed)[:,None]); g=.5+(g-.5)*1.2
    setcol(me,_ramp(g,[(.3,cs[0]),(.5,cs[1]),(.7,cs[2])])); me.update()
    mm=D.materials.get(kind) or vmat(kind,ro,Coat_Weight=coat,Coat_Roughness=.08); me.materials.append(mm); return me
def fast_table(tone=('#0b0503','#241009','#43210f'),size=40,rough=.3,flecks=True):
    n=1536; y,x=np.mgrid[0:n,0:n]/n; p=np.stack([x.ravel()*5,y.ravel()*46,np.zeros(n*n)],-1); w=fbm(np.stack([x.ravel()*3,y.ravel()*3,np.ones(n*n)],-1),3)
    p[:,1]+=w*5; g=fbm(p,5); f=fbm(p*np.array([6,7,1]),3); c=_ramp(g*.8+f*.2,[(.3,tone[0]),(.5,tone[1]),(.72,tone[2])])
    pl=np.floor(y.ravel()*5); c*=(.8+.4*_h(np.stack([pl,pl*0,pl*0],-1)))[:,None]; seam=np.abs(y.ravel()*5%1-.5)>.494; c[seam]*=.15
    im=D.images.new('tb',n,n,float_buffer=True); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.concatenate([c,np.ones((n*n,1))],1).astype(np.float32).ravel()); im.pack()
    r=D.images.new('tr',n,n,float_buffer=True); r.colorspace_settings.name='Non-Color'; q=np.clip(rough+.35*(g-.5)+.2*(f-.5)+.3*seam,.1,.9); r.pixels.foreach_set(np.repeat(np.stack([q,q,q,q*0+1],-1),1,0).astype(np.float32).ravel()); r.pack()
    bpy.ops.mesh.primitive_plane_add(size=size); o=bpy.context.object; m,nt,b=mat('tb'); 
    a=nt.nodes.new('ShaderNodeTexImage'); a.image=im; link(nt,a.outputs[0],b.inputs['Base Color']); a2=nt.nodes.new('ShaderNodeTexImage'); a2.image=r; link(nt,a2.outputs[0],b.inputs['Roughness']); o.data.materials.append(m); return o
def quick(s,spp):
    c=s.cycles; c.samples=spp; c.denoising_quality='BALANCED'; c.denoising_prefilter='FAST'; c.max_bounces=4; c.diffuse_bounces=2; c.glossy_bounces=2; c.adaptive_min_samples=4; c.use_light_tree=False
def rud(seed,ico=7):
    import os; f=f'/home/user/film/cache/rud{seed}_{ico}.npz'; os.makedirs('/home/user/film/cache',exist_ok=True)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=ico,radius=1); o=bpy.context.object; me=o.data; D.objects.remove(o)
    if not os.path.exists(f):
        u=co(me); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.stack([fbm(u*5),fbm(u*5+9),fbm(u*5+4)],-1); a,b=cell(u*4.3+.75*w+seed*13.); r=ss(.02,.55,b-a)
        a2,b2=cell(u*9.5+.5*w+seed*5.); r2=ss(0,.5,b2-a2); ang=np.arctan2(u[:,2],u[:,1])+.16*np.sin(u[:,0]*4+seed*9)+.10*(fbm(u*7+3)-.5); k=2*np.pi/5; an=(ang+seed*2)%k-k/2; ax=np.linalg.norm(u[:,1:],axis=1); g=np.abs(an)*ax; gg=ss(.01,.17,g)
        lip=np.exp(-((g-.17)/.07)**2); fine=fbm(u*30,4)-.5
        R=.93+.095*r*gg+.035*r2*gg*(.4+.6*r)+.03*lip+.09*(fbm(u*4+seed*5)-.5)+.03*fine-.085*(1-ss(0,.07,g)); R-=.30*ss(.30,.05,ax)
        p=u*R[:,None]*np.array([.95,1,1]); cav=np.clip(.55*r*gg+.25*r2*gg+.2*gg,0,1); x=cav*.9+.45*(fbm(u*6+seed*7)-.5)+.5*fine
        np.savez(f,p=p,c=_ramp(x,[(.0,'#1c0905'),(.25,'#46190c'),(.6,'#84401f'),(.95,'#b97c50')]))
    d=np.load(f); me.vertices.foreach_set('co',d['p'].astype(np.float32).ravel()); setcol(me,d['c']); me.shade_smooth(); me.update(); return me
def rmat(): return vmat('rud',.62,Coat_Weight=.10,Coat_Roughness=.35)
def quick(s,spp,gi=True):
    c=s.cycles; c.samples=spp; c.denoising_quality='BALANCED'; c.denoising_prefilter='FAST'; c.max_bounces=2; c.diffuse_bounces=1; c.glossy_bounces=1; c.transmission_bounces=2; c.adaptive_min_samples=3; c.adaptive_threshold=.1; c.use_light_tree=False
    s.render.use_motion_blur=False
