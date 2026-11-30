(() => {
 const frame=document.querySelector('.hd-frame'), image=frame.querySelector('img'), canvas=frame.querySelector('canvas');
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false});
 if(!gl)return;
 const vertex='attribute vec2 xy;varying vec2 uv;void main(){gl_Position=vec4(xy,0.,1.);uv=vec2(xy.x*.5+.5,.5-xy.y*.5);}';
 const fragment=`precision highp float;
 varying vec2 uv;uniform sampler2D art;uniform float t;
 float patch(vec2 p,vec2 c,vec2 radius){return 1.-smoothstep(.8,1.12,length((p-c)/radius));}
 void main(){vec2 p=uv*500.;vec2 q=p;
 vec2 neck=p-vec2(249.,355.);
 q-=patch(p,vec2(250.,228.),vec2(128.,165.))*.012*(1.-cos(t))*vec2(-neck.y,neck.x);
 q.y-=2.*sin(t)*patch(p,vec2(75.,66.),vec2(69.,70.))+1.7*sin(t*2.)*patch(p,vec2(441.,189.),vec2(57.,59.))+1.2*sin(t*3.)*patch(p,vec2(44.,368.),vec2(34.,64.));
 q.y-=.95*sin(t*2.)*patch(p,vec2(355.,76.),vec2(58.,37.));
 q.y+=1.2*sin(t)*max(patch(q,vec2(215.,207.),vec2(34.,13.)),patch(q,vec2(291.,207.),vec2(34.,13.)));
 vec4 col=texture2D(art,q/500.);
 float blink=smoothstep(.978,1.,cos(t-2.5));
 vec2 eye=q-vec2(q.x<255.?218.:289.,242.);
 float ex=eye.x/17.;float edge=sqrt(max(0.,1.-ex*ex))*15.;
 float lid=-edge+2.*edge*blink;
 float cover=(1.-smoothstep(.94,1.,abs(ex)))*smoothstep(-edge-.4,-edge+.4,eye.y)*(1.-smoothstep(lid-.4,lid+.4,eye.y))*smoothstep(0.,.1,blink);
 col.rgb=mix(col.rgb,mix(vec3(.97,.68,.39),vec3(.23,.13,.08),1.-smoothstep(.1,1.25,abs(eye.y-lid))),cover);
 gl_FragColor=col;}`;
 function shader(type,source){const sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);return sh}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'xy');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
 for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR);
 const time=gl.getUniformLocation(program,'t');let visible=false,ready=false,raf=0;
 function draw(ms){raf=0;if(!visible||!ready||media.matches)return;
 const size=Math.min(1254,Math.ceil(frame.clientWidth*devicePixelRatio));if(canvas.width!==size){canvas.width=canvas.height=size;gl.viewport(0,0,size,size)}
 gl.uniform1f(time,ms%4000*Math.PI/2000);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);frame.classList.add('drawn');raf=requestAnimationFrame(draw)}
 function update(){cancelAnimationFrame(raf);frame.classList.remove('drawn');if(visible&&ready&&!media.matches)raf=requestAnimationFrame(draw)}
 image.decode().then(()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true;update()}).catch(()=>{});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(frame);media.addEventListener('change',update);
})();
