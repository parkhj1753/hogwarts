import * as T from './three.js'
export function software(canvas){
const ctx=canvas.getContext('2d'),cache=new Map(),M=new T.Matrix4(),color=new T.Color()
let frustum=new T.Frustum(),W,H,F,buf,zbuf,img,lights=[],view
function texture(m){
 if(!m?.image)return null
 if(cache.has(m))return cache.get(m)
 let c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=512;g.drawImage(m.image,0,0,512,512)
 let data=new Uint32Array(g.getImageData(0,0,512,512).data.buffer);cache.set(m,data);return data
}
function tri(ax,ay,az,au,av,bx,by,bz,bu,bv,cx,cy,cz,cu,cv,tex,r,g,b){
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
 if(x0>x1||y0>y1)return
 let den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(den>=0)return
 let da=(by-cy)/den,db=(cy-ay)/den,ea=(cx-bx)/den,eb=(ax-cx)/den
 for(let y=y0;y<=y1;y++){
 let a=da*(x0-cx)+ea*(y-cy),d=db*(x0-cx)+eb*(y-cy),i=y*W+x0
 for(let x=x0;x<=x1;x++,i++,a+=da,d+=db){
 let e=1-a-d;if(a<-.00001||d<-.00001||e<-.00001)continue
 let z=a*az+d*bz+e*cz;if(z<=zbuf[i])continue
 let col=tex?tex[((Math.floor(-(av*a+bv*d+cv*e)*512/z)&511)<<9)+(Math.floor((au*a+bu*d+cu*e)*512/z)&511)]:0xffffffff
 if(!(col>>>24))continue
 zbuf[i]=z;buf[i]=0xff000000|Math.min(255,(col&255)*r)|(Math.min(255,((col>>8)&255)*g)<<8)|(Math.min(255,((col>>16)&255)*b)<<16)
 }}}
function mesh(o){
 let geom=o.geometry,A=geom.attributes,pos=A.position.array,uv=A.uv.array,n=A.normal.array,idx=geom.index?.array,m=o.material,tex=texture(m.map)
 M.multiplyMatrices(view,o.matrixWorld);let t=M.elements,h=o.matrixWorld.elements
 let vertex=geom.tmp??=new Float32Array(A.position.count*5)
 for(let j=0,k=0,l=0;j<pos.length;j+=3,k+=5,l+=2){
 let x=pos[j],y=pos[j+1],z=pos[j+2],q=-(t[2]*x+t[6]*y+t[10]*z+t[14])
 vertex[k]=t[0]*x+t[4]*y+t[8]*z+t[12];vertex[k+1]=t[1]*x+t[5]*y+t[9]*z+t[13];vertex[k+2]=q;vertex[k+3]=uv[l];vertex[k+4]=uv[l+1]
 }
 color.copy(m.color).convertLinearToSRGB()
 for(let i=0,end=idx?idx.length:A.position.count;i<end;i+=3){
 let a=idx?idx[i]*5:i*5,b=idx?idx[i+1]*5:a+5,c=idx?idx[i+2]*5:a+10,v=vertex
 let z=v[a+2],u=v[b+2],w=v[c+2]
 if(z<.06&&u<.06&&w<.06)continue
 let x=v[a],y=v[a+1],X=v[b],Y=v[b+1],s=v[c],l=v[c+1]
 if((X*y-Y*x)*w+(s*Y-l*X)*z+(x*l-y*s)*u>=0)continue
 let far=Math.max(z,u,w),fw=far*W/(2*F),fh=far*H/(2*F)
 if(Math.min(x,X,s)>fw||Math.max(x,X,s)<-fw||Math.min(y,Y,l)>fh||Math.max(y,Y,l)<-fh)continue
 let r=color.r,g=color.g,bl=color.b
 if(!m.isMeshBasicMaterial){
 let j=a/5*3,k=Math.max(0,-.8*n[j]+.54*n[j+1]+.19*n[j+2])
 r*=.54+.68*k;g*=.59+.41*k;bl*=.8+.2*k
 if(far<45||Math.min(z,u,w)<15){
 let px=(pos[j]+pos[b/5*3]+pos[c/5*3])/3+h[12],py=(pos[j+1]+pos[b/5*3+1]+pos[c/5*3+1])/3+h[13],pz=(pos[j+2]+pos[b/5*3+2]+pos[c/5*3+2])/3+h[14]
 for(let light of lights){let p=light.position,d=(p.x-px)**2+(p.y-py)**2+(p.z-pz)**2
 if(d<light.distance**2){let f=.019*light.intensity/(1+d*.14);r+=f*light.color.r;g+=f*light.color.g;bl+=f*light.color.b}}
 }}
 if(Math.min(z,u,w)<.06){
 let out=[],prev=c
 for(let cur of [a,b,c]){
 let depth=v[cur+2],pd=v[prev+2]
 if((depth>=.06)!=(pd>=.06)){let k=(.06-pd)/(depth-pd);for(let j=0;j<5;j++)out.push(v[prev+j]+k*(v[cur+j]-v[prev+j]))}
 if(depth>=.06)for(let j=0;j<5;j++)out.push(v[cur+j]);prev=cur}
 v=out;a=0;b=5;c=10
 }
 for(;;){
 let A=1/v[a+2],B=1/v[b+2],D=1/v[c+2]
 tri(W/2+F*v[a]*A,H/2-F*v[a+1]*A,A,v[a+3]*A,v[a+4]*A,W/2+F*v[b]*B,H/2-F*v[b+1]*B,B,v[b+3]*B,v[b+4]*B,W/2+F*v[c]*D,H/2-F*v[c+1]*D,D,v[c+3]*D,v[c+4]*D,tex,r,g,bl)
 if(v===vertex||c+5>=v.length)break;b=c;c+=5
 }
 }}
return {setPixelRatio(){},setSize(w,h){
 let k=Math.min(1,Math.sqrt(650000/(w*h)));W=canvas.width=Math.floor(w*k);H=canvas.height=Math.floor(h*k);canvas.style.width='100%';canvas.style.height='100%';img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W*H)
},render(scene,cam){
 scene.updateMatrixWorld();cam.updateMatrixWorld();view=cam.matrixWorldInverse;F=H/2*cam.projectionMatrix.elements[5]
 let sky=scene.background.image;ctx.fillStyle='#48446a';ctx.fillRect(0,0,W,H)
 if(sky){let width=2*Math.PI*F,offset=((cam.rotation.y/(2*Math.PI))%1)*width-W/2
 for(let i=-2;i<=2;i++)ctx.drawImage(sky,offset+i*width,H/2+cam.rotation.x*F-width/4,width,width/2)}
 buf.set(new Uint32Array(ctx.getImageData(0,0,W,H).data.buffer));zbuf.fill(0);lights=scene.children.filter(o=>o.isPointLight)
 frustum.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix,view));scene.traverseVisible(o=>{if(o.isMesh&&frustum.intersectsObject(o))mesh(o)})
 ctx.putImageData(img,0,0);ctx.globalCompositeOperation='lighter'
 scene.traverseVisible(o=>{if(!o.isSprite)return;let t=M.multiplyMatrices(view,o.matrixWorld).elements,z=-t[14];if(z<.1)return
 let x=Math.round(W/2+F*t[12]/z),y=Math.round(H/2-F*t[13]/z),d=F*o.scale.x/z
 if(x>=0&&x<W&&y>=0&&y<H&&zbuf[y*W+x]>1/Math.max(.03,z-.6))return
 ctx.drawImage(o.material.map.image,x-d/2,y-d/2,d,d)})
 ctx.globalCompositeOperation='source-over'
}}
}
