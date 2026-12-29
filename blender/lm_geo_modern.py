# caches the geometry the light clean-up needs (run once per scene version)
from build_modern import *
o={}
for g in 'AFV':
    me=OB[g].data; nl=len(me.loops); vi=np.empty(nl,'i4'); me.loops.foreach_get('vertex_index',vi)
    co=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',co); no=np.empty(nl*3,'f4'); me.corner_normals.foreach_get('vector',no)
    me.calc_loop_triangles(); nt=len(me.loop_triangles); tl=np.empty(nt*3,'i4'); me.loop_triangles.foreach_get('loops',tl)
    o[g+'p']=co.reshape(-1,3)[vi]; o[g+'n']=no.reshape(-1,3); o[g+'t']=tl.reshape(-1,3)
np.savez('bkm/lm_geo.npz',**o)
