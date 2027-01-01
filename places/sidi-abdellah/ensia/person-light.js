// The same room boundaries and switch uniforms drive both the architecture
// and the people in it, including remote players in a different classroom.
export const teachingRoom = `
  vec2 teachingRoom(vec2 p) {
    if (p.x > 11.0 && p.y > -2.0 && p.y < 12.0) return vec2(1.0, schoolSwitches.x);
    if (p.x < -11.0 && p.y > -16.0 && p.y < -2.0) return vec2(1.0, schoolSwitches.y);
    if (abs(p.x) < 22.0 && p.y < -24.0) return vec2(1.0, schoolSwitches.z);
    return vec2(0.0);
  }
`;
export const personLights = {
  origin: { value: new Float32Array([0, -10000]) },
  switches: { value: new Float32Array(3) },
};

export function lightPerson(material, cutaway) {
  material.onBeforeCompile = cutaway ? shader => {
    illuminate(shader);
    cutaway(shader);
  } : illuminate;
  return material;
}

function illuminate(shader) {
  shader.uniforms.schoolOrigin = personLights.origin;
  shader.uniforms.schoolSwitches = personLights.switches;
  shader.vertexShader = `
    uniform vec2 schoolOrigin;
    uniform vec3 schoolSwitches;
    ${teachingRoom}
  ` + shader.vertexShader.replace('#include <lights_lambert_vertex>', `
    #include <lights_lambert_vertex>
    vec2 localPoint = (modelMatrix * vec4(transformed, 1.0)).xz - schoolOrigin;
    if (abs(localPoint.x) < 35.0 && abs(localPoint.y) < 40.0 && teachingRoom(localPoint).y > 0.5) {
      // Overhead lights and soft bounce replace direct moonlight indoors.
      float up = inverseTransformDirection(transformedNormal, viewMatrix).y;
      vec3 lamp = PI * vec3(0.83, 0.74, 0.61);
      vIndirectFront = lamp * (0.80 + 0.28 * up);
      vLightFront *= 0.12;
      #ifdef DOUBLE_SIDED
        vIndirectBack = lamp * (0.80 - 0.28 * up);
        vLightBack *= 0.12;
      #endif
    }
  `);
}
