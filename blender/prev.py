from build import *
import sys,time
t=time.time(); S=dict(photo=((9.3,2.6,1.5),(12.6,1.3,1.35)),window=((6.5,3.6,1.6),(6.6,.2,1.1)),yard=((9.7,3.9,1.7),(12,7,1.2)),booth=((4.2,6.6,1.6),(.9,9.6,1.1)),party=((9.6,8.9,1.6),(12.6,8.8,1.1)),hero=((3.0,.95,1.62),(6.6,6.6,1.25)),court=((8.6,2.2,1.6),(11.6,6.2,1.3)),counter=((4.6,2.2,1.6),(.6,6.0,1.4)))
for a in sys.argv[1:]:
    n,m=a.split(':'); shot(f'{n}_{m}',m,*S[n],20,(800,450),20); print(n,m,time.time()-t,flush=True)
