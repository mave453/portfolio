class LightPillar {
    constructor(container, options = {}) {
        this.container = container;
        
        // Defaults based on the user's provided usage image
        this.topColor = options.topColor || '#5227FF';
        this.bottomColor = options.bottomColor || '#FF9FFC';
        this.intensity = options.intensity ?? 1.1;
        this.rotationSpeed = options.rotationSpeed ?? 0.3;
        this.interactive = options.interactive ?? false;
        this.glowAmount = options.glowAmount ?? 0.001;
        this.pillarWidth = options.pillarWidth ?? 3.0;
        this.pillarHeight = options.pillarHeight ?? 0.4;
        this.noiseIntensity = options.noiseIntensity ?? 0;
        this.pillarRotation = options.pillarRotation ?? 209;
        this.quality = options.quality || 'high';
        
        if (options.mixBlendMode) {
            this.container.style.mixBlendMode = options.mixBlendMode;
        }

        this.mouse = new THREE.Vector2(0, 0);
        this.time = 0;
        this.lastTime = performance.now();
        
        this.init();
    }

    init() {
        const canvas = document.createElement('canvas');
        const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
        if (!gl) {
            console.error("WebGL not supported");
            this.container.innerHTML = "WebGL not supported";
            return;
        }

        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isLowEndDevice = isMobile || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

        let effectiveQuality = this.quality;
        if (isLowEndDevice && this.quality === 'high') effectiveQuality = 'medium';
        if (isMobile && this.quality !== 'low') effectiveQuality = 'low';

        const qualitySettings = {
            low: { iterations: 24, waveIterations: 1, pixelRatio: 0.5, precision: 'mediump', stepMultiplier: 1.5 },
            medium: { iterations: 40, waveIterations: 2, pixelRatio: 0.65, precision: 'mediump', stepMultiplier: 1.2 },
            high: {
                iterations: 80,
                waveIterations: 4,
                pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
                precision: 'highp',
                stepMultiplier: 1.0
            }
        };

        const settings = qualitySettings[effectiveQuality] || qualitySettings.medium;

        try {
            this.renderer = new THREE.WebGLRenderer({
                antialias: false,
                alpha: true,
                powerPreference: effectiveQuality === 'high' ? 'high-performance' : 'low-power',
                precision: settings.precision,
                stencil: false,
                depth: false
            });
        } catch (error) {
            console.error("Renderer creation failed", error);
            return;
        }

        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(settings.pixelRatio);
        this.container.appendChild(this.renderer.domElement);

        const parseColor = hex => {
            const color = new THREE.Color(hex);
            return new THREE.Vector3(color.r, color.g, color.b);
        };

        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            precision ${settings.precision} float;

            uniform float uTime;
            uniform vec2 uResolution;
            uniform vec2 uMouse;
            uniform vec3 uTopColor;
            uniform vec3 uBottomColor;
            uniform float uIntensity;
            uniform bool uInteractive;
            uniform float uGlowAmount;
            uniform float uPillarWidth;
            uniform float uPillarHeight;
            uniform float uNoiseIntensity;
            uniform float uRotCos;
            uniform float uRotSin;
            uniform float uPillarRotCos;
            uniform float uPillarRotSin;
            uniform float uWaveSin;
            uniform float uWaveCos;
            varying vec2 vUv;

            const float STEP_MULT = ${settings.stepMultiplier.toFixed(1)};
            const int MAX_ITER = ${settings.iterations};
            const int WAVE_ITER = ${settings.waveIterations};

            void main() {
                vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
                uv = vec2(uPillarRotCos * uv.x - uPillarRotSin * uv.y, uPillarRotSin * uv.x + uPillarRotCos * uv.y);

                vec3 ro = vec3(0.0, 0.0, -10.0);
                vec3 rd = normalize(vec3(uv, 1.0));

                float rotC = uRotCos;
                float rotS = uRotSin;
                if(uInteractive && (uMouse.x != 0.0 || uMouse.y != 0.0)) {
                    float a = uMouse.x * 6.283185;
                    rotC = cos(a);
                    rotS = sin(a);
                }

                vec3 col = vec3(0.0);
                float t = 0.1;
                
                for(int i = 0; i < MAX_ITER; i++) {
                    vec3 p = ro + rd * t;
                    p.xz = vec2(rotC * p.x - rotS * p.z, rotS * p.x + rotC * p.z);

                    vec3 q = p;
                    q.y = p.y * uPillarHeight + uTime;
                    
                    float freq = 1.0;
                    float amp = 1.0;
                    for(int j = 0; j < WAVE_ITER; j++) {
                        q.xz = vec2(uWaveCos * q.x - uWaveSin * q.z, uWaveSin * q.x + uWaveCos * q.z);
                        q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
                        freq *= 2.0;
                        amp *= 0.5;
                    }
                    
                    float d = length(cos(q.xz)) - 0.2;
                    float bound = length(p.xz) - uPillarWidth;
                    float k = 4.0;
                    float h = max(k - abs(d - bound), 0.0);
                    d = max(d, bound) + h * h * 0.0625 / k;
                    d = abs(d) * 0.15 + 0.01;

                    float grad = clamp((15.0 - p.y) / 30.0, 0.0, 1.0);
                    col += mix(uBottomColor, uTopColor, grad) / d;

                    t += d * STEP_MULT;
                    if(t > 50.0) break;
                }

                float widthNorm = uPillarWidth / 3.0;
                col = tanh(col * uGlowAmount / widthNorm);
                
                col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoiseIntensity;
                
                gl_FragColor = vec4(col * uIntensity, 1.0);
            }
        `;

        const pillarRotRad = (this.pillarRotation * Math.PI) / 180;
        const waveSin = Math.sin(0.4);
        const waveCos = Math.cos(0.4);

        this.material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uResolution: { value: new THREE.Vector2(width, height) },
                uMouse: { value: this.mouse },
                uTopColor: { value: parseColor(this.topColor) },
                uBottomColor: { value: parseColor(this.bottomColor) },
                uIntensity: { value: this.intensity },
                uInteractive: { value: this.interactive },
                uGlowAmount: { value: this.glowAmount },
                uPillarWidth: { value: this.pillarWidth },
                uPillarHeight: { value: this.pillarHeight },
                uNoiseIntensity: { value: this.noiseIntensity },
                uRotCos: { value: 1.0 },
                uRotSin: { value: 0.0 },
                uPillarRotCos: { value: Math.cos(pillarRotRad) },
                uPillarRotSin: { value: Math.sin(pillarRotRad) },
                uWaveSin: { value: waveSin },
                uWaveCos: { value: waveCos }
            },
            transparent: true,
            depthWrite: false,
            depthTest: false
        });

        this.geometry = new THREE.PlaneGeometry(2, 2);
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);

        this.handleMouseMove = (event) => {
            if (!this.interactive) return;
            const rect = this.container.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
            this.mouse.set(x, y);
        };

        if (this.interactive) {
            this.container.addEventListener('mousemove', this.handleMouseMove, { passive: true });
        }

        const targetFPS = effectiveQuality === 'low' ? 30 : 60;
        this.frameTime = 1000 / targetFPS;

        this.animate = this.animate.bind(this);
        this.rafId = requestAnimationFrame(this.animate);

        this.handleResize = () => {
            if (!this.renderer || !this.material) return;
            const newWidth = this.container.clientWidth;
            const newHeight = this.container.clientHeight;
            this.renderer.setSize(newWidth, newHeight);
            this.material.uniforms.uResolution.value.set(newWidth, newHeight);
        };

        // debounce resize slightly
        let resizeTimeout;
        this.boundResize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(this.handleResize, 150);
        };
        window.addEventListener('resize', this.boundResize, { passive: true });
    }

    animate(currentTime) {
        if (!this.material || !this.renderer || !this.scene || !this.camera) return;

        const deltaTime = currentTime - this.lastTime;

        if (deltaTime >= this.frameTime) {
            this.time += 0.016 * this.rotationSpeed;
            const t = this.time;
            this.material.uniforms.uTime.value = t;
            this.material.uniforms.uRotCos.value = Math.cos(t * 0.3);
            this.material.uniforms.uRotSin.value = Math.sin(t * 0.3);
            this.renderer.render(this.scene, this.camera);
            this.lastTime = currentTime - (deltaTime % this.frameTime);
        }

        this.rafId = requestAnimationFrame(this.animate);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Inject the LightPillar into the designated background container
    const bgContainer = document.getElementById('light-pillar-bg');
    if (bgContainer && typeof THREE !== 'undefined') {
        new LightPillar(bgContainer, {
            topColor: '#5227FF',
            bottomColor: '#FF9FFC',
            intensity: 1.1,
            rotationSpeed: 0.3,
            glowAmount: 0.001,
            pillarWidth: 3,
            pillarHeight: 0.4,
            noiseIntensity: 0,
            pillarRotation: 209,
            interactive: false,
            mixBlendMode: 'screen',
            quality: 'high'
        });
    }
});
