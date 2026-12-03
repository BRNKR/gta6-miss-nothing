<!-- Soft lava-lamp blobs in the five chapter colours drift behind the page.
     A small WebGL shader draws blurred metaballs at a fraction of the screen
     resolution; the browser's upscaling supplies the soft, gaussian look for free.
     With reduced motion it draws a single still frame. Without WebGL the plain
     night background stays. -->
<script lang="ts">
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;
	let ready = $state(false);

	// Pixels of screen per pixel of canvas. Higher is cheaper and blurrier.
	const SCALE = 6;
	// The cloud moves at this many shader time units per second.
	const SPEED = 0.08;

	const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

	const FRAG = `
precision mediump float;
uniform vec2 res;
uniform float unit;
uniform float t;

const vec3 NIGHT = vec3(0.090, 0.082, 0.231);
const vec3 C1 = vec3(0.298, 0.435, 1.000);
const vec3 C2 = vec3(0.545, 0.361, 0.902);
const vec3 C3 = vec3(0.788, 0.310, 0.753);
const vec3 C4 = vec3(1.000, 0.361, 0.604);
const vec3 C5 = vec3(1.000, 0.604, 0.302);
const int BLOBS = 6;

vec3 blobColor(int i) {
	if (i == 0 || i == 5) return C1;
	if (i == 1) return C2;
	if (i == 2) return C3;
	if (i == 3) return C4;
	return C5;
}

// Base radius per blob in units: a couple of big ones, some medium, one small.
float blobSize(int i) {
	if (i == 0) return 0.55;
	if (i == 1) return 0.34;
	if (i == 2) return 0.46;
	if (i == 3) return 0.26;
	if (i == 4) return 0.40;
	return 0.30;
}

void main() {
	// Position in units, so a blob has the same size on a phone as on a desktop.
	vec2 size = res / unit;
	vec2 p = gl_FragCoord.xy / unit;

	float field = 0.0;
	vec3 col = vec3(0.0);
	float wsum = 0.0;

	for (int i = 0; i < BLOBS; i++) {
		float fi = float(i);
		// Each blob rises and sinks slowly, with only a gentle sideways sway.
		vec2 c = vec2(
			size.x * (0.5 + 0.42 * sin(t * (0.23 + 0.05 * fi) + fi * 2.1)),
			size.y * (0.5 + 0.48 * sin(t * (0.37 + 0.06 * fi) + fi * 1.3))
		);
		float r = blobSize(i) * (1.0 + 0.15 * sin(t * 0.5 + fi * 3.7));
		vec2 d = p - c;
		// Gaussian falloff: soft edges, and blobs that come close melt together.
		float k = exp(-dot(d, d) / (r * r));
		field += k;
		col += blobColor(i) * k;
		wsum += k;
	}

	col /= max(wsum, 1e-4);
	// A wide threshold keeps the edges soft, like a blurred lava lamp.
	float density = smoothstep(0.08, 0.9, field);
	gl_FragColor = vec4(mix(NIGHT, col, density * 0.5), 1.0);
}`;

	onMount(() => {
		const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
		if (!gl) return;

		const shader = (type: number, src: string) => {
			const s = gl.createShader(type)!;
			gl.shaderSource(s, src);
			gl.compileShader(s);
			return s;
		};
		const prog = gl.createProgram()!;
		gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
		gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
		gl.useProgram(prog);

		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(prog, 'p');
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

		const uRes = gl.getUniformLocation(prog, 'res');
		const uT = gl.getUniformLocation(prog, 't');
		const uUnit = gl.getUniformLocation(prog, 'unit');

		// Start somewhere different on every visit.
		const offset = Math.random() * 100;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

		const draw = (now: number) => {
			gl.uniform1f(uT, offset + (now / 1000) * SPEED);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};

		const resize = () => {
			canvas.width = Math.max(1, Math.ceil(innerWidth / SCALE));
			canvas.height = Math.max(1, Math.ceil(innerHeight / SCALE));
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(uRes, canvas.width, canvas.height);
			// About the short side of the screen, within 420 to 720 CSS pixels.
			const unit = Math.min(720, Math.max(420, Math.min(innerWidth, innerHeight)));
			gl.uniform1f(uUnit, unit / SCALE);
			if (still) draw(0);
		};
		resize();
		addEventListener('resize', resize);
		ready = true;

		let frame = 0;
		let last = 0;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			// 30 fps is plenty for something this slow and soft.
			if (now - last < 33) return;
			last = now;
			draw(now);
		};
		if (!still) frame = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(frame);
			removeEventListener('resize', resize);
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		};
	});
</script>

<div class="backdrop" aria-hidden="true">
	<canvas bind:this={canvas} class:ready></canvas>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
		background: var(--color-night);
	}

	canvas {
		width: 100%;
		height: 100%;
		display: block;
		opacity: 0;
		transition: opacity 1.2s ease;
	}
	canvas.ready {
		opacity: 1;
	}
</style>
