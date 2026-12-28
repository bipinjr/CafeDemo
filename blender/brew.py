# original brass tumbler film + sprites. usage: brew.py film a b step n | sprite name
import bpy, numpy as np, math, sys, os
from mathutils import Vector, Matrix
pi=math.pi; rng=np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
hx=lambda h:tuple((((int(h[i:i+2],16)/255)+.055)/1.055)**2.4 for i in(0,2,4))
def mat(n,col,rough=.5,metal=0,bump=0,scale=60,col2=None,sss=0,dist=.004,stretch=None,emis=0,trans=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Base Color'].default_value=(*col,1)
    if sss: p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=(.05,.03,.015); p.inputs['Subsurface Scale'].default_value=.6
    if emis: p.inputs['Emission Color'].default_value=(*col,1); p.inputs['Emission Strength'].default_value=emis
    if trans: p.inputs['Transmission Weight'].default_value=trans
    if bump or col2:
        tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mp.inputs[0]); 
        if stretch: mp.inputs['Scale'].default_value=stretch
        n_=N.new('ShaderNodeTexNoise'); n_.inputs['Scale'].default_value=scale; n_.inputs['Detail'].default_value=5; L.new(mp.outputs[0],n_.inputs['Vector'])
        if bump: b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=dist; L.new(n_.outputs[0],b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal'])
        if col2: r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[1].position=.64; r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*col2,1); L.new(n_.outputs[0],r.inputs[0]); L.new(r.outputs[0],p.inputs['Base Color'])
    return m
brass=mat('brass',hx('dba24a'),.19,1,.06,5,None,0,.02,(1,1,14)); inner=mat('inner',hx('e4b766'),.26,1)
deco=mat('deco',hx('2a120a'),.08); milk=mat('milk',hx('c48f5c'),.2,0,0,60,None,.3); foam=mat('foam',hx('d9ae7c'),.42); bean=mat('bean',hx('4a2412'),.34,0,.25,30,hx('6b3719'))
def foamtex():
    S=1400; g=np.random.default_rng(4); H=np.zeros((S,S),'f'); ID=np.zeros((S,S),'f'); W=1.2 # metres-ish across
    def put(x,y,r,h=1):
        k=r/W*S; cx,cy=(x/W+.5)*S,(y/W+.5)*S; a,b=int(max(cx-k,0)),int(min(cx+k+1,S)); c,d=int(max(cy-k,0)),int(min(cy+k+1,S))
        if b<=a or d<=c: return
        yy,xx=np.mgrid[c:d,a:b]; q=((xx-cx)**2+(yy-cy)**2)/k**2; v=np.sqrt(np.clip(1-q,0,1))*r*h; m=v>H[c:d,a:b]; H[c:d,a:b][m]=v[m]; ID[c:d,a:b][m]=g.random()
    n=30000
    for x,y,u in zip(g.uniform(-.56,.56,n),g.uniform(-.56,.56,n),g.random(n)): put(x,y,.0045+.0055*u**3)
    for _ in range(420):
        a=g.uniform(0,2*pi); d=.52*g.uniform(.0,1)**.35; put(d*math.cos(a),d*math.sin(a),g.uniform(.009,.02))
    for c in range(9):
        a=g.uniform(0,2*pi); d=g.uniform(.36,.47)
        for _ in range(11): put(d*math.cos(a)+g.normal(0,.03),d*math.sin(a)+g.normal(0,.03),g.uniform(.012,.03))
    import scipy.ndimage as nd
    yy,xx=np.mgrid[0:S,0:S]; x=(xx/S-.5)*W; y=(yy/S-.5)*W; r=np.hypot(x,y); th=np.arctan2(y,x)
    nz=nd.gaussian_filter(g.normal(size=(S,S)),90); nz/=nz.std(); nz2=nd.gaussian_filter(g.normal(size=(S,S)),26); nz2/=nz2.std()
    swirl=.5+.5*np.sin(th*1+r*17+nz*.7+nz2*.25); band=np.clip((swirl-.62)/.3,0,1)*np.clip((.47-r)/.18,0,1)*np.clip(r/.1,0,1); mix=np.clip(.25+.75*band+.10*nz2,0,1)
    A=np.array(hx('ecd2a8'));Bc=np.array(hx('96592b')); C=A*(1-mix[...,None])+Bc*mix[...,None]; C*= (.80+.30*ID)[...,None]*(.62+.38*np.clip(H/.0055,0,1))[...,None]; rim=np.clip((r-.47)/.05,0,1)[...,None]; C=C*(1-rim*.45)
    def im(n,a):
        I=bpy.data.images.new(n,S,S,float_buffer=True,is_data=True); p=np.ones((S,S,4),'f'); p[...,:3]=a if a.ndim==3 else a[...,None]; I.pixels.foreach_set(p.ravel()); I.update(); return I
    N=foam.node_tree.nodes;L=foam.node_tree.links;p=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/W,1/W,1); mp.inputs['Location'].default_value=(.5,.5,0); L.new(tc.outputs['Object'],mp.inputs[0])
    a=N.new('ShaderNodeTexImage'); a.image=im('fc',C); b=N.new('ShaderNodeTexImage'); b.image=im('fh',H/.03); L.new(mp.outputs[0],a.inputs[0]); L.new(mp.outputs[0],b.inputs[0]); L.new(a.outputs[0],p.inputs['Base Color'])
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9; bp.inputs['Distance'].default_value=.03; L.new(b.outputs[0],bp.inputs['Height']); L.new(bp.outputs[0],p.inputs['Normal']); p.inputs['Subsurface Weight'].default_value=0; p.inputs['Roughness'].default_value=.22
foamtex()
wax=mat('wax',hx('f3e4c8'),.4,0,.05,9,None,.7,.02); paper=mat('paper',hx('f4e6c9'),.9,0,.1,40,hx('efdcb6'),.2); paperlit=mat('plit',hx('ffcf87'),.9,0,0,3,None,0,emis=1.6); wick=mat('wick',hx('20140e'),.9); wire=mat('wire',hx('8c6a35'),.4,1)
def obj(name,V,F,m,smooth=True,sharp=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V],[],F); me.materials.append(m); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if sharp: me.set_sharp_from_angle(angle=sharp)
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def lathe(name,prof,m,n=128,sharp=None,sub=1):
    V=[];F=[]
    for r,z in prof:
        for i in range(n): a=2*pi*i/n; V.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n): k=(i+1)%n; F.append((j*n+i,j*n+k,j*n+n+k,j*n+n+i))
    return obj(name,V,F,m,True,sharp)
def curve(P,k=10):
    P=[Vector((*p,0)) for p in P]; out=[]
    for i in range(len(P)-1):
        a=P[max(i-1,0)];b=P[i];c=P[i+1];d=P[min(i+2,len(P)-1)]
        for j in range(k):
            t=j/k; q=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3); out.append((max(q.x,0),q.y))
    return out+[(P[-1].x,P[-1].y)]
def tumbler():
    o=[(0,.0),(.36,0),(.385,.012),(.395,.04)]+[(.395+.145*t,.04+1.28*t) for t in np.linspace(0,1,14)[1:]]+curve([(.54,1.32),(.56,1.37),(.61,1.395),(.655,1.40),(.665,1.412),(.655,1.424),(.60,1.42),(.55,1.40),(.525,1.36)],6)+[(.375+.15*t,.05+1.31*t) for t in np.linspace(1,0,12)[1:]]+[(.36,.03),(0,.03)]
    # two engraved rings
    q=[]
    for r,z in o: q.append((r,z))
    b=lathe('tumbler',q,brass,160)
    for z in(.30,.34,1.12): lathe('ring',[(.395+.145*(z-.04)/1.28+d,z+h) for d,h in((-.004,-.012),(.007,-.006),(.007,.006),(-.004,.012))],brass,160).parent=b
    return b
def davara():
    o=curve([(0,.02),(.5,.02),(.62,.03),(.70,.08),(.76,.2),(.80,.34),(.86,.40),(.97,.425),(1.0,.44),(.975,.455),(.86,.435),(.785,.38),(.735,.22),(.68,.1),(.6,.055),(0,.05)],8); return lathe('davara',o,brass,160)
def rfill(z): return .375+.15*(z-.05)/1.31-.002
def surface(z,m,foamy=0,seed=3,wob=0,ph=0):
    r=rfill(z); na=220; nr=70; g=np.random.default_rng(seed); V=[];F=[]
    A=np.linspace(0,2*pi,na,endpoint=False); Rr=np.linspace(0,1,nr)**.8*r; X=Rr[:,None]*np.cos(A); Y=Rr[:,None]*np.sin(A); H=np.zeros_like(X)
    q=np.hypot(X,Y)/r
    if foamy>0:
        H+=foamy*.075*(1-q**4)
        for i in range(0):
            a=g.uniform(0,2*pi); d=r*math.sqrt(g.uniform(0,1)); s=(g.uniform(.006,.012) if i>45 else g.uniform(.012,.034)*(1 if d>.8*r else .5)); x,y=d*math.cos(a),d*math.sin(a); D=(X-x)**2+(Y-y)**2; k=D<s*s; H[k]=np.maximum(H[k],foamy*.075*(1-(d/r)**4)+np.sqrt(s*s-D[k])*.62*foamy)
    H+=wob*np.cos(18*q-ph)*np.exp(-q*3)*.02
    for i in range(nr):
        for j in range(na): V.append((X[i,j],Y[i,j],z+H[i,j]))
    for i in range(nr-1):
        for j in range(na): k=(j+1)%na; F.append((i*na+j,(i+1)*na+j,(i+1)*na+k,i*na+k))
    return obj('liq',V,F,m)
def stream(z0,z1,m,ph,r0=.075,r1=.034):
    n=40;k=20;V=[];F=[]
    for i in range(n):
        t=i/(n-1); z=z1+(z0-z1)*t; r=(r0+(r1-r0)*t**.5)*(1+.07*math.sin(t*19-ph)); cx=.05*math.sin(t*2.2+ph*.25)*(1-t)
        if t>.95: r*=1+ (t-.95)*22
        for j in range(k): a=2*pi*j/k; V.append((cx+r*math.cos(a)*(1+.18*math.sin(t*9-ph)),r*math.sin(a),z))
    for i in range(n-1):
        for j in range(k): q=(j+1)%k; F.append((i*k+j,i*k+q,i*k+k+q,i*k+k+j))
    return obj('stream',V,F,m)
def beanmesh():
    V=[];F=[];n=36;k=28
    for i in range(k+1):
        th=pi*i/k
        for j in range(n):
            a=2*pi*j/n; x=.085*math.cos(th); y=.06*math.sin(th)*math.cos(a); z=.042*math.sin(th)*math.sin(a)
            if z>0: z*=.55; z-=.03*math.exp(-((y-.008*math.sin(x*40))/.008)**2)*max(0,1-(x/.085)**6)
            V.append((x,y,z))
    for i in range(k):
        for j in range(n): q=(j+1)%n; F.append((i*n+j,i*n+n+j,i*n+n+q,i*n+q))
    o=obj('bean',V,F,bean); sc.collection.objects.unlink(o); return o.data
def light(loc,to,e,col,s,sy=None):
    d=bpy.data.lights.new('l','AREA'); d.energy=e; d.color=col; d.size=s
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new('l',d); o.location=loc; o.rotation_mode='QUATERNION'; o.rotation_quaternion=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y'); sc.collection.objects.link(o); return o
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; WN=w.node_tree; bg=WN.nodes['Background']
def world(): # reflections of a warm room: windows, dark beams, floor, all painted here
    H,W=256,512; im=np.zeros((H,W,3),'f'); y=np.linspace(-1,1,H)[:,None]; x=np.linspace(-pi,pi,W)[None]
    base=np.where(y<-.12,1,0); im[:]=np.array(hx('3a1d12'))*.7; im+=base[...,None]*np.array(hx('8a3f26'))*.5; im+=np.clip(y,0,1)[...,None]*np.array(hx('e8b98a'))*.25
    for c,wd,h0,h1,s in((-2.1,.34,-.05,.62,5),(-1.3,.3,-.05,.62,4),(1.2,.2,.05,.5,2.4),(2.5,.16,.0,.45,1.6)):
        k=(abs(x-c)<wd)&(y>h0)&(y<h1-(np.abs(x-c)/wd)**2*.2); im[np.broadcast_to(k,(H,W))]=np.array([1,.9,.74])*s
        k=(abs(x-c)<.012)&(y>h0)&(y<h1); im[np.broadcast_to(k,(H,W))]=.05
    for c,h in((-.4,.55),(.3,.7),(.75,.5),(2,.75),(-2.7,.7)): d=np.hypot(x-c,(y-h)*1.4); im[np.broadcast_to(d<.11,(H,W))]=np.array([1,.72,.4])*4
    I=bpy.data.images.new('room',W,H,float_buffer=True,is_data=True); p=np.ones((H,W,4),'f'); p[...,:3]=im; I.pixels.foreach_set(p.ravel()); I.update()
    n=WN.nodes.new('ShaderNodeTexEnvironment'); n.image=I; WN.links.new(n.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.85
world()
light((-2.6,-1.8,3.6),(0,0,.8),190,(1,.87,.68),1.4); light((2.8,1.6,2.6),(0,0,.8),110,(1,.72,.45),.8,2.4); light((1.6,-3.4,1.6),(0,0,.8),22,(.85,.92,1),2.2)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=70; cam.data.sensor_fit='VERTICAL'; cam.data.sensor_height=36
sc.render.engine='CYCLES'; sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.cycles.max_bounces=6; sc.cycles.sample_clamp_indirect=5
def look(az,el,d,tz,tx=0):
    cam.location=(tx+d*math.cos(el)*math.sin(az),-d*math.cos(el)*math.cos(az),tz+d*math.sin(el)); cam.rotation_mode='QUATERNION'; f=(Vector((tx,0,tz))-cam.location); cam.rotation_quaternion=f.to_track_quat('-Z','Y')
def go(path,res,spp): sc.render.resolution_x,sc.render.resolution_y=res; sc.cycles.samples=spp; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
def catcher():
    o=obj('ground',[(-9,-9,0),(9,-9,0),(9,9,0),(-9,9,0)],[(0,1,2,3)],mat('g',(.2,.2,.2),1)); o.is_shadow_catcher=True; return o
cl=lambda v:min(1,max(0,v)); sm=lambda v:(lambda t:t*t*(3-2*t))(cl(v))
if sys.argv[1]=='film':
    a,b,step,N=map(int,sys.argv[2:6]); res=(540,720); spp=int(sys.argv[6]) if len(sys.argv)>6 else 28; catcher(); tumbler().location.z=.055; davara(); BM=beanmesh(); BN=[]
    pl=[]
    g=np.random.default_rng(11)
    while len(pl)<26:
        a_=g.uniform(0,2*pi); r=1.08+abs(g.normal(0,.42)); x,y=r*math.cos(a_),r*math.sin(a_)*.95
        if all(math.hypot(x-p[0],y-p[1])>.17 for p in pl) and abs(x)<1.5: pl.append((x,y,g.uniform(0,2*pi),g.uniform(-.5,.5)+(pi if g.random()<.45 else 0),g.uniform(0,.55),g.uniform(-5,5),g.uniform(-4,4)))
    for p in pl: o=bpy.data.objects.new('b',BM); sc.collection.objects.link(o); BN.append(o)
    for f in range(a,b,step):
        t=f/(N-1); L=[]
        for o,p in zip(BN,pl):
            u=cl((t-p[4]*.22)/.13); h=(1-u*u)*3.6; bounce=.13*abs(math.sin(cl((t-p[4]*.22-.13)/.07)*pi))*(u>=1)
            o.location=(p[0],p[1],.032+h+bounce); o.rotation_euler=(p[3]+(1-u)*p[5]*2+bounce*2,(1-u)*p[6]*2,p[2])
        d=cl((t-.22)/.16); m=cl((t-.42)/.28); fr=sm((t-.56)/.24); lv=.055+.06+.30*d+.88*m*(1-.0*m)
        if d>0: L.append(surface(lv,deco if m<=0 else milk if fr<.03 else foam,fr,3,wob=(1 if 0<d<1 or 0<m<1 else 0),ph=f*1.7))
        if 0<d<1: L.append(stream(lv,6,deco,f*1.3,.05,.026))
        if 0<m<1: L.append(stream(lv+.10*fr,6,milk,f*1.3,.10,.045))
        up=sm((t-.70)/.30); el=math.radians(24+14*sm((t-.12)/.25)+50*up); az=-.5+.9*sm(t/.75)+.5*up; look(az,el,6.6-3.55*up,.74+.62*up)
        go(f'./seq/{f:03d}.png',res,spp); [bpy.data.objects.remove(o) for o in L]; print('F',f,flush=True)
else:
    n=sys.argv[2]
    if n=='tumbler': tumbler(); look(0,.13,7,.70); cam.data.lens=95; go('./out/sp-tumbler.png',(640,840),64)
    if n=='pour': o=tumbler(); o.rotation_euler=(0,-1.95,0); o.location=(0,0,.9); look(0,.02,7,.72,.55); cam.data.lens=95; go('./out/sp-pour.png',(840,700),64)
    if n=='davara': davara(); look(0,.13,7,.25); cam.data.lens=95; go('./out/sp-davara.png',(960,480),64)
    if n=='candle':
        lathe('dish',curve([(0,.03),(.5,.03),(.72,.05),(.86,.13),(.93,.2),(.955,.215),(.94,.235),(.88,.2),(.7,.09),(.4,.075),(0,.075)],8),brass); lathe('cup',curve([(.30,.07),(.33,.1),(.33,.3),(.36,.34),(.37,.36),(.35,.36),(.31,.33)],6),brass)
        P=[(0,.08),(.29,.08)]+[(.29+.006*math.sin(z*9),z) for z in np.linspace(.1,1.42,20)]+[(.285,1.47),(.26,1.485),(.2,1.44),(.1,1.42),(0,1.42)]; lathe('wax',P,wax,96)
        for a_,l in((-1.2,.5),(-1.9,.28),(-.5,.36)):
            c=(.287*math.cos(a_),.287*math.sin(a_)); V=[];F=[]
            S=[(1.47,.03),(1.4,.04),(1.47-l*.6,.036),(1.47-l+.05,.05),(1.47-l,.045),(1.47-l-.05,.004)]
            for z,r in S:
                for j in range(16): q=2*pi*j/16; V.append((c[0]+r*math.cos(q),c[1]+r*math.sin(q),z))
            for i in range(5):
                for j in range(16): q=(j+1)%16; F.append((i*16+j,i*16+q,i*16+16+q,i*16+16+j))
            obj('drip',V,F,wax)
        lathe('wick',[(0,1.40),(.018,1.40),(.016,1.56),(0,1.57)],wick,12)
        look(0,.2,7.2,.72); cam.data.lens=88; go('./out/sp-candle.png',(700,760),64)
    if n in('lantern','lanternlit'):
        ribs=15; P=[]
        for i in range(ribs*8+1): t=i/(ribs*8); th=.24+(pi-.48)*t; P.append((math.sin(th)*(1+.013*abs(math.sin(t*ribs*pi))-.006),-.86*math.cos(th)))
        lathe('L',P,paperlit if n=='lanternlit' else paper,160); lathe('cap',[(0,P[-1][1]+.03),(.2,P[-1][1]+.03),(.25,P[-1][1]),(.25,P[-1][1]-.03)],wire,64); lathe('cap2',[(.25,P[0][1]+.02),(.25,P[0][1]-.02),(.22,P[0][1]-.03)],wire,64)
        if n=='lanternlit':
            N=paperlit.node_tree.nodes; K=paperlit.node_tree.links; lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(1,.80,.46,1); r.color_ramp.elements[1].color=(.93,.36,.08,1); K.new(lw.outputs[1],r.inputs[0]); K.new(r.outputs[0],N['Principled BSDF'].inputs['Emission Color']); N['Principled BSDF'].inputs['Emission Strength'].default_value=1.25
        look(0,-.12,7,0); cam.data.lens=88; go(f'./out/sp-{n}.png',(640,560),48)
