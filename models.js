// Modelos 3D complexos para o jogo

const Models = {
    // Cria um modelo de hoverbike (jogador) - personagem complexo
    createPlayer() {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        const indices = [];

        let indexOffset = 0;

        // Função auxiliar para adicionar um cubo
        function addBox(x, y, z, w, h, d, color) {
            const startIndex = indexOffset;

            // Vértices do cubo
            const verts = [
                // Frente
                [x - w, y - h, z + d], [x + w, y - h, z + d], [x + w, y + h, z + d], [x - w, y + h, z + d],
                // Trás
                [x - w, y - h, z - d], [x - w, y + h, z - d], [x + w, y + h, z - d], [x + w, y - h, z - d],
                // Topo
                [x - w, y + h, z - d], [x - w, y + h, z + d], [x + w, y + h, z + d], [x + w, y + h, z - d],
                // Baixo
                [x - w, y - h, z - d], [x + w, y - h, z - d], [x + w, y - h, z + d], [x - w, y - h, z + d],
                // Direita
                [x + w, y - h, z - d], [x + w, y + h, z - d], [x + w, y + h, z + d], [x + w, y - h, z + d],
                // Esquerda
                [x - w, y - h, z - d], [x - w, y - h, z + d], [x - w, y + h, z + d], [x - w, y + h, z - d]
            ];

            // Normais para cada face
            const norms = [
                [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1],
                [0, 0, -1], [0, 0, -1], [0, 0, -1], [0, 0, -1],
                [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0],
                [0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0],
                [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0],
                [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]
            ];

            // Adiciona vértices
            for (let i = 0; i < verts.length; i++) {
                positions.push(...verts[i]);
                normals.push(...norms[i]);
                texCoords.push((i % 4) % 2, Math.floor((i % 4) / 2));
                colors.push(...color);
            }

            // Adiciona índices (2 triângulos por face)
            for (let i = 0; i < 6; i++) {
                const offset = startIndex + i * 4;
                indices.push(offset, offset + 1, offset + 2);
                indices.push(offset, offset + 2, offset + 3);
            }

            indexOffset += 24;
        }

        // Corpo principal da hoverbike (neon cyan)
        addBox(0, 0, 0, 0.3, 0.15, 0.6, [0, 1, 1]);

        // Cockpit (cristal transparente azul)
        addBox(0, 0.2, 0.1, 0.25, 0.12, 0.4, [0.3, 0.7, 1]);

        // Asas laterais
        addBox(-0.5, -0.05, 0, 0.15, 0.05, 0.5, [1, 0, 1]);
        addBox(0.5, -0.05, 0, 0.15, 0.05, 0.5, [1, 0, 1]);

        // Propulsores traseiros
        addBox(-0.25, -0.1, -0.65, 0.1, 0.1, 0.15, [1, 0.5, 0]);
        addBox(0.25, -0.1, -0.65, 0.1, 0.1, 0.15, [1, 0.5, 0]);

        // Frente pontuda
        addBox(0, 0, 0.75, 0.15, 0.1, 0.1, [0, 1, 1]);

        // Detalhes neon
        addBox(0, -0.18, 0, 0.35, 0.02, 0.65, [0, 1, 0]);

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            texCoords: new Float32Array(texCoords),
            colors: new Float32Array(colors),
            indices: new Uint16Array(indices)
        };
    },

    // Cria um robô perseguidor - personagem complexo
    createChaser() {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        const indices = [];

        let indexOffset = 0;

        function addBox(x, y, z, w, h, d, color) {
            const startIndex = indexOffset;

            const verts = [
                [x - w, y - h, z + d], [x + w, y - h, z + d], [x + w, y + h, z + d], [x - w, y + h, z + d],
                [x - w, y - h, z - d], [x - w, y + h, z - d], [x + w, y + h, z - d], [x + w, y - h, z - d],
                [x - w, y + h, z - d], [x - w, y + h, z + d], [x + w, y + h, z + d], [x + w, y + h, z - d],
                [x - w, y - h, z - d], [x + w, y - h, z - d], [x + w, y - h, z + d], [x - w, y - h, z + d],
                [x + w, y - h, z - d], [x + w, y + h, z - d], [x + w, y + h, z + d], [x + w, y - h, z + d],
                [x - w, y - h, z - d], [x - w, y - h, z + d], [x - w, y + h, z + d], [x - w, y + h, z - d]
            ];

            const norms = [
                [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1],
                [0, 0, -1], [0, 0, -1], [0, 0, -1], [0, 0, -1],
                [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0],
                [0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0],
                [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0],
                [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]
            ];

            for (let i = 0; i < verts.length; i++) {
                positions.push(...verts[i]);
                normals.push(...norms[i]);
                texCoords.push((i % 4) % 2, Math.floor((i % 4) / 2));
                colors.push(...color);
            }

            for (let i = 0; i < 6; i++) {
                const offset = startIndex + i * 4;
                indices.push(offset, offset + 1, offset + 2);
                indices.push(offset, offset + 2, offset + 3);
            }

            indexOffset += 24;
        }

        // Corpo principal (vermelho)
        addBox(0, 0.3, 0, 0.35, 0.4, 0.3, [1, 0, 0]);

        // Cabeça (vermelho escuro)
        addBox(0, 0.85, 0, 0.25, 0.2, 0.25, [0.8, 0, 0]);

        // Olhos (amarelo brilhante)
        addBox(-0.15, 0.9, 0.26, 0.08, 0.08, 0.02, [1, 1, 0]);
        addBox(0.15, 0.9, 0.26, 0.08, 0.08, 0.02, [1, 1, 0]);

        // Braços
        addBox(-0.5, 0.4, 0, 0.1, 0.35, 0.1, [0.7, 0, 0]);
        addBox(0.5, 0.4, 0, 0.1, 0.35, 0.1, [0.7, 0, 0]);

        // Mãos/garras
        addBox(-0.5, -0.05, 0, 0.12, 0.1, 0.12, [0.5, 0, 0]);
        addBox(0.5, -0.05, 0, 0.12, 0.1, 0.12, [0.5, 0, 0]);

        // Pernas
        addBox(-0.2, -0.3, 0, 0.12, 0.4, 0.12, [0.8, 0, 0]);
        addBox(0.2, -0.3, 0, 0.12, 0.4, 0.12, [0.8, 0, 0]);

        // Pés
        addBox(-0.2, -0.75, 0.1, 0.15, 0.05, 0.2, [0.5, 0, 0]);
        addBox(0.2, -0.75, 0.1, 0.15, 0.05, 0.2, [0.5, 0, 0]);

        // Detalhes neon (amarelo)
        addBox(0, 0.3, 0.31, 0.3, 0.35, 0.01, [1, 1, 0]);

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            texCoords: new Float32Array(texCoords),
            colors: new Float32Array(colors),
            indices: new Uint16Array(indices)
        };
    },

    // Cria segmento da pista
    createRoadSegment() {
        const width = 3;
        const length = 10;
        const positions = [
            -width, 0, 0,
            width, 0, 0,
            width, 0, -length,
            -width, 0, -length
        ];

        const normals = [
            0, 1, 0,
            0, 1, 0,
            0, 1, 0,
            0, 1, 0
        ];

        const texCoords = [
            0, 0,
            1, 0,
            1, 1,
            0, 1
        ];

        const colors = [
            0.1, 0.1, 0.3,
            0.1, 0.1, 0.3,
            0.1, 0.1, 0.3,
            0.1, 0.1, 0.3
        ];

        const indices = [0, 1, 2, 0, 2, 3];

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            texCoords: new Float32Array(texCoords),
            colors: new Float32Array(colors),
            indices: new Uint16Array(indices)
        };
    },

    // Cria obstáculo (cristal neon)
    createObstacle(type) {
        const positions = [];
        const normals = [];
        const texCoords = [];
        const colors = [];
        const indices = [];

        let indexOffset = 0;

        function addBox(x, y, z, w, h, d, color) {
            const startIndex = indexOffset;

            const verts = [
                [x - w, y - h, z + d], [x + w, y - h, z + d], [x + w, y + h, z + d], [x - w, y + h, z + d],
                [x - w, y - h, z - d], [x - w, y + h, z - d], [x + w, y + h, z - d], [x + w, y - h, z - d],
                [x - w, y + h, z - d], [x - w, y + h, z + d], [x + w, y + h, z + d], [x + w, y + h, z - d],
                [x - w, y - h, z - d], [x + w, y - h, z - d], [x + w, y - h, z + d], [x - w, y - h, z + d],
                [x + w, y - h, z - d], [x + w, y + h, z - d], [x + w, y + h, z + d], [x + w, y - h, z + d],
                [x - w, y - h, z - d], [x - w, y - h, z + d], [x - w, y + h, z + d], [x - w, y + h, z - d]
            ];

            const norms = [
                [0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1],
                [0, 0, -1], [0, 0, -1], [0, 0, -1], [0, 0, -1],
                [0, 1, 0], [0, 1, 0], [0, 1, 0], [0, 1, 0],
                [0, -1, 0], [0, -1, 0], [0, -1, 0], [0, -1, 0],
                [1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0],
                [-1, 0, 0], [-1, 0, 0], [-1, 0, 0], [-1, 0, 0]
            ];

            for (let i = 0; i < verts.length; i++) {
                positions.push(...verts[i]);
                normals.push(...norms[i]);
                texCoords.push((i % 4) % 2, Math.floor((i % 4) / 2));
                colors.push(...color);
            }

            for (let i = 0; i < 6; i++) {
                const offset = startIndex + i * 4;
                indices.push(offset, offset + 1, offset + 2);
                indices.push(offset, offset + 2, offset + 3);
            }

            indexOffset += 24;
        }

        // Diferentes tipos de obstáculos
        if (type === 0) {
            // Barreira baixa
            addBox(0, 0.3, 0, 0.3, 0.3, 0.3, [1, 0, 1]);
        } else if (type === 1) {
            // Barreira média
            addBox(0, 0.6, 0, 0.25, 0.6, 0.25, [0, 1, 1]);
        } else {
            // Barreira alta (deve abaixar)
            addBox(0, 1.2, 0, 0.2, 0.3, 0.2, [1, 1, 0]);
            addBox(-0.3, 0.6, 0, 0.1, 0.6, 0.1, [1, 1, 0]);
            addBox(0.3, 0.6, 0, 0.1, 0.6, 0.1, [1, 1, 0]);
        }

        return {
            positions: new Float32Array(positions),
            normals: new Float32Array(normals),
            texCoords: new Float32Array(texCoords),
            colors: new Float32Array(colors),
            indices: new Uint16Array(indices)
        };
    },

    // Cria buffer de geometria no WebGL
    createBuffers(gl, geometry) {
        const buffers = {
            position: gl.createBuffer(),
            normal: gl.createBuffer(),
            texCoord: gl.createBuffer(),
            color: gl.createBuffer(),
            indices: gl.createBuffer(),
            indexCount: geometry.indices.length
        };

        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.positions, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.normal);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.normals, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.texCoord);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.texCoords, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.color);
        gl.bufferData(gl.ARRAY_BUFFER, geometry.colors, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geometry.indices, gl.STATIC_DRAW);

        return buffers;
    }
};
