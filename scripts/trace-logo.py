# Turns brand/jansma-logo.png into src/ui/logo-paths.ts. Needs: pip install opencv-python-headless scipy
import numpy as np, cv2
from scipy.ndimage import gaussian_filter1d as gf
im=cv2.imread('brand/jansma-logo.png')[...,::-1].astype(float); S=4; out={}
def seg(p,sig,tol):
    a,b=p[0],p[-1]; L=np.linalg.norm(b-a); n=len(p)
    if n<4: return np.array([a,b]),True
    d=np.abs((b-a)[0]*(p[:,1]-a[1])-(b-a)[1]*(p[:,0]-a[0]))/max(L,1e-6)
    if L>1 and d.max()<tol: return np.array([a,b]),True
    # smooth against the straight chord so that both ends stay put
    t=np.linspace(0,1,n)[:,None]; c=a+(b-a)*t; r=p-c; q=np.stack([gf(np.r_[-r[1:][::-1,i],r[:,i],-r[:-1][::-1,i]],min(sig,n/6))[n-1:2*n-1] for i in(0,1)],1)
    return c+q,False
def tr(box,name,k,area,d,ang,sig,tol,step,blur=2.2):
    x0,y0,x1,y1=box; a=im[y0:y1,x0:x1]; g=np.clip(a[...,0]*1.5-a[...,1]*.55,0,255).astype('uint8')
    g=cv2.GaussianBlur(cv2.resize(g,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC),(0,0),blur); m=(g>k).astype('uint8')
    if name=='emblem': m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),'uint8'))
    cs,_=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); s=''
    for c in cs:
        if cv2.contourArea(c)<area*S*S: continue
        p=c[:,0].astype(float)
        seglen=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[p,p[:1]],axis=0),axis=1))]; N=int(seglen[-1]/2); u=np.linspace(0,seglen[-1],N,endpoint=False)
        pp=np.r_[p,p[:1]]; p=np.stack([np.interp(u,seglen,pp[:,i]) for i in(0,1)],1)/S; q=np.stack([gf(p[:,i],1.5,mode='wrap') for i in(0,1)],1)
        D=max(2,int(d*S/2)); v1=q-np.roll(q,D,0); v2=np.roll(q,-D,0)-q
        th=np.degrees(np.abs(np.angle((v2[:,0]+1j*v2[:,1])*np.conj(v1[:,0]+1j*v1[:,1]))))
        cor=[i for i in range(N) if th[i]>ang and th[i]>=max(th[(i+j)%N] for j in range(-D,D+1)) and th[i]>max(th[(i+j)%N] for j in range(-D,0))]
        if not cor:
            q=np.stack([gf(p[:,i],min(sig,N/14) if name!='tag' else sig,mode='wrap') for i in(0,1)],1); pts=q[::max(1,int(step*S/2))]
        else:
            segs=[]
            for i,c0 in enumerate(cor):
                c1=cor[(i+1)%len(cor)]; idx=np.arange(c0,c1+1 if c1>c0 else c1+N+1)%N; segs.append(seg(q[idx],sig,tol))
            pts=[]
            for s0,line in segs:
                st=max(1,int(step*S/2)); pts+=list(s0[:1] if line else s0[:-1][::st])
            pts=np.array(pts)
        s+='M'+' '.join(f'{x+x0-767:.1f},{y+y0-448:.1f}'.replace('.0,',',') for x,y in pts)+'Z'
    out[name]=s; print(name,s.count('M'),len(s),s.count(' '))
tr((220,110,1310,520),'emblem',100,60,8,42,26*2,.8,9)
tr((250,560,1290,705),'word',105,20,5,32,14,1.3,4,2.6)
tr((235,745,1325,795),'tag',105,3,3,999,1.6,.9,2.5,1.6)
open('src/ui/logo-paths.ts','w').write('// Traced from brand/jansma-logo.png. The origin is the centre of the logo, one unit is one image pixel, and y points down.\n'+''.join(f"export const {k.upper()} = '{v}'\n" for k,v in out.items()))
