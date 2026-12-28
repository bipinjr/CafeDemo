import bpy, numpy as np, math
from mathutils import Matrix, Vector, geometry
rng=np.random.default_rng(12)
R=lambda a,b:float(rng.uniform(a,b))
MATS={ # tex, metres(u,v), rough, metal
 'plaster':('plaster',(2.4,2.4),.95,0),'clay':('clay',(2.4,2.4),.9,0),'floor':('floor',(1.2,1.2),.38,0),
 'stone':('stone',(1.5,1.5),.8,0),'gtile':('gtile',(.8,.8),.18,0),'wood':('wood',(1.5,.75),.42,0),'wood_dark':('wood_dark',(1.5,.75),.45,0),
 'fabric':('fabric',(.5,.5),.95,0),'cane':('cane',(.13,.13),.6,0),'patt':('patt',(.5,.5),.42,0),'terrazzo':('terrazzo',(.8,.8),.22,0),
 'mural':('mural',(1,1),.9,0),'sign':('sign',(1,1),.6,0),'board':('board',(1,1),.7,0),
 'plain':(None,(1,1),.7,0),'gloss':(None,(1,1),.15,0),'brass':(None,(1,1),.28,1),'leaf':(None,(1,1),.5,0),
 'lantern':(None,(1,1),.9,0),'bulb':(None,(1,1),.5,0),'flame':(None,(1,1),.5,0),'street':('street_day',(1,1),1,0),'glass':(None,(1,1),.05,0)}
B={}  # (group,mat)-> lists
def hexc(h):
    s=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in s)
W3=(1.,1.,1.)
def emit(grp,mat,V,F,tint=W3,M=None,uv=None,smooth=False,uvfit=None):
    """V verts Nx3, F list of idx tuples; box projected uv unless uv(list per face of (u,v))"""
    V=np.asarray(V,float); b=B.setdefault((grp,mat),dict(v=[],f=[],uv=[],t=[],s=[],n=0))
    sx,sy=MATS[mat][1]
    if uv is None:
        ext=V.max(0)-V.min(0); la=int(np.argmax(ext)); off=rng.random(2)*3 if mat in('wood','wood_dark','fabric') else (0,0)
        uv=[]
        world = mat in('floor','stone','patt','plaster','clay')
        P=V
        if world and M is not None: P=np.array([M@Vector(v) for v in V]); 
        for f in F:
            p=P[list(f)]; n=np.zeros(3)
            for i in range(len(f)):
                a,c_=p[i],p[(i+1)%len(f)]; n+=np.cross(a,c_)
            k=int(np.argmax(abs(n))); ax=[i for i in range(3) if i!=k]
            if not world:
                if la in ax and ax[1]==la: ax=ax[::-1]
            uv.append([(q[ax[0]]/sx+off[0],q[ax[1]]/sy+off[1]) for q in p])
    if M is not None:
        V=np.array([M@Vector(v) for v in V])
        if M.determinant()<0: F=[tuple(f[::-1]) for f in F]; uv=[u[::-1] for u in uv]
    o=b['n']; b['v'].append(V); b['n']+=len(V)
    for f,u in zip(F,uv): b['f'].append(tuple(i+o for i in f)); b['uv'].append(u); b['t'].append(tint); b['s'].append(smooth)
def T(x=0,y=0,z=0,rz=0,s=1,rx=0,ry=0):
    m=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')
    return m@Matrix.Scale(s,4)
_c={}
def rbox(sx,sy,sz,r=.01,n=1,e=1):
    k=(round(sx,4),round(sy,4),round(sz,4),r,n,e)
    if k in _c: return _c[k]
    h=np.array([sx,sy,sz])/2; r=min(r,h.min()*.98)
    def line(hh):
        ed=[-hh+r*(1-math.cos(t*math.pi/2)) for t in np.linspace(0,1,e+2)[:-1]] if r>0 else []
        inner=list(np.linspace(-hh+r,hh-r,n+1)); return ed+inner+[-x for x in ed[::-1]]
    V=[];F=[];idx={}
    def vid(p):
        q=np.clip(p,-(h-r),h-r); d=p-q; L=np.linalg.norm(d)
        if L>0: p=q+d/L*r
        key=tuple(np.round(p,5))
        if key not in idx: idx[key]=len(V); V.append(p)
        return idx[key]
    for k_ in range(3):
        a,b=[i for i in range(3) if i!=k_]; la,lb=line(h[a]),line(h[b])
        for s in(-1,1):
            g=[]
            for x in la:
                row=[]
                for y in lb:
                    p=np.zeros(3); p[k_]=s*h[k_]; p[a]=x; p[b]=y; row.append(vid(p))
                g.append(row)
            for i in range(len(la)-1):
                for j in range(len(lb)-1):
                    q=(g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1])
                    flip=(s<0)^(k_==1)
                    q=q[::-1] if flip else q
                    q2=[]
                    for w in q:
                        if w not in q2: q2.append(w)
                    if len(q2)>2: F.append(tuple(q2))
    _c[k]=(np.array(V),F); return _c[k]
def box(grp,mat,x0,x1,y0,y1,z0,z1,tint=W3,r=0,n=1,M=None,skip=''):
    if r>0:
        V,F=rbox(x1-x0,y1-y0,z1-z0,r,n); V=V+np.array([(x0+x1)/2,(y0+y1)/2,(z0+z1)/2]); emit(grp,mat,V,F,tint,M,smooth=True); return
    V=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    F={'-x':(0,1,3,2),'+x':(4,6,7,5),'-y':(0,4,5,1),'+y':(2,3,7,6),'-z':(0,2,6,4),'+z':(1,5,7,3)}
    F=[f for k,f in F.items() if k not in skip.split()]
    emit(grp,mat,V,F,tint,M)
def lathe(grp,mat,prof,n=16,tint=W3,M=None,cap=True,rib=0):
    V=[];F=[]
    for i,(r,z) in enumerate(prof):
        for j in range(n):
            a=2*math.pi*j/n; V.append((r*math.cos(a),r*math.sin(a),z))
    m=len(prof)
    for i in range(m-1):
        for j in range(n):
            F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if cap:
        if prof[0][0]>1e-4: F.append(tuple(range(n))[::-1])
        if prof[-1][0]>1e-4: F.append(tuple((m-1)*n+j for j in range(n)))
    emit(grp,mat,V,F,tint,M,smooth=True)
def disc(grp,mat,r,z,rings=3,n=24,tint=W3,M=None):
    V=[(0,0,z)];F=[]
    for k in range(1,rings+1):
        for j in range(n): a=2*math.pi*j/n; V.append((r*k/rings*math.cos(a),r*k/rings*math.sin(a),z))
    for j in range(n): F.append((0,1+j,1+(j+1)%n))
    for k in range(rings-1):
        for j in range(n): a=1+k*n; F.append((a+j,a+n+j,a+n+(j+1)%n,a+(j+1)%n))
    emit(grp,mat,V,F,tint,M)
def tube(grp,mat,pts,r,n=6,tint=W3,M=None,closed=False,r2=None):
    P=[np.array(p,float) for p in pts]; m=len(P); V=[];F=[]; up=None
    for i in range(m):
        d=(P[(i+1)%m]-P[i-1]) if closed else (P[min(i+1,m-1)]-P[max(i-1,0)])
        d/=np.linalg.norm(d)+1e-9
        if up is None: up=np.cross(d,(0,0,1) if abs(d[2])<.9 else (1,0,0))
        up=up-d*np.dot(up,d); up/=np.linalg.norm(up)+1e-9; s=np.cross(d,up)
        rr=r if r2 is None else r+(r2-r)*i/(m-1)
        for j in range(n): a=2*math.pi*j/n; V.append(P[i]+rr*(math.cos(a)*up+math.sin(a)*s))
    for i in range(m if closed else m-1):
        for j in range(n): F.append((i*n+j,i*n+(j+1)%n,((i+1)%m)*n+(j+1)%n,((i+1)%m)*n+j))
    if not closed: F.append(tuple(range(n))[::-1]); F.append(tuple((m-1)*n+j for j in range(n)))
    emit(grp,mat,V,F,tint,M,smooth=True)
def arch_pts(cx,w,z0,spring,n=18):
    r=w/2; p=[(cx-r,z0)]
    p+=[(cx-r*math.cos(t),spring+r*math.sin(t)) for t in np.linspace(0,math.pi,n)]
    return p+[(cx+r,z0)]
def wall(grp,mat,axis,pos,thick,a0,a1,h,opens,inner=+1,z0=0,both=False,out_mat='outer',rev=None):
    """wall plane perpendicular to axis ('x'|'y') with inner face at pos, extending to pos-inner*thick. opens: list of pts (a,z)."""
    outer=[(a0,z0),(a1,z0),(a1,h),(a0,h)]
    # openings touching the floor are merged by notching: treat as holes slightly above base
    polys=[[Vector((a,z,0)) for a,z in outer]]
    for o in opens: polys.append([Vector((a,max(z,z0+.0005),0)) for a,z in o])
    tris=geometry.tessellate_polygon(polys); flat=[p for q in polys for p in q]
    def P(a,z,d): return (d,a,z) if axis=='x' else (a,d,z)
    def face(d,sgn,m,g):
        V=[P(p.x,p.y,d) for p in flat]; F=[]
        for t in tris:
            a,b,c=[np.array(V[i]) for i in t]; n=np.cross(b-a,c-a)[0 if axis=='x' else 1]
            if abs(n)<1e-9: continue
            F.append(tuple(t) if n*sgn>0 else tuple(t[::-1]))
        emit(g,m,V,F)
    face(pos,inner,mat,grp); far=pos-inner*thick
    face(far,-inner,mat if both else 'plaster',grp if both else 'X')
    for o in opens:
        V=[];F=[]; m=len(o); L=0; uv=[]; ls=[0]
        for i in range(m-1): L+=math.dist(o[i],o[i+1]); ls.append(L)
        for (a,z) in o: V+= [P(a,z,pos),P(a,z,far)]
        cx=sum(a for a,z in o)/m; cz=sum(z for a,z in o)/m
        rm=rev or mat; s=MATS[rm][1][0]
        rng_=range(m) if o[0][1]>z0+.01 else range(m-1)
        for i in rng_:
            j=(i+1)%m; f=(2*i,2*j,2*j+1,2*i+1); pa=[np.array(V[k]) for k in f]; n=np.cross(pa[1]-pa[0],pa[2]-pa[0])
            mid=sum(pa)/4; c_=np.array(P(cx,cz,(pos+far)/2)); u=[(ls[i]/s,0),((ls[j] if j else L+.5)/s,0),((ls[j] if j else L+.5)/s,thick/s),(ls[i]/s,thick/s)]
            if np.dot(n,c_-mid)<0: f=f[::-1];u=u[::-1]
            F.append(f); uv.append(u)
        emit(grp,rm,V,F,uv=uv)
def quad(grp,mat,p,uv=((0,0),(1,0),(1,1),(0,1)),tint=W3): emit(grp,mat,p,[(0,1,2,3)],tint,uv=[list(uv)])
def leafblade(grp,base,ang,elev,L,w,tint,droop=1.2,seg=6,fold=.25):
    V=[];F=[]; p=np.array(base,float); e=elev
    for i in range(seg+1):
        t=i/seg; ww=w*math.sin(math.pi*min(.98,t*.93+.06))**.7
        d=np.array([math.cos(ang)*math.cos(e),math.sin(ang)*math.cos(e),math.sin(e)]); s=np.array([-math.sin(ang),math.cos(ang),0]); u=np.cross(d,s)
        V+=[p-s*ww+u*ww*-fold,p,p+s*ww+u*ww*-fold]; p=p+d*L/seg; e-=droop/seg
    for i in range(seg):
        for k in(0,1): a=3*i+k; F.append((a,a+3,a+4,a+1))
    emit(grp,'leaf',V,F,tint,smooth=True)
