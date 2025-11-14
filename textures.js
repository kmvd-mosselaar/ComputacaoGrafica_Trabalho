// Sistema de texturas procedurais

const Textures = {
    // Cria textura de grid neon para a pista
    createNeonGridTexture(gl, width = 256, height = 256) {
        const data = new Uint8Array(width * height * 4);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;

                // Grid pattern
                const gridX = x % 32 < 2;
                const gridY = y % 32 < 2;

                if (gridX || gridY) {
                    // Linhas do grid (cyan neon)
                    data[index] = 0;
                    data[index + 1] = 255;
                    data[index + 2] = 255;
                    data[index + 3] = 255;
                } else {
                    // Background escuro
                    data[index] = 20;
                    data[index + 1] = 20;
                    data[index + 2] = 60;
                    data[index + 3] = 255;
                }
            }
        }

        return this.createTexture(gl, data, width, height);
    },

    // Cria textura metálica para o robô
    createMetallicTexture(gl, width = 128, height = 128) {
        const data = new Uint8Array(width * height * 4);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;

                // Ruído para aparência metálica
                const noise = Math.random() * 50;
                const base = 150 + noise;

                data[index] = base;
                data[index + 1] = base * 0.3;
                data[index + 2] = base * 0.3;
                data[index + 3] = 255;
            }
        }

        return this.createTexture(gl, data, width, height);
    },

    // Cria textura holográfica para a hoverbike
    createHolographicTexture(gl, width = 128, height = 128) {
        const data = new Uint8Array(width * height * 4);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;

                // Padrão ondulado
                const wave = Math.sin((x + y) * 0.1) * 50 + 100;

                data[index] = wave * 0.3;
                data[index + 1] = wave;
                data[index + 2] = wave;
                data[index + 3] = 255;
            }
        }

        return this.createTexture(gl, data, width, height);
    },

    // Cria textura de cristal neon para obstáculos
    createCrystalTexture(gl, width = 128, height = 128) {
        const data = new Uint8Array(width * height * 4);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;

                // Padrão de cristal com facetas
                const facet = Math.floor(x / 16) + Math.floor(y / 16);
                const brightness = (facet % 2) ? 200 : 100;

                // Variação de cor neon
                const r = brightness + Math.random() * 55;
                const g = brightness * 0.5;
                const b = brightness + Math.random() * 55;

                data[index] = r;
                data[index + 1] = g;
                data[index + 2] = b;
                data[index + 3] = 255;
            }
        }

        return this.createTexture(gl, data, width, height);
    },

    // Cria textura de partículas para efeitos
    createParticleTexture(gl, width = 64, height = 64) {
        const data = new Uint8Array(width * height * 4);
        const centerX = width / 2;
        const centerY = height / 2;
        const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const index = (y * width + x) * 4;

                // Gradiente radial
                const dx = x - centerX;
                const dy = y - centerY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const alpha = Math.max(0, 255 * (1 - dist / maxDist));

                data[index] = 255;
                data[index + 1] = 255;
                data[index + 2] = 255;
                data[index + 3] = alpha;
            }
        }

        return this.createTexture(gl, data, width, height);
    },

    // Função auxiliar para criar textura WebGL
    createTexture(gl, data, width, height) {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            width,
            height,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            data
        );

        // Configuração de filtros
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        // Gera mipmaps
        gl.generateMipmap(gl.TEXTURE_2D);

        return texture;
    },

    // Inicializa todas as texturas
    initTextures(gl) {
        return {
            neonGrid: this.createNeonGridTexture(gl),
            metallic: this.createMetallicTexture(gl),
            holographic: this.createHolographicTexture(gl),
            crystal: this.createCrystalTexture(gl),
            particle: this.createParticleTexture(gl)
        };
    }
};
