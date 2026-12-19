import * as T from '../vendor/three.module.min.js'
// A restrained macro lens. The center keeps native sample density; peripheral paper falls out of focus.
export function lens(renderer){
 const size=new T.Vector2(),target=new T.WebGLRenderTarget(2,2,{samples:2}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{picture:{value:target.texture},px:{value:size},blur:{value:1}},
 vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 uv0;
 uniform sampler2D picture;
 uniform vec2 px;
 uniform float blur;
 void main(){
  vec2 p=uv0-0.5;
  float edge=smoothstep(.221,.545,abs(p.y));
  vec2 dd=vec2(1./px.x,1./px.y)*edge*min(7.85,px.y*.0078)*blur;
  vec3 v=texture2D(picture,uv0).rgb;
  if(edge*blur>.018){
   vec3 b=v;
   for(int i=0;i<16;i++){
    float t=float(i)+.5;
    b+=texture2D(picture,uv0+vec2(cos(2.4*t),sin(2.4*t))*dd*sqrt(t/16.)).rgb;
   }
   v=b/17.;
  }
  v*=vec3(1.,1.025,1.068);
  v=mix(vec3(dot(v,vec3(.28,.57,.15))),v,1.058);
  v=v*(1.085-.373*dot(p,p));
  v+=vec3(.012,.007,.003)*smoothstep(.6,1.,uv0.y);
  gl_FragColor=vec4(max(vec3(0.),v),1.);
  #include <colorspace_fragment>
 }`})
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),m))
 return (world,cam,k)=>{renderer.getDrawingBufferSize(size);target.setSize(size.x,size.y);m.uniforms.blur.value=k
  renderer.setRenderTarget(target);renderer.render(world,cam)
  renderer.setRenderTarget(null);renderer.render(scene,camera)
 }
}
