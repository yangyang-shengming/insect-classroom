/* Dependency-free orthographic model viewer. A per-pixel depth buffer resolves
   crossing legs, studs and inset faces even when the camera is underneath. */
(() => {
  'use strict';
  const rad = Math.PI / 180;
  const clamp = (n,min,max) => Math.max(min,Math.min(n,max));
  const add = (a,b) => a.map((v,i)=>v+b[i]);
  const sub = (a,b) => a.map((v,i)=>v-b[i]);
  const times = (a,n) => a.map(v=>v*n);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = v => times(v,1/(Math.hypot(...v)||1));
  const origin = [0,0,0];
  const presets = { angle:[35,23], side:[0,0], top:[0,90], bottom:[0,-90] };

  function buildPart(part) {
    const points=[], faces=[], rounded=[];
    for (const shape of part.primitives) {
      const center = shape.center || (shape.from && times(add(shape.from,shape.to),.5)) || origin;
      const rgb = Number.parseInt(shape.color.slice(1),16);
      const color = [rgb>>16,(rgb>>8)&255,rgb&255];
      const indices = new Map();
      function index(p) {
        const key = p.join(',');
        if (!indices.has(key)) {
          indices.set(key,points.length);
          points.push(add(center,p));
        }
        return indices.get(key);
      }
      function face(verts, preserveWinding=false) {
        if(verts.length<3) return;
        let normal = unit(cross(sub(verts[1],verts[0]),sub(verts[2],verts[0])));
        if (!preserveWinding && dot(normal,verts[0])<0) normal=times(normal,-1);
        faces.push({indices:verts.map(index),normal,color,smooth:shape.type==='ellipsoid'});
      }
      if(shape.type==='mesh') {
        for(const poly of shape.faces) face(poly.map(i=>sub(shape.vertices[i],center)),true);
      } else if(shape.type==='box') {
        // Three planes meet through small bevels, giving even a yellow-on-yellow
        // joint a legible edge without drawing hidden wireframe lines.
        const h=times(shape.size,.5);
        const bevel=Math.min(.045,Math.min(...h)*.21);
        const corner=(sign,fixed)=>h.map((v,i)=>sign[i]*(i===fixed?v:v-bevel));
        const square=[[-1,-1],[1,-1],[1,1],[-1,1]];
        for(let axis=0;axis<3;axis++){
          const a=(axis+1)%3,b=(axis+2)%3;
          for(const side of [-1,1]) face(square.map(([sa,sb])=>{
            const sign=[];sign[axis]=side;sign[a]=sa;sign[b]=sb;return corner(sign,axis);
          }));
          for(const sa of [-1,1])for(const sb of [-1,1]){
            const lo=[],hi=[];lo[a]=hi[a]=sa;lo[b]=hi[b]=sb;lo[axis]=-1;hi[axis]=1;
            face([corner(lo,a),corner(hi,a),corner(hi,b),corner(lo,b)]);
          }
        }
        for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])
          face([0,1,2].map(i=>corner([x,y,z],i)));
      } else if(shape.type==='wedge') {
        const [x,y,z]=times(shape.size,.5), peak=(shape.rise||1)*x;
        const side=n=>[[-x,-y,n],[x,-y,n],[peak,y,n]];
        const lo=side(-z), hi=side(z);
        face(lo);face(hi);
        for(let i=0;i<3;i++) {const j=(i+1)%3;face([lo[i],lo[j],hi[j],hi[i]]);}
      } else if(shape.type==='cylinder') {
        const line=sub(shape.to,shape.from), axis=unit(line), half=Math.hypot(...line)/2;
        const u=unit(cross(axis,Math.abs(axis[1])>.8?[1,0,0]:[0,1,0])),v=cross(axis,u);
        const radius=shape.radius, end=shape.radiusEnd??radius;
        const bevel=Math.min(radius*.09,end*.09,half*.2,.035);
        const circle=(h,r)=>Array.from({length:20},(_,i)=>{
          const t=i*Math.PI/10;
          return add(times(axis,h),add(times(u,r*Math.cos(t)),times(v,r*Math.sin(t))));
        });
        const rings=[circle(-half,radius-bevel),circle(-half+bevel,radius),circle(half-bevel,end),circle(half,end-bevel)];
        face(rings[0]);face(rings[3]);
        for(let k=0;k<3;k++)for(let i=0;i<20;i++){
          const j=(i+1)%20;face([rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]]);
        }
      } else if(shape.type==='ellipsoid') {
        const [x,y,z]=times(shape.size,.5);
        const rings=[];
        for(let k=1;k<10;k++){
          const lat=Math.PI*k/10-Math.PI/2;
          rings.push(Array.from({length:20},(_,i)=>[x*Math.cos(lat)*Math.cos(i*Math.PI/10),y*Math.sin(lat),z*Math.cos(lat)*Math.sin(i*Math.PI/10)]));
        }
        for(let i=0;i<20;i++){
          const j=(i+1)%20;
          face([[0,-y,0],rings[0][i],rings[0][j]]);
          for(let k=0;k<rings.length-1;k++) face([rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]]);
          face([rings.at(-1)[i],rings.at(-1)[j],[0,y,0]]);
        }
        for(const idx of indices.values()) {
          const v=sub(points[idx],center);
          rounded.push({index:idx,color,normal:unit([v[0]/(x*x),v[1]/(y*y),v[2]/(z*z)])});
        }
      }
    }
    return {...part,points,faces,rounded,lights:new Uint32Array(points.length),projected:new Float32Array(points.length*3)};
  }

  // Interpolate depth across the actual triangle. A painter's distance sort
  // incorrectly hides the near half of a long wing when its far half crosses the body.
  function triangle(pts,a,b,c,color,owner,buffer,lights) {
    const {width,height,depth,pixels,owners}=buffer;
    let r=0,g=0,blue=0,dr1=0,dg1=0,db1=0,dr2=0,dg2=0,db2=0;
    if(lights) {
      const ca=lights[a],cb=lights[b],cc=lights[c];
      r=ca&255;g=(ca>>8)&255;blue=(ca>>16)&255;
      dr1=(cb&255)-r;dg1=((cb>>8)&255)-g;db1=((cb>>16)&255)-blue;
      dr2=(cc&255)-r;dg2=((cc>>8)&255)-g;db2=((cc>>16)&255)-blue;
    }
    a*=3;b*=3;c*=3;
    const x0=pts[a],y0=pts[a+1],z0=pts[a+2];
    const dx1=pts[b]-x0, dy1=pts[b+1]-y0, dz1=pts[b+2]-z0;
    const dx2=pts[c]-x0, dy2=pts[c+1]-y0, dz2=pts[c+2]-z0;
    const det=dx1*dy2-dy1*dx2;
    if(Math.abs(det)<.001) return;
    const xMin=Math.max(0,Math.ceil(Math.min(x0,pts[b],pts[c])-.5));
    const xMax=Math.min(width-1,Math.floor(Math.max(x0,pts[b],pts[c])-.5));
    const yMin=Math.max(0,Math.ceil(Math.min(y0,pts[b+1],pts[c+1])-.5));
    const yMax=Math.min(height-1,Math.floor(Math.max(y0,pts[b+1],pts[c+1])-.5));
    const ux=dy2/det,uy=-dx2/det,vx=-dy1/det,vy=dx1/det;
    const zx=dz1*ux+dz2*vx;
    for(let y=yMin;y<=yMax;y++){
      const row=y+.5-y0, col=xMin+.5-x0;
      let u=ux*col+uy*row, v=vx*col+vy*row, z=z0+u*dz1+v*dz2;
      for(let x=xMin,i=y*width+xMin;x<=xMax;x++,i++,u+=ux,v+=vx,z+=zx){
        if(u>=-.00001&&v>=-.00001&&u+v<=1.00001&&z>depth[i]){
          depth[i]=z;
          pixels[i]=lights ? (255<<24)|((blue+u*db1+v*db2)<<16)|((g+u*dg1+v*dg2)<<8)|(r+u*dr1+v*dr2) : color;
          owners[i]=owner;
        }
      }
    }
  }
  function shaded(rgb,nx,ny,nz) {
    const diffuse=Math.max(0,-.37*nx+.66*ny+.65*nz);
    const shine=Math.pow(Math.max(0,-.20*nx+.37*ny+.907*nz),24)*34;
    const gain=.71+.30*diffuse+.055*ny;
    const r=clamp(rgb[0]*gain+shine,0,255)|0,g=clamp(rgb[1]*gain+shine,0,255)|0,b=clamp(rgb[2]*gain+shine,0,255)|0;
    return (255<<24)|(b<<16)|(g<<8)|r;
  }

  function batches(parts,step,frame) {
    const staged=new Set(frame?.stagedParts||[]);
    const active=parts.filter(p=>p.step<=step || staged.has(p.id));
    const solid=active.filter(p=>!staged.has(p.id));
    const groups=[solid];
    for(const ids of frame?.groups||[]) {
      const group=active.filter(p=>ids.includes(p.id)&&staged.delete(p.id));
      if(group.length)groups.push(group);
    }
    for(const p of active)if(staged.has(p.id)) groups.push([p]);
    return groups.filter(g=>g.length);
  }
  function movement(groups,focus,joins) {
    const offsets=new Map();
    for(const group of groups) {
      if(group.length<2)continue; // Already a loose part on the table.
      for(const p of group){
        if(focus && !focus.has(p.id))continue;
        const join=joins.find(j=>j.cluster===p.cluster);
        // Move an already connected shell/wing through the same vector as
        // its other pieces. The pieces beneath it remain at their sockets.
        const delta=join ? (join.cluster==='shell'?[0,1.6,0]:[0,.64,join.offset[2]]) : p.explode;
        if(delta&&Math.hypot(...delta)>.0001)offsets.set(p.id,times(delta,1.5));
      }
    }
    return offsets;
  }
  function arrange(groups,portrait) {
    if(!groups.length)return [1,1];
    const [main,...staged]=groups;
    main.left=0;main.top=0;
    if(!staged.length)return [main.w,main.h];
    const gap=Math.max(.55,Math.min(1.7,main.w*.14));
    const columns=staged.length>2?2:staged.length;
    const widths=Array(columns).fill(0), heights=Array(Math.ceil(staged.length/columns)).fill(0);
    staged.forEach((g,i)=>{
      const row=Math.floor(i/columns),col=i%columns;
      widths[col]=Math.max(widths[col],g.w);heights[row]=Math.max(heights[row],g.h);
    });
    const prefix=(arr,i)=>arr.slice(0,i).reduce((a,v)=>a+v+gap*.65,0);
    const w=prefix(widths,widths.length)-gap*.65,h=prefix(heights,heights.length)-gap*.65;
    const totalW=portrait?Math.max(main.w,w):main.w+gap+w;
    const totalH=portrait?main.h+gap+h:Math.max(main.h,h);
    if(portrait)main.left=(totalW-main.w)/2;
    else main.top=(totalH-main.h)/2;
    staged.forEach((g,i)=>{
      const row=Math.floor(i/columns),col=i%columns;
      g.left=(portrait?(totalW-w)/2:main.w+gap)+prefix(widths,col)+(widths[col]-g.w)/2;
      g.top=(portrait?main.h+gap:(totalH-h)/2)+prefix(heights,row)+(heights[row]-g.h)/2;
    });
    return [totalW,totalH];
  }

  // Anchor each label to a visible surface. One rigid assembly shares a label.
  function drawPartNumbers(ctx,buffer,offsets) {
    const {owners,width,height,ratio}=buffer;
    const labels=new Map(),byPart=new Map();
    for(const [id,delta] of offsets) {
      const key=delta.join(',');
      if(!labels.has(key))labels.set(key,{ids:[],top:height,bottom:-1});
      const label=labels.get(key);
      label.ids.push(id);byPart.set(id,label);
    }
    const stride=Math.max(2,Math.round(3*ratio));
    for(let y=0;y<height;y+=stride)for(let x=0;x<width;x+=stride) {
      const id=owners[y*width+x];if(!id)continue;
      const label=byPart.get(id);if(!label)continue;
      if(y<label.top){label.top=y;label.topX=x;}
      if(y>label.bottom){label.bottom=y;label.bottomX=x;}
    }
    ctx.save();ctx.font=`bold ${12*ratio}px system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';
    const rows=[[],[]],padding=5*ratio,tagH=19*ratio;
    for(const label of labels.values()) {
      if(label.bottom<0)continue;
      const lower=label.top+label.bottom>height;
      const text=label.ids.join('·');
      rows[Number(lower)].push({text,x:lower?label.bottomX:label.topX,y:lower?label.bottom:label.top,w:ctx.measureText(text).width+padding*2});
    }
    rows.forEach((row,lower)=>{
      row.sort((a,b)=>a.x-b.x);
      let previous=padding;
      for(const tag of row) {
        tag.left=Math.max(previous,tag.x-tag.w/2);
        previous=tag.left+tag.w+padding;
      }
      let next=width-padding;
      for(let i=row.length-1;i>=0;i--) {
        const tag=row[i];tag.left=Math.min(tag.left,next-tag.w);next=tag.left-padding;
      }
      const y=lower?height-padding-tagH:padding;
      for(const tag of row) {
        const cx=tag.left+tag.w/2;
        ctx.lineWidth=ratio;ctx.strokeStyle='rgba(80,57,28,.73)';
        ctx.beginPath();ctx.moveTo(cx,y+(lower?0:tagH));ctx.lineTo(tag.x,tag.y);ctx.stroke();
        ctx.beginPath();ctx.arc(tag.x,tag.y,2*ratio,0,2*Math.PI);ctx.fillStyle='#8a491c';ctx.fill();
      }
      for(const tag of row) {
        ctx.beginPath();ctx.roundRect(tag.left,y,tag.w,tagH,tagH/2);
        ctx.fillStyle='#fff9ed';ctx.fill();ctx.strokeStyle='#af8e61';ctx.stroke();
        ctx.fillStyle='#55331e';ctx.fillText(tag.text,tag.left+tag.w/2,y+tagH*.52);
      }
    });
    ctx.restore();
  }

  class BrickOrbit {
    constructor(canvas,model,guide={}) {
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d');
      this.parts=model.parts.map(buildPart);
      this.joins=model.subassemblies||[];
      this.guide=guide;
      this.lastStep=guide.steps?.length||Math.max(...this.parts.map(p=>p.step));
      this.step=this.lastStep+1;
      this.yaw=presets.angle[0];this.pitch=presets.angle[1];
      this.zoom=1;this.view='angle';this.exploded=false;this.spread=0;this.animation=null;
      this.pointers=new Map();this.abort=new AbortController();
      this.layer=document.createElement('canvas');
      this.layerContext=this.layer.getContext('2d');
      this.reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
      this.invalidation=0;
      this.canvas.style.touchAction='none';
      if(!canvas.hasAttribute('tabindex'))canvas.tabIndex=0;
      if(!canvas.hasAttribute('aria-label'))canvas.setAttribute('aria-label','積木立體模型。拖曳或方向鍵旋轉，加減鍵縮放，Home 還原，E 分解或合起。');
      this.bindInputs();
      this.resize=new ResizeObserver(()=>this.requestDraw());
      this.resize.observe(canvas);
      this.setStep(this.step);
    }
    emit() {
      this.canvas.dispatchEvent(new CustomEvent('brick-orbit-change',{bubbles:true,detail:{step:this.step,view:this.view,zoom:this.zoom,exploded:this.exploded,canExplode:this.canExplode()}}));
    }
    requestDraw() {
      if(this.invalidation||this.abort.signal.aborted)return;
      this.invalidation=requestAnimationFrame(t=>{
        this.invalidation=0;
        if(this.animation){
          const elapsed=this.reduced.matches?1:clamp((t-this.animation.start)/360,0,1);
          const blend=elapsed*elapsed*(3-2*elapsed);
          this.spread=this.animation.from+(this.animation.to-this.animation.from)*blend;
          if(elapsed===1)this.animation=null;
        }
        this.draw();
        if(this.animation)this.requestDraw();
      });
    }
    setStep(n) {
      const step=Number(n);
      if(!Number.isFinite(step))return;
      this.step=clamp(Math.trunc(step),0,this.lastStep+1);
      const frame=this.guide.steps?.[this.step-1];
      this.groups=batches(this.parts,this.step,frame);
      this.focus=new Set(frame?.focusParts || (this.step<=this.lastStep?this.parts.filter(p=>p.step===this.step).map(p=>p.id):[]));
      this.offsets=movement(this.groups,this.step<=this.lastStep?this.focus:null,this.joins.filter(j=>j.attach===this.step));
      if(!this.canExplode()){this.spread=0;this.exploded=false;this.animation=null;}
      this.requestDraw();this.emit();
    }
    setExploded(on) {
      on=!!on;
      if(on===this.exploded || (on&&!this.canExplode()))return;
      this.exploded=on;
      if(this.reduced.matches){this.spread=Number(on);this.animation=null;}
      else this.animation={from:this.spread,to:Number(on),start:performance.now()};
      this.requestDraw();this.emit();
    }
    getExploded(){return this.exploded;}
    canExplode(){return this.offsets.size>0;}
    setView(view) {
      if(!Object.hasOwn(presets,view))return;
      this.view=view;
      [this.yaw,this.pitch]=presets[view];
      this.requestDraw();this.emit();
    }
    rotate(yawDeg,pitchDeg) {
      this.view='custom';this.yaw=(this.yaw+yawDeg)%360;this.pitch=clamp(this.pitch+pitchDeg,-90,90);
      this.requestDraw();this.emit();
    }
    zoomBy(factor) {
      if(!(factor>0))return;
      this.zoom=clamp(this.zoom*factor,.55,3.2);
      this.requestDraw();this.emit();
    }
    reset() {
      this.zoom=1;this.exploded=false;this.spread=0;this.animation=null;this.setView('angle');
    }
    destroy() {
      this.abort.abort();this.resize.disconnect();cancelAnimationFrame(this.invalidation);this.pointers.clear();
    }
    bindInputs() {
      const el=this.canvas;
      const on=(event,listener,opts={})=>el.addEventListener(event,listener,{signal:this.abort.signal,...opts});
      on('pointerdown',e=>{
        if(e.pointerType==='mouse'&&e.button!==0)return;
        el.setPointerCapture(e.pointerId);
        this.pointers.set(e.pointerId,[e.clientX,e.clientY]);el.style.cursor='grabbing';
      });
      on('pointermove',e=>{
        const old=this.pointers.get(e.pointerId);if(!old)return;
        const pos=[e.clientX,e.clientY];this.pointers.set(e.pointerId,pos);
        if(this.pointers.size===1)this.rotate(-(pos[0]-old[0])*.5,(pos[1]-old[1])*.46);
        else if(this.pointers.size===2) {
          const ref=[...this.pointers].find(([id])=>id!==e.pointerId)[1];
          const before=Math.hypot(ref[0]-old[0],ref[1]-old[1]);
          const after=Math.hypot(ref[0]-pos[0],ref[1]-pos[1]);
          if(before>3 && after>3)this.zoomBy(after/before);
        }
      });
      const release=e=>{this.pointers.delete(e.pointerId);if(!this.pointers.size)el.style.cursor='grab';};
      on('pointerup',release);on('pointercancel',release);on('lostpointercapture',release);
      on('wheel',e=>{if(!e.deltaY)return;e.preventDefault();this.zoomBy(e.deltaY<0?1.095:1/1.095);},{passive:false});
      on('keydown',e=>{
        const actions={ArrowLeft:()=>this.rotate(-12,0),ArrowRight:()=>this.rotate(12,0),ArrowUp:()=>this.rotate(0,10),
          ArrowDown:()=>this.rotate(0,-10),'+':()=>this.zoomBy(1.18),'=':()=>this.zoomBy(1.18),'-':()=>this.zoomBy(1/1.18),
          Home:()=>this.reset(),e:()=>this.setExploded(!this.exploded),E:()=>this.setExploded(!this.exploded)};
        if(e.ctrlKey||e.metaKey||e.altKey||!Object.hasOwn(actions,e.key))return;
        e.preventDefault();e.stopPropagation();actions[e.key]();
      });
      el.style.cursor='grab';
    }
    sizeBuffer() {
      const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
      if(w<2||h<2)return null;
      const ratio=Math.min((devicePixelRatio||1)*1.35,2,Math.sqrt(980000/(w*h)));
      const width=Math.max(2,Math.round(w*ratio)),height=Math.max(2,Math.round(h*ratio));
      if(!this.buffer||this.buffer.width!==width||this.buffer.height!==height) {
        this.canvas.width=this.layer.width=width;this.canvas.height=this.layer.height=height;
        const data=this.layerContext.createImageData(width,height);
        this.buffer={width,height,ratio,data,pixels:new Uint32Array(data.data.buffer),owners:new Uint16Array(width*height),depth:new Float32Array(width*height)};
      }
      return this.buffer;
    }
    draw() {
      const buffer=this.sizeBuffer();if(!buffer)return;
      const {width,height,depth,owners,pixels}=buffer;
      const ctx=this.ctx;
      ctx.clearRect(0,0,width,height);
      depth.fill(-Infinity);owners.fill(0);pixels.fill(0);
      const focus=this.focus;
      const yaw=this.yaw*rad,pitch=this.pitch*rad;
      const right=[Math.cos(yaw),0,-Math.sin(yaw)],forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
      const up=cross(forward,right);
      const groups=this.groups.map(parts=>{
        let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
        for(const p of parts){
          const offset=this.offsets.get(p.id)||origin;
          const dx=dot(right,offset),dy=dot(up,offset),dz=dot(forward,offset);
          for(let k=0;k<p.points.length;k++){
            const point=p.points[k],i=3*k;
            const x=dot(right,point),y=-dot(up,point);
            p.projected[i]=x+dx*this.spread;p.projected[i+1]=y-dy*this.spread;p.projected[i+2]=dot(forward,point)+dz*this.spread;
            // Keep the fitted frame stable while the new piece moves. For the
            // completed model only, fit to the current whole-model spread.
            const full=this.step>this.lastStep;
            const fx=full?p.projected[i]:x,fy=full?p.projected[i+1]:y;
            x0=Math.min(x0,fx,full?fx:x+dx);x1=Math.max(x1,fx,full?fx:x+dx);
            y0=Math.min(y0,fy,full?fy:y-dy);y1=Math.max(y1,fy,full?fy:y-dy);
          }
        }
        return {parts,x0,y0,w:Math.max(.01,x1-x0),h:Math.max(.01,y1-y0)};
      });
      const [planW,planH]=arrange(groups,width<height*.98);
      const scale=Math.min(width*.80/Math.max(1.25,planW),height*.78/Math.max(1.25,planH))*this.zoom;
      const left=(width-planW*scale)/2, top=(height-planH*scale)/2;
      for(const group of groups) {
        const px=left+(group.left-group.x0)*scale, py=top+(group.top-group.y0)*scale;
        this.shadow(left+(group.left+group.w*.50)*scale,top+(group.top+group.h)*scale,group.w*scale);
        for(const p of group.parts){
          const pts=p.projected;
          for(let i=0;i<pts.length;i+=3){pts[i]=pts[i]*scale+px;pts[i+1]=pts[i+1]*scale+py;}
          for(const v of p.rounded){
            p.lights[v.index]=shaded(v.color,dot(v.normal,right),dot(v.normal,up),dot(v.normal,forward));
          }
          for(const f of p.faces){
            const nz=dot(f.normal,forward);if(nz<=.0001)continue;
            const color=shaded(f.color,dot(f.normal,right),dot(f.normal,up),nz);
            const poly=f.indices;
            for(let k=1;k<poly.length-1;k++)triangle(pts,poly[0],poly[k],poly[k+1],color,p.id,buffer,f.smooth?p.lights:null);
          }
        }
      }
      // Highlight visible boundaries only. Edges hidden by another part remain hidden.
      const activeEdge=Math.max(1,Math.round(1.65*buffer.ratio));
      const activeRow=width*activeEdge;
      for(let y=activeEdge;y<height-activeEdge;y++)for(let x=activeEdge,i=y*width+activeEdge;x<width-activeEdge;x++,i++){
        const id=owners[i];
        if(!id)continue;
        const active=focus.has(id),e=active?activeEdge:1,row=active?activeRow:width;
        if(id===owners[i-e]&&id===owners[i+e]&&id===owners[i-row]&&id===owners[i+row])continue;
        const c=pixels[i],r=c&255,g=(c>>8)&255,b=(c>>16)&255;
        if(active)pixels[i]=(255<<24)|((b*.32+12)<<16)|((g*.35+83)<<8)|(r*.35+150);
        else pixels[i]=(255<<24)|((b*.83)<<16)|((g*.83)<<8)|(r*.83);
      }
      this.layerContext.putImageData(buffer.data,0,0);ctx.drawImage(this.layer,0,0);
      if(this.exploded&&this.spread>=.99&&this.step<=this.lastStep)drawPartNumbers(ctx,buffer,this.offsets);
    }
    shadow(x,y,width) {
      const ctx=this.ctx;
      ctx.save();ctx.translate(x,y+width*.008);ctx.scale(Math.max(3,width*.55),Math.max(2,width*.052));
      const g=ctx.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'rgba(45,43,32,.19)');g.addColorStop(1,'rgba(45,43,32,0)');
      ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
  }
  window.BrickOrbit=BrickOrbit;
})();
