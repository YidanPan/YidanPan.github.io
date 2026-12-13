// ImprovedCNN. Conv and BatchNorm are fused. Each output channel has a signed int8 weight scale.
let tensors;
function readModel() {
  const bytes = Uint8Array.from(atob(CHECKPOINT), c=>c.charCodeAt(0));
  let start=0;
  return [[32,9],[64,288],[128,3136],[10,128]].map(([rows,cols])=>{
    const bias=new Float32Array(bytes.buffer,start,rows);start+=4*rows;
    const scale=new Float32Array(bytes.buffer,start,rows);start+=4*rows;
    const q=new Int8Array(bytes.buffer,start,rows*cols);start+=rows*cols;
    const weight=new Float32Array(q.length);
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)weight[i*cols+j]=scale[i]*q[i*cols+j];
    return {weight,bias,cols,rows};
  });
}
function convPool(input,side,channels,layer){
  const stride=side+2, padSize=stride*stride,area=side*side,small=side/2;
  const pad=new Float32Array(padSize*channels);
  for(let c=0;c<channels;c++)for(let r=0;r<side;r++){
    const base=c*area+r*side;
    pad.set(input.subarray(base,base+side),c*padSize+(r+1)*stride+1);
  }
  const {weight:w,bias,rows,cols}=layer;
  const out=new Float32Array(rows*area/4);
  for(let oc=0;oc<rows;oc++)for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    let v=bias[oc],p=y*stride+x,k=oc*cols;
    for(let c=0;c<channels;c++,p+=padSize,k+=9){
      v+=pad[p]*w[k]+pad[p+1]*w[k+1]+pad[p+2]*w[k+2]+
         pad[p+stride]*w[k+3]+pad[p+stride+1]*w[k+4]+pad[p+stride+2]*w[k+5]+
         pad[p+2*stride]*w[k+6]+pad[p+2*stride+1]*w[k+7]+pad[p+2*stride+2]*w[k+8];
    }
    const i=oc*small*small+(y>>1)*small+(x>>1);
    if(v>out[i])out[i]=v;
  }
  return out;
}
function dense(input,layer,rectify){
  const {rows,cols,bias,weight}=layer;
  return Array.from({length:rows},(_,r)=>{
    let sum=bias[r];for(let j=0;j<cols;j++)sum+=input[j]*weight[r*cols+j];
    return rectify?Math.max(0,sum):sum;
  });
}
function predictDigit(pixels){
  if(!tensors)tensors=readModel();
  const input=Float32Array.from(pixels,p=>(p/255-.1307)/.3081);
  const s1=convPool(input,28,1,tensors[0]),s2=convPool(s1,14,32,tensors[1]);
  const logits=dense(dense(s2,tensors[2],true),tensors[3],false);
  const peak=Math.max(...logits),denom=logits.reduce((s,z)=>s+Math.exp(z-peak),0);
  return [logits.indexOf(peak),1/denom];
}
if(typeof document!=='undefined'){
 const canvas=document.getElementById('draw'),pen=canvas.getContext('2d',{willReadFrequently:true});
 const small=document.createElement('canvas');small.width=small.height=28;
 const ctx=small.getContext('2d',{willReadFrequently:true});
 const digit=document.getElementById('prediction'),prob=document.getElementById('certainty');
 pen.lineWidth=19;pen.lineJoin=pen.lineCap='round';pen.strokeStyle='#323955';
 let active=null;
 function clear(){pen.clearRect(0,0,280,280);digit.textContent='—';prob.textContent='';}
 function infer(){
   const a=pen.getImageData(0,0,280,280).data;
   let l=280,r=-1,t=280,b=-1;
   for(let y=0;y<280;y++)for(let x=0;x<280;x++){
     if(a[4*(y*280+x)+3]<20)continue;
     l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   }
   if(r<l)return;
   const w=r+1-l,h=b+1-t,k=20/Math.max(w,h),dw=Math.max(1,Math.round(w*k)),dh=Math.max(1,Math.round(h*k));
   ctx.clearRect(0,0,28,28);ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,l,t,w,h,Math.floor((28-dw)/2),Math.floor((28-dh)/2),dw,dh);
   const pixels=ctx.getImageData(0,0,28,28).data.filter((_,i)=>i%4===3);
   const [n,p]=predictDigit(pixels);digit.textContent=n;prob.textContent=(p*100).toFixed(1)+'%';
 }
 function point(e){
   const rect=canvas.getBoundingClientRect();
   return [(e.clientX-rect.left)*280/rect.width,(e.clientY-rect.top)*280/rect.height];
 }
 canvas.onpointerdown=e=>{
   if(active!==null||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);active=e.pointerId;
   const [x,y]=point(e);pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+.05,y+.05);pen.stroke();
 };
 canvas.onpointermove=e=>{if(e.pointerId===active){pen.lineTo(...point(e));pen.stroke()}};
 canvas.onlostpointercapture=e=>{if(e.pointerId===active){active=null;infer()}};
 document.getElementById('wipe').onclick=clear;
 const examples=['M55 64 Q122 50 218 59 Q157 153 110 235','M137 48 C53 61 50 219 124 228 C199 243 249 40 137 48','M66 88 C114 10 225 56 189 102 Q158 155 67 224 L225 224'];
 let idx=0;
 document.getElementById('sample').onclick=()=>{clear();pen.stroke(new Path2D(examples[idx++%examples.length]));infer()};
}
