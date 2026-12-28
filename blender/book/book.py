# our leather menu book, lit by the same painted room as brew.py. usage: book.py OUT scale spp gilt(0/1) frame...   (frame 0 closed .. 20 open)
import bpy, numpy as np, math, sys, json, os
from mathutils import Vector, Matrix
A=sys.argv[1:]
src=open('../brew.py').read().split("if sys.argv[1]=='film'")[0].replace('foamtex()\nwax','wax')  # same lights, room, look
exec(src)
T=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tex.npz')); OUT=A[0]; SC=float(A[1]); SPP=int(A[2]); GILT=float(A[3]); FR=list(map(int,A[4:]))
CW,CH,TH,PW,PH,BL=1.05,1.66,.036,1.0,1.57,.115; hz=.0925; a0=.0575
def img(n,a):
    h,w=a.shape[:2]; I=bpy.data.images.new(n,w,h,float_buffer=True,is_data=True); p=np.ones((h,w,4),'f'); p[...,:3]=a if a.ndim==3 else a[...,None]; I.pixels.foreach_set(p[::-1].ravel()); I.update(); return I
def leather(mark):
    m=bpy.data.materials.new('leather'); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; p=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1/CW,1/CH,1); mp.inputs['Location'].default_value=(0,.5,0); L.new(tc.outputs['Object'],mp.inputs[0])
    def t(n,a): x=N.new('ShaderNodeTexImage'); x.image=img(n,a); L.new(mp.outputs[0],x.inputs[0]); return x.outputs[0]
    gd=T['gold']*(GILT if mark else 0); k=gd[...,None]; gc=np.array(hx('f3bd63'),'f')
    h=T['h'] if mark else T['h']*0+T['h'].mean()
    L.new(t('c',T['col']*(1-k)+gc*k),p.inputs['Base Color']); L.new(t('m',gd*.95),p.inputs['Metallic']); L.new(t('r',(.50-.13*T['wear'])*(1-gd)+.3*gd),p.inputs['Roughness'])
    b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.75; b.inputs['Distance'].default_value=.0036; L.new(t('h',(h+3)/5),b.inputs['Height']); L.new(b.outputs[0],p.inputs['Normal']); p.inputs['Specular IOR Level'].default_value=.42
    return m
lea=leather(True); pl=mat('spine',hx('3a1b0f'),.52,0,.35,150,hx('4a2515'),0,.003)
pap=mat('pap',hx('f8e4bd'),.92,0,.05,60,hx('f3dcb0'),0,.002); edge=mat('edge',hx('e3cda4'),.9,0,.6,1,hx('c9ad7c'),0,.004,(1,1,420))
def rr(w0,w1,h,r,k=8): # rounded on the outer side only
    P=[(w0,-h/2)]; 
    for c,s in(((w1-r,-h/2+r),-pi/2),((w1-r,h/2-r),0)):
        P+=[(c[0]+r*math.cos(s+pi/2*i/k),c[1]+r*math.sin(s+pi/2*i/k)) for i in range(k+1)]
    return P+[(w0,h/2)]
def slab(n,P,z0,z1,m,bev=0,seg=3):
    k=len(P); V=[(x,y,z0) for x,y in P]+[(x,y,z1) for x,y in P]; F=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    o=obj(n,V,F,m,True,.6)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6
    return o
catcher()
slab('back',rr(0,CW,CH,.03),0,TH,pl,.012)
# page block: rises out of the gutter
def block():
    nx=60; ny=2; V=[];F=[]; top=TH+BL
    for i in range(nx+1):
        x=PW*(i/nx)**1.8; z=top-.085*math.exp(-x/.085)
        for y in(-PH/2,PH/2): V.append((x,y,z))
    for i in range(nx): F.append((2*i,2*i+2,2*i+3,2*i+1))
    obj('top',V,F,pap)
    slab('blk',rr(.0,PW-.003,PH-.004,.012),TH,top-.09,edge); n=10
    for i in range(n): z=TH+BL*.3+i*BL*.7/n; slab('l',rr(.5,PW-.004+.004*math.sin(i*2.4),PH-.004+.003*math.sin(i*1.7),.012),z,z+BL*.7/n*.86-.0004,edge)
block()
E=bpy.data.objects.new('hinge',None); sc.collection.objects.link(E); E.location=(0,0,hz)
def par(o): o.parent=E; return o
par(slab('cover',rr(0,CW,CH,.03),a0,a0+TH,lea,.012))
V=[];F=[];nx=50
for i in range(nx+1):
    x=(PW+.004)*(i/nx)**1.8
    for y in(-PH/2,PH/2): V.append((x,y,a0-.004-.075*math.exp(-x/.07)))
for i in range(nx): F.append((2*i,2*i+1,2*i+3,2*i+2))
par(obj('end',V,F,pap))      # paper pasted inside the cover, lifting into the gutter
bm=mat('bc',hx('dba24a'),.22,1,.25,9,hx('c08a3c'),0,.006)
q=.150
for s in(1,-1): # brass corners
    P=[(CW+.005,s*(CH/2+.005))]; P+=[(CW+.005-q*t-0*t,s*(CH/2+.005-q*(1-t)-0)) for t in np.linspace(1,0,2)]
    r=.03; c=(CW+.005-r,CH/2+.005-r); arc=[(c[0]+r*math.cos(v),s*(c[1]+r*math.sin(v))) for v in np.linspace(pi/2,0,8)]
    P=[(CW+.005-q,s*(CH/2+.005))]+arc+[(CW+.005,s*(CH/2+.005-q))]
    n=9; P+=[(CW+.005-q*t-.022*math.sin(pi*t),s*(CH/2+.005-q*(1-t)-.022*math.sin(pi*t))) for t in np.linspace(0,1,n)[1:-1]]
    if s<0: P=P[::-1]
    P=P[::-1]; par(slab('corner',P,a0-.003,a0+TH+.007,bm,.005))
SP=[]
def spine(th):
    for o in SP: bpy.data.objects.remove(o)
    SP.clear(); r=a0+TH*.5; Bp=(-r*math.sin(th),hz+r*math.cos(th)); Ap=(0.004,TH*.5); u=1-th/pi; bx=min(Ap[0],Bp[0])-.105*u-.0; n=20; V=[];F=[]
    c1=(bx,Ap[1]-.01); c2=(bx-.03*math.sin(th),Bp[1]+.01)
    for i in range(n+1):
        t=i/n; w=[(1-t)**3,3*(1-t)**2*t,3*(1-t)*t*t,t**3]; x=sum(k*p[0] for k,p in zip(w,(Ap,c1,c2,Bp))); z=max(sum(k*p[1] for k,p in zip(w,(Ap,c1,c2,Bp))),.018)
        for y in(-CH/2+.004,CH/2-.004): V.append((x,y,z))
    for i in range(n): F.append((2*i,2*i+1,2*i+3,2*i+2))
    o=obj('spine',V,F,pl); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=TH*.9; s.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.01; b.segments=2; b.angle_limit=.8; SP.append(o)
FW,FH,D=2.5,2.0,9.; cam.data.lens=36*D/FH; cam.location=(0,0,D+.1); cam.rotation_mode='XYZ'; cam.rotation_euler=(0,0,0)
def proj(x,y,z): k=D/(D+.1-z); return ((x*k)/FW+.5,.5-(y*k)/FH)
json.dump({'right':[*proj(0,PH/2,TH+BL),*proj(PW,-PH/2,TH+BL)],'left':[*proj(-PW-.004,PH/2,TH),*proj(0,-PH/2,TH)],'cover':[*proj(0,CH/2,hz+a0+TH),*proj(CW,-CH/2,hz+a0+TH)]},open('rects.json','w'))
for f in FR:
    t=f/20; e=.45*t+.55*sm(t); th=pi*e; E.rotation_euler=(0,-th,0); spine(th); go(f'{OUT}{f:02d}.png',(int(round(1000*SC)),int(round(800*SC))),SPP); print('F',f,flush=True)
