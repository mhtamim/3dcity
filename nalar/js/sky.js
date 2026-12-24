// Langit, matahari, bintang, awan, laut, dan siklus siang-malam.
import * as THREE from '../vendor/three.js';
import { ISLE } from './layout.js';
const lerp = THREE.MathUtils.lerp, sm = THREE.MathUtils.smoothstep;
// kunci waktu: [jam, zenit, cakrawala, cahaya matahari, kuat matahari, kuat langit, pencahayaan malam 0..1]
const KEY = [
  [0, 0x121c4a, 0x36457c, 0x9db4f0, .75, .8, 1], [4.6, 0x1b2456, 0x4a4f86, 0x9db4f0, .7, .8, 1], [5.8, 0x4a6bb0, 0xffb795, 0xffb27a, 1.4, .85, .5], [7.2, 0x3f8fd6, 0xbfe2ee, 0xffe2b8, 2.7, .95, 0],
  [11, 0x2b86d9, 0xb9e6f0, 0xfff4e0, 3.3, 1.05, 0], [14.5, 0x2f88d4, 0xc4e6ea, 0xffeccd, 3.2, 1.05, 0], [16.6, 0x3f7fc4, 0xffd9a0, 0xffc98a, 3, .95, 0], [17.7, 0x4a62b0, 0xffab7c, 0xff9a60, 2.2, .85, .45], [18.5, 0x34407e, 0xe0958a, 0xc48fa8, .9, .85, .9], [19.6, 0x18235a, 0x465088, 0x9db4f0, .75, .8, 1], [24, 0x121c4a, 0x36457c, 0x9db4f0, .75, .8, 1]];
export class Sky {
  constructor(scene, renderer) {
    this.scene = scene; this.r = renderer; this.hour = 16.1; this.speed = 1 / 55; this.override = null; this.night = 0; this.dir = new THREE.Vector3(); this.lastEnv = -9; this.shadowR = 70;
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .06; scene.add(this.sun, this.sun.target); this.setShadow(70);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a7f74, 1); scene.add(this.hemi); scene.fog = new THREE.Fog(0xffffff, 160, 1100);
    this.u = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new THREE.Vector3() }, night: { value: 0 }, t: { value: 0 }, clouds: { value: 1 } };
    const mat = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sun;uniform float night,t,clouds;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.62));float s=max(dot(v,sun),0.);
      c+=sunC*(pow(s,6.)*.16*(1.-y)+pow(s,48.)*.22)*(1.-night*.7);c+=sunC*smoothstep(.9994,.99965,s)*7.*(1.-night);
      if(clouds>.5&&v.y>.015){vec2 p=v.xz/(v.y+.16)*1.25+t*.006;float k=fb(p),w=smoothstep(.5,.82,k)*smoothstep(.015,.2,v.y);float l=smoothstep(.45,.95,fb(p+sun.xz*.22));vec3 lit=mix(vec3(1.),sunC,.45)*(1.-night*.86),sh=mix(hor,top,.45);c=mix(c,mix(lit,sh,l*.85),w*.88);}
      float sn=smoothstep(.5,1.,night);if(sn>.02&&v.y>0.){vec2 g=vec2(atan(v.z,v.x)*70.,asin(v.y)*90.);vec2 id=floor(g);float st=step(.988,h(id))*smoothstep(.34,.0,length(fract(g)-.5));c+=vec3(.9,.95,1.)*st*sn*(.55+.45*sin(t*2.+h(id)*40.))*smoothstep(0.,.25,v.y);vec3 mo=normalize(vec3(-.45,.52,-.62));float m=dot(v,mo);c+=vec3(1.,.96,.86)*smoothstep(.9991,.9994,m)*night*1.3+vec3(.35,.42,.6)*pow(max(m,0.),220.)*night*.5;}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat); this.dome.frustumCulled = false; this.dome.renderOrder = -10; scene.add(this.dome);
    this.envScene = new THREE.Scene(); const d2 = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), mat); this.envScene.add(d2);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(49, 20), this.envFloor = new THREE.MeshBasicMaterial({ color: 0x777777 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -1; this.envScene.add(fl);
    this.pm = new THREE.PMREMGenerator(renderer);
    this.water(scene); this.update(0, new THREE.Vector3(), true);
  }
  setShadow(R) { this.shadowR = R; const c = this.sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 420; c.updateProjectionMatrix(); }
  water(scene) {
    const g = new THREE.PlaneGeometry(4200, 4200, 1, 1); g.rotateX(-Math.PI / 2);
    this.wu = { ...this.u, cam: { value: new THREE.Vector3() } };
    const m = new THREE.ShaderMaterial({ uniforms: this.wu, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform vec3 top,hor,sunC,sun,cam;uniform float night,t;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float wv(vec2 p){return n(p*.16+t*.35)*.55+n(p*.42-t*.5)*.3+n(p*1.1+vec2(t,-t)*.8)*.15;}
      void main(){vec3 V=cam-w;float D=length(V);V/=D;vec2 p=w.xz;float e=.35,a=wv(p);float k=3.2/(1.+D*.02);vec3 N=normalize(vec3((a-wv(p+vec2(e,0.)))*k,1.,(a-wv(p+vec2(0.,e)))*k));
      float F=.04+.96*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 sky=mix(hor,top,pow(smoothstep(0.,.75,R.y),.62));
      float beach=smoothstep(38.,0.,w.z-294.)*step(0.,w.x)*step(270.,w.z)*step(w.x,286.);float isle=smoothstep(26.,0.,length(p-vec2(${ISLE.x}.,0.))-${ISLE.r}.);float sh=max(beach,isle);
      vec3 deep=mix(vec3(.012,.16,.22),vec3(.03,.42,.44),.35+.4*a),shal=vec3(.12,.62,.58);vec3 b=mix(deep,shal,sh)*(.12+.88*(1.-night))*(.6+.4*sunC);vec3 c=mix(b,sky,F*.8);
      float sp=pow(max(dot(R,sun),0.),260.);c+=sunC*sp*3.2*(1.-night*.6);float fo=smoothstep(.9,1.02,sh+.07*sin(t*.9+p.x*.09+a*6.)+(a-.5)*.12);c=mix(c,vec3(1.)*(1.-night*.75),fo*.55);
      c=mix(c,hor,smoothstep(250.,1500.,D));gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    this.sea = new THREE.Mesh(g, m); this.sea.position.y = -1.15; scene.add(this.sea);
  }
  sunAt(h) { const a = (h - 6) / 12 * Math.PI; return new THREE.Vector3(Math.cos(a), Math.sin(a) * .92, -.36 * Math.sin(a) - .12).normalize(); }
  update(dt, focus, force) {
    if (!this.override) this.hour = (this.hour + dt * this.speed) % 24;
    const H = this.override?.hour ?? this.hour; let k = 0; while (KEY[k + 1][0] < H) k++; const a = KEY[k], b = KEY[k + 1], f = sm((H - a[0]) / (b[0] - a[0]), 0, 1), C = (i, o) => o.set(a[i]).lerp(new THREE.Color(b[i]), f);
    C(1, this.u.top.value); C(2, this.u.hor.value); C(3, this.u.sunC.value); this.night = lerp(a[6], b[6], f); this.u.night.value = this.night; this.u.t.value += dt;
    const day = this.override?.dir || this.sunAt(H); this.u.sun.value.copy(day);
    // malam: cahaya bulan
    this.dir.copy(day.y > .06 ? day : new THREE.Vector3(-.45, .62, -.52).normalize()); this.sun.color.copy(this.u.sunC.value); this.sun.intensity = lerp(a[4], b[4], f) * (day.y > .06 ? sm(day.y, .06, .16) * .9 + .1 : sm(.06 - day.y, 0, .08) + .05);
    this.hemi.color.copy(this.u.top.value).lerp(this.u.hor.value, .55).lerp(new THREE.Color(1, 1, 1), .25).lerp(new THREE.Color(0x93a6dc), this.night * .55); this.hemi.intensity = lerp(a[5], b[5], f) * 1.05; this.scene.fog.color.copy(this.u.hor.value).lerp(this.u.top.value, .12);
    const q = this.shadowR * 2 / this.sun.shadow.mapSize.x * 4, fx = Math.round(focus.x / q) * q, fz = Math.round(focus.z / q) * q; this.sun.target.position.set(fx, 0, fz); this.sun.position.set(fx, 0, fz).addScaledVector(this.dir, 200);
    if (force || Math.abs(H - this.lastEnv) > .45) { this.lastEnv = H; this.envFloor.color.copy(this.u.hor.value).multiplyScalar(.32); const c = this.u.clouds.value; const old = this.env; this.env = this.pm.fromScene(this.envScene, .02, .1, 100); this.scene.environment = this.env.texture; old?.dispose(); this.u.clouds.value = c; }
    this.scene.environmentIntensity = lerp(.55, .75, this.night);
  }
  follow(cam) { this.dome.scale.setScalar(1); this.wu.cam.value.copy(cam.position); }
}
