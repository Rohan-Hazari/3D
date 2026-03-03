import type { Sketch, SketchSettings } from "ssam";
import { ssam } from "ssam";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import Stats from "three/examples/jsm/libs/stats.module.js";
import {
  Fn,
  normalLocal,
  vec4,
  positionLocal,
  positionWorld,
  vec2,
  vec3,
  mix,
  smoothstep,
  cameraProjectionMatrix,
  uniform,
  distance,
  texture,
  uv,
  screenUV,
  modelViewMatrix,
  varying,
  float,
  cos,
  sRGBTransferEOTF,
  sin,
  mx_timer,
} from "three/tsl";
import {
  BoxGeometry,
  Color,
  Mesh,
  MeshStandardNodeMaterial,
  NodeMaterial,
  PerspectiveCamera,
  Scene,
  WebGPURenderer,
} from "three/webgpu";
import model from "../reliefs_high_compressed.glb?url";
import marbleUrl from "./assets/plaster.jpg?url";
import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/Addons.js";
//@ts-ignore
import { TrailCanvas } from "./trail.js";

const sketch: Sketch<"webgpu"> = async ({
  wrap,
  canvas,
  width,
  height,
  pixelRatio,
}) => {
  if (import.meta.hot) {
    import.meta.hot.dispose(() => wrap.dispose());
    import.meta.hot.accept(() => wrap.hotReload());
  }

  const renderer = new WebGPURenderer({ canvas, antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(new Color(0x000000), 1);
  await renderer.init();

  const raycaster = new THREE.Raycaster();

  const camera = new PerspectiveCamera(50, width / height, 0.1, 1000);
  camera.position.set(0, 0, 15);
  camera.lookAt(0, 0, 0);

  const controls = new OrbitControls(camera, renderer.domElement);

  const stats = new Stats();
  document.body.appendChild(stats.dom);

  const scene = new Scene();

  // START OF THE CODE
  // =======================================

  const dracoLoader = new DRACOLoader();
  dracoLoader.setDecoderPath(
    "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
  );

  const materials = [];

  const ambientLight = new THREE.AmbientLight(0xffffff, 1.1);
  scene.add(ambientLight);

  // 2. Directional Light: This creates the shadows and highlights needed to see the "pop"
  const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
  sunLight.position.set(5, 5, 5); // Position it to the side to see the depth
  scene.add(sunLight);

  const textureLoader = new THREE.TextureLoader();
  const marbleJPG = textureLoader.load(marbleUrl, () => {
    // This runs AFTER the image loads
    console.log("Marble texture loaded!");
  });
  marbleJPG.flipY = false;
  marbleJPG.colorSpace = THREE.SRGBColorSpace;

  const trail = new TrailCanvas(width, height);

  let canv = trail.canvas;
  canv.style.position = "absolute";
  canv.style.top = "0";
  canv.style.left = "0";
  canv.style.zIndex = "1000";
  canv.style.width = "200px";
  canv.style.height = `${(200 * height) / width}px`;
  document.body.appendChild(canv);

  let trailTexture = new THREE.Texture(trail.getTexture());
  trailTexture.flipY = false;
  trailTexture.needsUpdate = true;

  const mouse = new THREE.Vector3();
  const mouse2D = new THREE.Vector2();
  const uMouse = uniform(mouse, "vec3");

  let dummy = new THREE.Mesh(
    new THREE.PlaneGeometry(19, 19),
    new THREE.MeshBasicMaterial({ color: 0x000000 }),
  );
  document.addEventListener("mousemove", (e) => {
    let mouseX = (e.clientX / width) * 2 - 1;
    let mouseY = -(e.clientY / height) * 2 + 1;
    mouse.set(mouseX, mouseY, 0);
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);
    const intersects = raycaster.intersectObjects([dummy]);
    mouse2D.set(e.clientX, e.clientY);
    if (intersects.length > 0) {
      uMouse.value.copy(intersects[0].point);
    }
  });

  const loader = new GLTFLoader();
  loader.setDRACOLoader(dracoLoader);
  loader.load(model, (gltf) => {
    const model = gltf.scene;
    model.position.set(-3, -1, 3);
    scene.add(model);

    gltf.scene.traverse((child) => {
      if (child instanceof Mesh) {
        let material = new MeshStandardNodeMaterial();
        let texture1 = child.material.map;
        let texture2 = child.material.emissiveMap;
        let uvscreen = varying(vec2(0, 0));

        const palette = Fn(({ t }) => {
          const a = vec3(0.5, 0.5, 0.5);
          const b = vec3(0.5, 0.5, 0.5);
          const c = vec3(1, 1, 1);
          const d = vec3(0, 0.1, 0.2);
          return a.add(b.mul(cos(float(6.283185).mul(c.mul(t).add(d)))));
        });

        const sRGBTransferOETF = Fn(([color]) => {
          const a = color.pow(0.41666).mul(1.055).sub(0.055);
          const b = color.mul(12.92);
          const factor = color.lessThanEqual(0.0031308);
          const rgbResult = mix(a, b, factor);

          return rgbResult;
        });

        // vertex shader
        material.positionNode = Fn(() => {
          const pos = positionLocal;
          const ndc = cameraProjectionMatrix
            .mul(modelViewMatrix)
            .mul(vec4(pos, 1));
          uvscreen.assign(ndc.xy.div(ndc.w).add(1).div(2));
          uvscreen.y = uvscreen.y.oneMinus();
          const extrude = texture(trailTexture, uvscreen).r;

          pos.z.mulAssign(mix(0.03, 1, extrude));
          // 0.03 here is

          return pos;
        })();

        // PULSE EFFECT
        // =======================================================================================
        // material.positionNode = Fn(() => {
        //   const pos = positionLocal; // Get the original point coordinates
        //   const time = mx_timer(); // Get a clock that ticks upward

        //   // 1. Calculate the screen position (same as your original code)
        //   const ndc = cameraProjectionMatrix
        //     .mul(modelViewMatrix)
        //     .mul(vec4(pos, 1));
        //   uvscreen.assign(ndc.xy.div(ndc.w).add(1).div(2));
        //   uvscreen.y = uvscreen.y.oneMinus();

        //   // 2. Get the mouse trail value (0 to 1)
        //   const trailStrength = texture(trailTexture, uvscreen).r;

        //   // 3. CREATE THE WOBBLE
        //   // We use sin() to create a wave that goes back and forth
        //   const wave = sin(time.mul(0.5)).mul(0.2);

        //   // 4. APPLY IT
        //   // We only apply the wave where the trailStrength is high (where the mouse is)
        //   pos.z.addAssign(trailStrength.mul(wave));

        //   return pos;
        // })();
        // ============================================================================================
        // fragment shader
        material.colorNode = Fn(() => {
          const dist = distance(positionWorld, uMouse);
          const tt1 = sRGBTransferOETF(texture(texture1, uv()));
          const tt2 = sRGBTransferOETF(texture(texture2, uv()));
          const extrude = texture(trailTexture, screenUV);
          const marbleColor = sRGBTransferOETF(texture(marbleJPG, uv()));
          let level0 = tt2.b;
          let level1 = tt2.g;
          let level2 = tt2.r;
          let level3 = tt1.b;
          let level4 = tt1.g;
          let level5 = tt1.r;
          let final = level0;
          final = mix(final, level1, smoothstep(0, 0.2, extrude));
          final = mix(final, level2, smoothstep(0.2, 0.4, extrude));
          final = mix(final, level3, smoothstep(0.4, 0.6, extrude));
          final = mix(final, level4, smoothstep(0.6, 0.8, extrude));
          final = mix(final, level5, smoothstep(0.8, 1, extrude));
          // 0.4 gives it a sand kinda color
          // let final2 = palette({ t: final.x.mul(1) });

          const tintedMarble = marbleColor.rgb.mul(final).mul(2.0);
          const combinedBase = mix(marbleColor.rgb, tintedMarble, extrude);
          return vec4(vec3(combinedBase), 1);
        })();
        child.material = material;
        materials.push();
      }
    });
  });

  // =======================================
  // END OF MY CODE
  wrap.render = ({ playhead }) => {
    trail.update(mouse2D);
    trailTexture.needsUpdate = true;
    controls.update();
    stats.update();
    renderer.render(scene, camera);
  };

  wrap.resize = ({ width, height }) => {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  };

  wrap.unload = () => {
    renderer.dispose();
  };
};

const settings: SketchSettings = {
  mode: "webgpu",
  // dimensions: [800, 800],
  pixelRatio: window.devicePixelRatio,
  animate: true,
  duration: 6_000,
  playFps: 60,
  exportFps: 60,
  framesFormat: ["webm"],
};

ssam(sketch, settings);
