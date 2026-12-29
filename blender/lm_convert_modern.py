# cleans the baked light and writes the viewer's light files.  usage: lm_convert.py A_day F_day ... (or V_day L_day), --out dir
import sys,os,numpy as np,scipy.ndimage as nd
from PIL import Image
G=np.load('bkm/lm_geo.npz'); MX={'day':6.,'night':3.}
def raster(g,res):
    c=f'./tmp_rsm_{g}.npz'
    if os.path.exists(c) and os.path.getmtime(c)>os.path.getmtime(f'bkm/{g}_lm.npy'): z=np.load(c); return z['i'],z['n']
    uv=np.load(f'bkm/{g}_lm.npy'); T=G[g+'t']; N=G[g+'n']; assert len(uv)==len(N)
    k=np.round(uv*res*64).astype('i8'); _,inv=np.unique(k[:,0]*10**7+k[:,1],return_inverse=True)
    p=np.arange(inv.max()+1)
    def f(x):
        while p[x]!=x: p[x]=p[p[x]]; x=p[x]
        return x
    for a,b,c_ in inv[T]:
        a=f(a); p[f(b)]=a; p[f(c_)]=a
    I=np.zeros((res,res),'i4'); NN=np.zeros((res,res,3),'f4')
    for t in T:
        q=uv[t]*res-.5; x0,y0=np.maximum(np.floor(q.min(0)).astype(int)-1,0); x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+2,res)
        X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1)); a,b,c_=q; d=(b[0]-a[0])*(c_[1]-a[1])-(c_[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        s=np.sign(d); m=np.ones(X.shape,bool)
        for u,v in((a,b),(b,c_),(c_,a)): m&= s*((v[0]-u[0])*(Y-u[1])-(v[1]-u[1])*(X-u[0]))>=-.5*np.hypot(*(v-u))
        I[y0:y1,x0:x1][m]=f(inv[t[0]])+1; NN[y0:y1,x0:x1][m]=N[t[0]]
    np.savez(c,i=I,n=NN); return I,NN
def fill(a,ok):
    i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); return a[tuple(i)]
def oidn(col,alb,nor):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; h,w=col.shape[:2]
    def im(n,a):
        i=bpy.data.images.new(n,w,h,float_buffer=True,is_data=True,alpha=False); i.pixels.foreach_set(np.dstack([a,np.ones((h,w))]).astype('f4').ravel()); i.update(); return i
    t=bpy.data.node_groups.new('c','CompositorNodeTree'); t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor'); sc.compositing_node_group=t
    d=t.nodes.new('CompositorNodeDenoise'); o=t.nodes.new('NodeGroupOutput')
    for n,a in(('Image',col),('Albedo',alb),('Normal',nor)):
        x=t.nodes.new('CompositorNodeImage'); x.image=im(n,a); t.links.new(x.outputs[0],d.inputs[n])
    t.links.new(d.outputs[0],o.inputs[0])
    sc.camera=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(sc.camera)
    sc.render.engine='BLENDER_WORKBENCH' if 0 else 'CYCLES'; sc.cycles.samples=1; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.use_compositing=True; sc.render.compositor_device='CPU'; sc.render.compositor_precision='FULL'
    sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_depth='32'; sc.view_settings.view_transform='Raw'
    f=os.path.abspath(f'tmp_dn{os.getpid()}.exr'); sc.render.filepath=f; bpy.ops.render.render(write_still=True)
    r=bpy.data.images.load(f); r.colorspace_settings.is_data=True; p=np.empty(w*h*r.channels,'f4'); r.pixels.foreach_get(p); return p.reshape(h,w,-1)[...,:3]
def texture(g,m,src=None,q=90):
    E=(np.load(f'bkm/{g}_{m}.npy') if src is None else src).astype('f4'); res=len(E); I,N=raster(g,res); cov=I>0
    print(g,m,'covered',cov.mean(),'lit outside islands',((E.max(2)>.01)&~nd.binary_dilation(cov,iterations=8)).mean(),flush=True)
    # fireflies: clamp to 3x the local median brightness
    l=E.mean(2); md=nd.median_filter(l,5); E*=np.minimum(1,(3*md+.03)/np.maximum(l,1e-5))[...,None]
    F=fill(E,cov); rng=np.random.default_rng(1); al=rng.random((I.max()+1,3))*.7+.2; J=fill(I,cov); D=oidn(F,al[J],fill(N,cov))
    D=np.maximum(D,0)
    # texels buried inside other objects are black: do not let them ring the object, borrow the nearest lit texel of the same island
    # A buried patch reads dead black AND has lit floor or wall right beside it; a dim corner is never fully zero
    dark=cov&(nd.uniform_filter(E.mean(2),5)<.0045*(6 if m=='day' else 3)/6)
    ok=cov&~nd.binary_dilation(dark,iterations=3)
    idx=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); same=I[tuple(idx)]==I; out=D[tuple(idx)]; bad=cov&~same; out[bad]=D[bad]
    # empty space: spread, then soften so it costs few bytes
    far=~nd.binary_dilation(cov,iterations=4)
    e=np.clip(out/MX[m],0,1)**(1/3); s=nd.gaussian_filter(e,(12,12,0)); e[far]=s[far]
    e=e*255; e=np.clip(e+rng.random(e.shape[:2])[...,None]-.5,0,255).round().astype('u1')
    return e
def verts(g,m,src=None):
    from scipy.spatial import cKDTree
    E=(np.load(f'bkm/{g}_{m}.npy') if src is None else src).astype('f4'); P=G[g+'p']; N=G[g+'n']; T=G[g+'t']
    # weld loops at the same point facing the same way, then diffuse along triangle edges and between near neighbours
    k=np.concatenate([np.round(P*2000).astype('i8'),np.round(N*3).astype('i8')],1); U,first,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); n=len(U)
    def avg(ix,v,w=None): 
        w=np.ones(len(ix)) if w is None else w; c=np.bincount(ix,w,n); return np.stack([np.bincount(ix,v[:,j]*w,n) for j in range(3)],1)/np.maximum(c,1e-9)[:,None]
    # robust: compress before averaging so one hot sample does not win
    L=np.cbrt(np.maximum(E,0)); A=avg(inv,L); X=P[first]; Y=N[first]; t=cKDTree(X)
    rad=.035 if g=='V' else .05
    a,b=t.query_pairs(rad,output_type='ndarray').T if n<400000 else (None,None)
    c=(Y[a]*Y[b]).sum(1); keep=c>.75; a,b,c=a[keep],b[keep],c[keep]; d=np.linalg.norm(X[a]-X[b],axis=1); pl=np.abs(((X[a]-X[b])*Y[a]).sum(1)); w=np.exp(-(d/(rad*.55))**2)*(c-.75)*4*(pl<.012)
    cnt=np.bincount(inv,minlength=n)
    for it in range(3):
        rg=np.exp(-((A[a]-A[b]).mean(1)/.13)**2)*w; S=A*.6; W=np.full(n,.6)
        ix=np.r_[a,b]; jx=np.r_[b,a]; ww=np.r_[rg,rg]; W+=np.bincount(ix,ww,n); S+=np.stack([np.bincount(ix,A[jx,j]*ww,n) for j in range(3)],1); A=S/W[:,None]
    print(g,m,'welded',len(P),'->',n,'pairs',len(a),flush=True)
    return (A**3)[inv].astype('f2')
if __name__=='__main__':
    out='../pages/site/room'; os.makedirs(out,exist_ok=True); os.makedirs('dist3m',exist_ok=True)
    for a in sys.argv[1:]:
        g,m=a.split('_'); src=None
        if not os.path.exists(f'bkm/{a}.npy'):   # stand-in evening until the real bake lands
            print('STAND-IN',a); d=np.load(f'bkm/{g}_day.npy').astype('f4'); l=d.mean(-1,keepdims=True); src=np.minimum(l,.8)**.7*np.array([1.,.55,.27])*.45
        if g in 'AF':
            e=texture(g,m,src); np.save(f'./tmp_em_{a}.npy',e); Image.fromarray(e[::-1]).save(f'{out}/{a}.webp',quality=93,method=6); print(a,os.path.getsize(f'{out}/{a}.webp')>>10,'KB',flush=True)
        else: np.save(f'bkm/{a}_clean.npy',verts(g,m,src))
