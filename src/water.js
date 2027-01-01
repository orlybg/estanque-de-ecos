import * as T from 'three'
import { mesh, square } from './art.js'

// The surface is drawn in pond coordinates. Each impulse displaces the
// reflection and paints a moving pair of bright and dark wave fronts.
export function water(root) {
  const waves = Array.from({ length: 10 }, () => new T.Vector4(0, 0, -20, 0))
  let cursor = 0
  const uniforms = {
    time: { value: 0 },
    size: { value: new T.Vector2() },
    wave: { value: waves },
    season: { value: 0 },
  }
  const surface = mesh(
    root,
    square,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `
      varying vec2 st;
      void main() {
        st=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 st;
      uniform vec2 size;
      uniform float time,season;
      uniform vec4 wave[10];
      float rand(vec2 p) {
        vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 k=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(rand(k),rand(k+vec2(1,0)),f.x),mix(rand(k+vec2(0,1)),rand(k+1.),f.x),f.y);
      }
      float fbm(vec2 p){
        mat2 m=mat2(1.64,1.19,-1.19,1.64);
        return .53*noise(p)+.27*noise(m*p)+.135*noise(m*m*p)+.065*noise(m*m*m*p);
      }
      void main(){
        vec2 p=st*size;
        float t=time*.26;
        float rings=0.;
        for(int i=0;i<10;i++){
          vec4 w=wave[i];
          float a=(time-w.z);
          if(a>0. && a<2.6) {
            vec2 d=p-w.xy;
            float r=length(d)-.09-sqrt(a)*1.17;
            float s=(1.-smoothstep(.0,2.6,a))*w.w;
            rings+=(exp(-abs(r)*84.)-.32*exp(-abs(r+.045)*38.)+.28*exp(-abs(r+.16)*67.))*s;
            p+=d*.032*sin(r*41.)*s*exp(-abs(r)*6.);
          }
        }
        float drift=fbm(p*.65+vec2(t*.22,0));
        vec2 q=p+vec2(drift,noise(p*1.1-t*.16))*.44;
        float depth=fbm(q*.413+11.);
        float caustic=fbm(1.18*q+vec2(t*.09,t*.21)+drift);
        float caustic2=fbm(q*1.02-vec2(t*.13,t*.07));
        float light=exp(-dot(st+vec2(.06,.045),st+vec2(.06,.045))*4.1);
        float shore=smoothstep(.15,.64,length(st*vec2(.94,1.04)));
        vec3 lagoon=mix(vec3(.02,.144,.184),vec3(.026,.35,.36),light*depth*1.38);
        lagoon+=vec3(.011,.072,.072)*(depth*2.-.85);
        lagoon+=vec3(.006,.052,.047)*(caustic-.52)*2.;
        lagoon=mix(lagoon,vec3(.004,.064,.093),shore*.73);
        // The shadow of foliage breaks up the reflection of the sky.
        vec2 sun=st+vec2(.18,.34);
        float sky=exp(-3.9*dot(sun,sun));
        float fleck=fbm(q*.69+fbm(p*1.7+t*.12)*2.+1.3);
        float canopy=smoothstep(.43,.84,fleck)*sky;
        float beam=st.x-.49*st.y+.09;
        float shafts=pow(noise(vec2(beam*19.,t*.08)),2.)*sky;
        lagoon+=vec3(.157,.265,.206)*(canopy+.26*shafts);
        float line1=abs(caustic-.49), line2=abs(caustic2-.53);
        float net=pow(max(.0,1.-min(line1,line2)*11.),3.);
        lagoon+=vec3(.134,.251,.2)*net*(.08+canopy+shafts*.27)*smoothstep(.28,.75,depth);
        float gloss=smoothstep(.61,.89,noise(q*vec2(1.7,8.)+t*.29)*.45+fleck*.55);
        lagoon+=vec3(.21,.34,.30)*gloss*sky*(.2+canopy);
        lagoon=mix(lagoon,lagoon.bgr*vec3(.8,.83,1.3)+vec3(0.,0.,.24),.13*season);
        lagoon+=rings*vec3(.52,.76,.67);
        lagoon+=(rand(gl_FragCoord.xy)-.5)*.024;
        gl_FragColor=vec4(lagoon,1.);
      }`,
    }),
    0,
    -0.68,
    0
  )
  return {
    resize(v) {
      surface.scale.set(v.w + 2, 1, v.h + 2)
      uniforms.size.value.set(v.w + 2, v.h + 2)
    },
    clear() {
      waves.forEach((w) => (w.z = -20))
    },
    ripple(x, z, time, power = 0.44) {
      waves[cursor++ % waves.length].set(x, z - 0.31, time, power)
    },
    update(time, season) {
      uniforms.time.value = time
      uniforms.season.value += 0.009 * (season - uniforms.season.value)
    },
  }
}
