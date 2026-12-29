from build_modern import *
import json,zlib,os
from PIL import Image
def enc(E,mx): return np.clip((np.clip(E,0,None)/mx)**(1/3),0,1)
MXS={'day':6.,'night':3.}
def srgb(x): x=np.clip(x,0,1); return np.where(x<.0031308,x*12.92,1.055*x**(1/2.4)-.055)
bufs=[];head=dict(meshes=[],max=MXS,b=[[-9,-10.5,-9],[22,9.5,10.5]]); off=0
b0=np.array([-9.5,-11,-8.5]);b1=np.array([22.5,6.6,8.7]) # three coords x, z(-y), y handled below
lo=np.array([-1.2,-.6,-11.2]);hi=np.array([14.2,5.2,3.6]); head['lo']=lo.tolist();head['hi']=hi.tolist()
def push(a):
    # neighbour differences, one component at a time, low bytes then high bytes: packs about a third smaller. main.js `get` undoes it
    global off
    a=a if a.ndim==2 else a[:,None]; w=a.dtype.itemsize; u=a.astype('u%d'%w) if a.dtype.kind=='u' else a.view('u%d'%w)
    q=u.copy(); q[1:]=u[1:]-u[:-1]; d=np.ascontiguousarray(q.T).reshape(-1).view('u1').reshape(-1,w).T.tobytes(); pad=(-len(d))%4; bufs.append(d+b'\0'*pad); o=off; off+=len(d)+pad; return [o,int(a.size)]
tot=0
for g,ob in OB.items():
    if g=='X': continue
    me=ob.data; nl=len(me.loops)
    vi=np.empty(nl,'i4');me.loops.foreach_get('vertex_index',vi)
    co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)[vi]
    no=np.empty(nl*3,'f4');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3)
    uv=np.empty(nl*2,'f4');me.uv_layers['UV'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    ti=np.empty(nl*4,'f4');me.color_attributes['tint'].data.foreach_get('color',ti);ti=srgb(ti.reshape(-1,4)[:,:3])
    P=np.stack([co[:,0],co[:,2],-co[:,1]],1); Nn=np.stack([no[:,0],no[:,2],-no[:,1]],1)
    lm=np.load(f'bkm/{g}_lm.npy') if g in 'AF' else None
    bd=[enc(np.load(f'bkm/{g}_{m}_clean.npy').astype('f4'),MXS[m]) for m in('day','night')] if g in 'VL' else None
    me.calc_loop_triangles(); nt=len(me.loop_triangles); tl=np.empty(nt*3,'i4');me.loop_triangles.foreach_get('loops',tl);tl=tl.reshape(-1,3); tm=np.empty(nt,'i4');me.loop_triangles.foreach_get('material_index',tm)
    pq=np.round((P-lo)/(hi-lo)*65535).astype('u2'); nq=np.round(Nn*127).astype('i1')
    # keep uv in range
    for k,m in enumerate(me.materials):
      ta=tl[tm==k]
      if len(ta)==0: continue
      # big groups are cut into room-sized pieces so the phone can skip what is behind you
      ce=co[ta].mean(1); cell=(np.digitize(ce[:,0],[3.4,9.2])*3+np.digitize(ce[:,1],[3.3,7.7])) if len(ta)>9000 else np.zeros(len(ta),int)
      for cc in np.unique(cell):
        t=ta[cell==cc]
        L=np.unique(t); q=uv[L]; 
        cols=[pq[L].astype('i4'),nq[L].astype('i4'),np.round(np.clip(q,-31.9,31.9)*1024).astype('i4'),np.round(ti[L]*255).astype('i4')]
        if lm is not None: cols.append(np.round(lm[L]*65535).astype('i4'))
        if bd: cols+= [np.round(b[L]*255).astype('i4') for b in bd]
        A=np.concatenate(cols,1); U,inv=np.unique(A,axis=0,return_inverse=True); inv=inv.ravel()
        mp=np.zeros(nl,'i4');mp[L]=inv; idx=mp[t]
        # order triangles for cache/overdraw: sort by first index
        idx=idx.astype('u4').ravel(); n=len(U)
        # number the points in the order they are drawn: better for the phone's vertex cache, and for packing
        _,fi=np.unique(idx,return_index=True); od=idx[np.sort(fi)]; re=np.empty(n,'u4'); re[od]=np.arange(n); U=U[od]; idx=re[idx]
        e=dict(g=g,m=m.name,n=n,pos=push(np.c_[U[:,0:3],np.zeros(n,'i4')].astype('u2')),nor=push(np.c_[U[:,3:6],np.zeros(n,'i4')].astype('i1')),uv=push(U[:,6:8].astype('i2')),tint=push(np.c_[U[:,8:11],np.full(n,255)].astype('u1')))
        c=11
        if lm is not None: e['lm']=push(U[:,11:13].astype('u2'))
        if bd: e['day']=push(np.c_[U[:,11:14],np.full(n,255)].astype('u1')); e['night']=push(np.c_[U[:,14:17],np.full(n,255)].astype('u1'))
        e['idx']=push(idx.astype('u2') if n<65536 else idx); e['i32']=bool(n>=65536); c_=P[L]; e['c']=np.round((c_.min(0)+c_.max(0))/2,2).tolist(); e['r']=round(float(np.linalg.norm(c_.max(0)-c_.min(0))/2)+.02,2)
        head['meshes'].append(e); tot+=len(t)
# nav grid 0.1 m
G=np.zeros((100,130),bool)
def ras(P3):
    for a,b,c in P3:
        z0=min(a[2],b[2],c[2]);z1=max(a[2],b[2],c[2])
        if z1<.12 or z0>1.5: continue
        m=int(max(np.linalg.norm(a-b),np.linalg.norm(b-c),np.linalg.norm(c-a))/.07)+1; m=min(m,160)
        s=np.linspace(0,1,m+1); u,v=np.meshgrid(s,s); k=u+v<=1.0001; p=a+(b-a)*u[k][:,None]+(c-a)*v[k][:,None]
        p=p[(p[:,2]>.12)&(p[:,2]<1.6)]; x=(p[:,0]*10).astype(int);y=(p[:,1]*10).astype(int); ok=(x>=0)&(x<130)&(y>=0)&(y<100)&(p[:,0]>=0)&(p[:,1]>=0); G[y[ok],x[ok]]=True
for (g,m),b in B.items():
    if g in('A','F','V') and m!='leaf':
        V=np.concatenate(b['v']); T_=[V[[f[0],f[i],f[i+1]]] for f in b['f'] for i in range(1,len(f)-1)]
        ras([t for t in T_ if t[:,2].max()>.12 and t[:,2].min()<1.5])
import scipy.ndimage as nd
yy,xx=np.mgrid[-2:3,-2:3]; D=nd.binary_dilation(G,(xx**2+yy**2)<=4.5); D[0:2]=D[-2:]=True; D[:,0:2]=D[:,-2:]=True
lab,n=nd.label(~D); big=lab[12,30]; D=lab!=big; print('nav free',(~D).sum(),n)
for y in range(99,-1,-3): print(''.join('.#'[int(D[y,x])] for x in range(0,130,2)))
head['nav']=''.join('1' if v else '0' for v in D.ravel())
head.update(json.load(open('scene_modern.json')))
os.makedirs('dist3m',exist_ok=True)
raw=b''.join(bufs); z=zlib.compress(raw,9); open('dist3m/cafe.bin','wb').write(z); json.dump(head,open('dist3m/cafe.json','w'),separators=(',',':'))
print('tris',tot,'raw',len(raw),'z',len(z),'verts',sum(m['n'] for m in head['meshes']),'draws',len(head['meshes']))
