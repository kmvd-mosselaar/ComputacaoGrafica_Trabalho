// Cyberpunk Neon Runner - Jogo principal
// Sistema completo com WebGL puro

class Game {
    constructor() {
        this.canvas = document.getElementById('glCanvas');
        this.gl = null;
        this.shaderProgram = null;
        this.textures = {};
        this.models = {};

        // Estado do jogo
        this.gameState = 'menu'; // 'menu', 'playing', 'gameover'
        this.gameTime = 0;
        this.bestTime = parseFloat(localStorage.getItem('bestTime')) || 0;

        // Câmeras (múltiplas posições)
        this.cameraMode = 0;
        this.cameras = [
            { name: 'Traseira', offset: [0, 2, 5], lookAt: [0, 0, -5] },
            { name: 'Lateral', offset: [4, 3, 2], lookAt: [0, 0, -3] },
            { name: 'Primeira Pessoa', offset: [0, 1, 1], lookAt: [0, 0, -10] },
            { name: 'Topo', offset: [0, 8, 0], lookAt: [0, 0, -5] }
        ];

        // Luzes (múltiplas fontes)
        this.lights = [
            { position: [0, 5, 5], color: [0, 1, 1], intensity: 1.5 },      // Luz frontal cyan
            { position: [-3, 3, -5], color: [1, 0, 1], intensity: 1.0 },   // Luz lateral magenta
            { position: [3, 3, -5], color: [1, 1, 0], intensity: 1.0 },    // Luz lateral amarela
            { position: [0, 10, -10], color: [1, 1, 1], intensity: 0.8 }   // Luz de fundo branca
        ];

        // Jogador
        this.player = {
            x: 0,
            y: 0.5,
            z: 0,
            velocityY: 0,
            lane: 1, // 0=esquerda, 1=centro, 2=direita
            isJumping: false,
            isDucking: false,
            rotation: 0
        };

        // Perseguidor
        this.chaser = {
            x: 0,
            y: 0,
            z: 8,
            rotation: 0,
            bobPhase: 0
        };

        // Pista e obstáculos
        this.roadSpeed = 15;
        this.roadPosition = 0;
        this.roadSegments = [];
        this.obstacles = [];
        this.obstacleSpawnTimer = 0;
        this.lanePositions = [-1.2, 0, 1.2];

        // Controles
        this.keys = {};
        this.lastLaneChange = 0;

        this.init();
    }

    async init() {
        // Inicializa WebGL
        this.gl = this.canvas.getContext('webgl');
        if (!this.gl) {
            alert('WebGL não está disponível no seu navegador!');
            return;
        }

        const gl = this.gl;

        // Configura WebGL
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.clearColor(0.05, 0.05, 0.15, 1.0);

        // Cria programa de shader
        this.shaderProgram = Shaders.createProgram(gl);
        if (!this.shaderProgram) {
            alert('Erro ao criar shaders!');
            return;
        }

        // Carrega texturas
        this.textures = Textures.initTextures(gl);

        // Cria modelos
        this.models = {
            player: Models.createBuffers(gl, Models.createPlayer()),
            chaser: Models.createBuffers(gl, Models.createChaser()),
            road: Models.createBuffers(gl, Models.createRoadSegment()),
            obstacles: [
                Models.createBuffers(gl, Models.createObstacle(0)),
                Models.createBuffers(gl, Models.createObstacle(1)),
                Models.createBuffers(gl, Models.createObstacle(2))
            ]
        };

        // Inicializa segmentos da pista
        for (let i = 0; i < 10; i++) {
            this.roadSegments.push({ z: -i * 10 });
        }

        // Event listeners
        this.setupEventListeners();

        // Redimensiona canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());

        // Esconde loading
        document.getElementById('loading-screen').classList.add('hidden');

        // Inicia loop do jogo
        this.lastTime = performance.now();
        this.gameLoop();
    }

    setupEventListeners() {
        // Teclado
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;

            // Previne scroll com setas
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
                e.preventDefault();
            }

            // Troca câmera
            if (e.key === 'c' || e.key === 'C') {
                this.cameraMode = (this.cameraMode + 1) % this.cameras.length;
                document.getElementById('camera-value').textContent = this.cameraMode + 1;
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Botões
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });

        document.getElementById('restart-button').addEventListener('click', () => {
            this.startGame();
        });
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    startGame() {
        // Esconde telas
        document.getElementById('start-screen').classList.add('hidden');
        document.getElementById('gameover-screen').classList.add('hidden');

        // Reset do estado
        this.gameState = 'playing';
        this.gameTime = 0;
        this.roadPosition = 0;
        this.obstacleSpawnTimer = 0;
        this.obstacles = [];

        // Reset player
        this.player.x = 0;
        this.player.y = 0.5;
        this.player.z = 0;
        this.player.lane = 1;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.player.isDucking = false;

        // Reset chaser
        this.chaser.z = 8;
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Atualiza timer
        this.gameTime += deltaTime;
        document.getElementById('time-value').textContent = this.gameTime.toFixed(1);

        // Controles do jogador
        this.handleControls(deltaTime);

        // Física do jogador
        this.updatePlayerPhysics(deltaTime);

        // Atualiza perseguidor
        this.updateChaser(deltaTime);

        // Atualiza pista
        this.updateRoad(deltaTime);

        // Spawna obstáculos
        this.spawnObstacles(deltaTime);

        // Atualiza obstáculos
        this.updateObstacles(deltaTime);

        // Verifica colisões
        this.checkCollisions();

        // Atualiza luzes dinamicamente
        this.updateLights(deltaTime);
    }

    handleControls(deltaTime) {
        const now = performance.now();

        // Movimento lateral (troca de faixa)
        if ((this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) &&
            now - this.lastLaneChange > 200) {
            if (this.player.lane > 0) {
                this.player.lane--;
                this.lastLaneChange = now;
            }
        }

        if ((this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) &&
            now - this.lastLaneChange > 200) {
            if (this.player.lane < 2) {
                this.player.lane++;
                this.lastLaneChange = now;
            }
        }

        // Suaviza movimento lateral
        const targetX = this.lanePositions[this.player.lane];
        this.player.x += (targetX - this.player.x) * deltaTime * 10;

        // Pulo
        if ((this.keys['ArrowUp'] || this.keys['w'] || this.keys['W'] || this.keys[' ']) &&
            !this.player.isJumping && !this.player.isDucking) {
            this.player.velocityY = 8;
            this.player.isJumping = true;
        }

        // Abaixar
        if ((this.keys['ArrowDown'] || this.keys['s'] || this.keys['S'])) {
            this.player.isDucking = true;
            this.player.y = 0.2;
        } else if (!this.player.isJumping) {
            this.player.isDucking = false;
            this.player.y += (0.5 - this.player.y) * deltaTime * 10;
        }
    }

    updatePlayerPhysics(deltaTime) {
        if (this.player.isJumping) {
            // Gravidade
            this.player.velocityY -= 25 * deltaTime;
            this.player.y += this.player.velocityY * deltaTime;

            // Chão
            if (this.player.y <= 0.5) {
                this.player.y = 0.5;
                this.player.velocityY = 0;
                this.player.isJumping = false;
            }
        }

        // Rotação da hoverbike
        this.player.rotation += deltaTime * 2;
    }

    updateChaser(deltaTime) {
        // Perseguidor se aproxima gradualmente
        this.chaser.z -= this.roadSpeed * deltaTime * 0.3;

        // Mantém distância mínima
        if (this.chaser.z < 6) {
            this.chaser.z = 6;
        }

        // Segue o jogador lateralmente
        this.chaser.x += (this.player.x - this.chaser.x) * deltaTime * 2;

        // Animação de bobbing
        this.chaser.bobPhase += deltaTime * 5;
        this.chaser.y = Math.sin(this.chaser.bobPhase) * 0.1;

        // Rotação ameaçadora
        this.chaser.rotation += deltaTime * 1.5;
    }

    updateRoad(deltaTime) {
        this.roadPosition += this.roadSpeed * deltaTime;

        // Recicla segmentos da pista
        for (let segment of this.roadSegments) {
            segment.z += this.roadSpeed * deltaTime;

            if (segment.z > 10) {
                segment.z -= 100;
            }
        }
    }

    spawnObstacles(deltaTime) {
        this.obstacleSpawnTimer += deltaTime;

        // Spawna obstáculo a cada 1.5-3 segundos
        const spawnInterval = 1.5 + Math.random() * 1.5;

        if (this.obstacleSpawnTimer > spawnInterval) {
            this.obstacleSpawnTimer = 0;

            // Escolhe faixa e tipo aleatórios
            const lane = Math.floor(Math.random() * 3);
            const type = Math.floor(Math.random() * 3);

            this.obstacles.push({
                x: this.lanePositions[lane],
                y: 0,
                z: -50,
                type: type,
                lane: lane
            });
        }
    }

    updateObstacles(deltaTime) {
        // Move obstáculos para frente
        for (let obstacle of this.obstacles) {
            obstacle.z += this.roadSpeed * deltaTime;
        }

        // Remove obstáculos que passaram
        this.obstacles = this.obstacles.filter(obs => obs.z < 10);
    }

    checkCollisions() {
        for (let obstacle of this.obstacles) {
            // Verifica se está próximo no eixo Z
            if (Math.abs(obstacle.z - this.player.z) < 1.5) {
                // Verifica se está na mesma faixa
                if (Math.abs(obstacle.x - this.player.x) < 0.6) {
                    // Verifica altura baseada no tipo
                    let hit = false;

                    if (obstacle.type === 0) {
                        // Barreira baixa - pode pular
                        if (!this.player.isJumping || this.player.y < 1.0) {
                            hit = true;
                        }
                    } else if (obstacle.type === 1) {
                        // Barreira média - precisa pular alto
                        if (!this.player.isJumping || this.player.y < 1.5) {
                            hit = true;
                        }
                    } else {
                        // Barreira alta - precisa abaixar
                        if (!this.player.isDucking) {
                            hit = true;
                        }
                    }

                    if (hit) {
                        this.gameOver();
                        return;
                    }
                }
            }
        }
    }

    updateLights(deltaTime) {
        // Animação das luzes
        const time = this.gameTime;

        this.lights[0].position[2] = 5 + Math.sin(time * 2) * 2;
        this.lights[1].position[0] = -3 + Math.cos(time * 1.5) * 1;
        this.lights[2].position[0] = 3 - Math.cos(time * 1.5) * 1;
        this.lights[3].intensity = 0.8 + Math.sin(time * 3) * 0.2;
    }

    gameOver() {
        this.gameState = 'gameover';

        // Atualiza melhor tempo
        if (this.gameTime > this.bestTime) {
            this.bestTime = this.gameTime;
            localStorage.setItem('bestTime', this.bestTime.toString());
            document.getElementById('game-message').textContent = 'Novo recorde!';
        } else {
            document.getElementById('game-message').textContent = 'Tente novamente!';
        }

        document.getElementById('final-time').textContent = this.gameTime.toFixed(1);
        document.getElementById('best-value').textContent = this.bestTime.toFixed(1);
        document.getElementById('gameover-screen').classList.remove('hidden');
    }

    render() {
        const gl = this.gl;

        // Limpa buffers
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        if (!this.shaderProgram) return;

        gl.useProgram(this.shaderProgram);

        // Configura matrizes de projeção e view
        const aspect = this.canvas.width / this.canvas.height;
        const projectionMatrix = Mat4.perspective(Math.PI / 4, aspect, 0.1, 100);

        // Câmera baseada no modo atual
        const camera = this.cameras[this.cameraMode];
        const cameraPos = Vec3.create(
            this.player.x + camera.offset[0],
            this.player.y + camera.offset[1],
            this.player.z + camera.offset[2]
        );
        const lookAtPos = Vec3.create(
            this.player.x + camera.lookAt[0],
            this.player.y + camera.lookAt[1],
            this.player.z + camera.lookAt[2]
        );

        const viewMatrix = Mat4.lookAt(cameraPos, lookAtPos, Vec3.create(0, 1, 0));

        // Define uniforms de câmera
        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.projectionMatrix, false, projectionMatrix);
        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.viewMatrix, false, viewMatrix);
        gl.uniform3fv(this.shaderProgram.uniformLocations.viewPos, cameraPos);

        // Luz ambiente
        gl.uniform3fv(this.shaderProgram.uniformLocations.ambientLight, new Float32Array([0.2, 0.2, 0.3]));

        // Configura luzes
        gl.uniform1i(this.shaderProgram.uniformLocations.numLights, this.lights.length);
        for (let i = 0; i < this.lights.length; i++) {
            gl.uniform3fv(
                this.shaderProgram.uniformLocations[`lights[${i}].position`],
                new Float32Array(this.lights[i].position)
            );
            gl.uniform3fv(
                this.shaderProgram.uniformLocations[`lights[${i}].color`],
                new Float32Array(this.lights[i].color)
            );
            gl.uniform1f(
                this.shaderProgram.uniformLocations[`lights[${i}].intensity`],
                this.lights[i].intensity
            );
        }

        // Renderiza pista
        this.renderRoad();

        // Renderiza obstáculos
        this.renderObstacles();

        // Renderiza jogador
        this.renderPlayer();

        // Renderiza perseguidor
        if (this.gameState === 'playing') {
            this.renderChaser();
        }
    }

    renderRoad() {
        const gl = this.gl;

        gl.uniform1i(this.shaderProgram.uniformLocations.useTexture, true);
        gl.uniform1f(this.shaderProgram.uniformLocations.shininess, 32.0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures.neonGrid);
        gl.uniform1i(this.shaderProgram.uniformLocations.texture, 0);

        for (let segment of this.roadSegments) {
            const modelMatrix = Mat4.translation(0, 0, segment.z);
            const normalMatrix = Mat4.invert(Mat4.multiply(modelMatrix, Mat4.identity()));

            gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.modelMatrix, false, modelMatrix);
            gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.normalMatrix, false, normalMatrix);

            this.drawModel(this.models.road);
        }
    }

    renderObstacles() {
        const gl = this.gl;

        gl.uniform1i(this.shaderProgram.uniformLocations.useTexture, true);
        gl.uniform1f(this.shaderProgram.uniformLocations.shininess, 64.0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures.crystal);
        gl.uniform1i(this.shaderProgram.uniformLocations.texture, 0);

        for (let obstacle of this.obstacles) {
            let modelMatrix = Mat4.translation(obstacle.x, obstacle.y, obstacle.z);
            modelMatrix = Mat4.multiply(modelMatrix, Mat4.rotationY(this.gameTime * 2));

            const normalMatrix = Mat4.invert(modelMatrix);

            gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.modelMatrix, false, modelMatrix);
            gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.normalMatrix, false, normalMatrix);

            this.drawModel(this.models.obstacles[obstacle.type]);
        }
    }

    renderPlayer() {
        const gl = this.gl;

        gl.uniform1i(this.shaderProgram.uniformLocations.useTexture, true);
        gl.uniform1f(this.shaderProgram.uniformLocations.shininess, 128.0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures.holographic);
        gl.uniform1i(this.shaderProgram.uniformLocations.texture, 0);

        let modelMatrix = Mat4.translation(this.player.x, this.player.y, this.player.z);
        modelMatrix = Mat4.multiply(modelMatrix, Mat4.rotationY(Math.sin(this.player.rotation) * 0.1));

        const normalMatrix = Mat4.invert(modelMatrix);

        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.modelMatrix, false, modelMatrix);
        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.normalMatrix, false, normalMatrix);

        this.drawModel(this.models.player);
    }

    renderChaser() {
        const gl = this.gl;

        gl.uniform1i(this.shaderProgram.uniformLocations.useTexture, true);
        gl.uniform1f(this.shaderProgram.uniformLocations.shininess, 64.0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.textures.metallic);
        gl.uniform1i(this.shaderProgram.uniformLocations.texture, 0);

        let modelMatrix = Mat4.translation(this.chaser.x, this.chaser.y, this.chaser.z);
        modelMatrix = Mat4.multiply(modelMatrix, Mat4.rotationY(this.chaser.rotation));
        modelMatrix = Mat4.multiply(modelMatrix, Mat4.scaling(1.2, 1.2, 1.2));

        const normalMatrix = Mat4.invert(modelMatrix);

        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.modelMatrix, false, modelMatrix);
        gl.uniformMatrix4fv(this.shaderProgram.uniformLocations.normalMatrix, false, normalMatrix);

        this.drawModel(this.models.chaser);
    }

    drawModel(buffers) {
        const gl = this.gl;
        const program = this.shaderProgram;

        // Position
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.position);
        gl.vertexAttribPointer(program.attribLocations.position, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(program.attribLocations.position);

        // Normal
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.normal);
        gl.vertexAttribPointer(program.attribLocations.normal, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(program.attribLocations.normal);

        // TexCoord
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.texCoord);
        gl.vertexAttribPointer(program.attribLocations.texCoord, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(program.attribLocations.texCoord);

        // Color
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers.color);
        gl.vertexAttribPointer(program.attribLocations.color, 3, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(program.attribLocations.color);

        // Draw
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
        gl.drawElements(gl.TRIANGLES, buffers.indexCount, gl.UNSIGNED_SHORT, 0);
    }

    gameLoop() {
        const now = performance.now();
        const deltaTime = Math.min((now - this.lastTime) / 1000, 0.1);
        this.lastTime = now;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(() => this.gameLoop());
    }
}

// Inicia o jogo quando a página carrega
window.addEventListener('load', () => {
    new Game();
});
