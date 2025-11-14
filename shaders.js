// Sistema de Shaders com suporte a múltiplas luzes e texturas

const Shaders = {
    // Vertex Shader com suporte a iluminação e texturas
    vertexShaderSource: `
        attribute vec3 aPosition;
        attribute vec3 aNormal;
        attribute vec2 aTexCoord;
        attribute vec3 aColor;

        uniform mat4 uModelMatrix;
        uniform mat4 uViewMatrix;
        uniform mat4 uProjectionMatrix;
        uniform mat4 uNormalMatrix;

        varying vec3 vNormal;
        varying vec3 vFragPos;
        varying vec2 vTexCoord;
        varying vec3 vColor;

        void main() {
            vec4 worldPos = uModelMatrix * vec4(aPosition, 1.0);
            vFragPos = worldPos.xyz;
            vNormal = mat3(uNormalMatrix) * aNormal;
            vTexCoord = aTexCoord;
            vColor = aColor;

            gl_Position = uProjectionMatrix * uViewMatrix * worldPos;
        }
    `,

    // Fragment Shader com múltiplas fontes de luz
    fragmentShaderSource: `
        precision mediump float;

        // Número máximo de luzes
        #define MAX_LIGHTS 4

        struct Light {
            vec3 position;
            vec3 color;
            float intensity;
        };

        uniform Light uLights[MAX_LIGHTS];
        uniform int uNumLights;
        uniform vec3 uAmbientLight;
        uniform vec3 uViewPos;

        uniform sampler2D uTexture;
        uniform bool uUseTexture;
        uniform vec3 uBaseColor;
        uniform float uShininess;

        varying vec3 vNormal;
        varying vec3 vFragPos;
        varying vec2 vTexCoord;
        varying vec3 vColor;

        void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(uViewPos - vFragPos);

            // Cor base (textura ou cor sólida)
            vec3 baseColor;
            if (uUseTexture) {
                baseColor = texture2D(uTexture, vTexCoord).rgb * vColor;
            } else {
                baseColor = uBaseColor * vColor;
            }

            // Iluminação ambiente
            vec3 ambient = uAmbientLight * baseColor;

            // Acumula iluminação de todas as fontes
            vec3 diffuse = vec3(0.0);
            vec3 specular = vec3(0.0);

            for (int i = 0; i < MAX_LIGHTS; i++) {
                if (i >= uNumLights) break;

                // Direção da luz
                vec3 lightDir = normalize(uLights[i].position - vFragPos);

                // Componente difusa
                float diff = max(dot(normal, lightDir), 0.0);
                diffuse += uLights[i].color * diff * uLights[i].intensity;

                // Componente especular (Blinn-Phong)
                vec3 halfwayDir = normalize(lightDir + viewDir);
                float spec = pow(max(dot(normal, halfwayDir), 0.0), uShininess);
                specular += uLights[i].color * spec * uLights[i].intensity * 0.5;

                // Atenuação baseada na distância
                float distance = length(uLights[i].position - vFragPos);
                float attenuation = 1.0 / (1.0 + 0.09 * distance + 0.032 * distance * distance);
                diffuse *= attenuation;
                specular *= attenuation;
            }

            // Cor final
            vec3 finalColor = (ambient + diffuse) * baseColor + specular;

            // Efeito neon adicional nas bordas
            float rim = 1.0 - max(dot(viewDir, normal), 0.0);
            rim = pow(rim, 3.0);
            finalColor += rim * vec3(0.0, 0.5, 0.5) * 0.3;

            gl_FragColor = vec4(finalColor, 1.0);
        }
    `,

    // Compila um shader
    compileShader(gl, source, type) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Erro ao compilar shader:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }

        return shader;
    },

    // Cria programa de shader
    createProgram(gl) {
        const vertexShader = this.compileShader(gl, this.vertexShaderSource, gl.VERTEX_SHADER);
        const fragmentShader = this.compileShader(gl, this.fragmentShaderSource, gl.FRAGMENT_SHADER);

        if (!vertexShader || !fragmentShader) {
            return null;
        }

        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error('Erro ao linkar programa:', gl.getProgramInfoLog(program));
            return null;
        }

        // Obtém localizações dos atributos
        program.attribLocations = {
            position: gl.getAttribLocation(program, 'aPosition'),
            normal: gl.getAttribLocation(program, 'aNormal'),
            texCoord: gl.getAttribLocation(program, 'aTexCoord'),
            color: gl.getAttribLocation(program, 'aColor')
        };

        // Obtém localizações dos uniforms
        program.uniformLocations = {
            modelMatrix: gl.getUniformLocation(program, 'uModelMatrix'),
            viewMatrix: gl.getUniformLocation(program, 'uViewMatrix'),
            projectionMatrix: gl.getUniformLocation(program, 'uProjectionMatrix'),
            normalMatrix: gl.getUniformLocation(program, 'uNormalMatrix'),
            viewPos: gl.getUniformLocation(program, 'uViewPos'),
            ambientLight: gl.getUniformLocation(program, 'uAmbientLight'),
            numLights: gl.getUniformLocation(program, 'uNumLights'),
            texture: gl.getUniformLocation(program, 'uTexture'),
            useTexture: gl.getUniformLocation(program, 'uUseTexture'),
            baseColor: gl.getUniformLocation(program, 'uBaseColor'),
            shininess: gl.getUniformLocation(program, 'uShininess')
        };

        // Obtém localizações dos uniforms de luzes
        for (let i = 0; i < 4; i++) {
            program.uniformLocations[`lights[${i}].position`] =
                gl.getUniformLocation(program, `uLights[${i}].position`);
            program.uniformLocations[`lights[${i}].color`] =
                gl.getUniformLocation(program, `uLights[${i}].color`);
            program.uniformLocations[`lights[${i}].intensity`] =
                gl.getUniformLocation(program, `uLights[${i}].intensity`);
        }

        return program;
    }
};
