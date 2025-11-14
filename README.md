# Cyberpunk Neon Runner - WebGL 3D Game

Jogo 3D desenvolvido com WebGL puro para a matéria de Computação Gráfica.

## Sobre o Jogo

Um jogo runner 3D no estilo cyberpunk onde você controla uma hoverbike futurística fugindo de um robô perseguidor enquanto desvia de obstáculos neon em uma cidade futurística.

## Requisitos Atendidos

### ✅ WebGL Puro
- Implementado 100% com WebGL nativo, sem bibliotecas como Three.js ou Babylon.js
- Shaders GLSL escritos manualmente
- Sistema de renderização 3D customizado

### ✅ Jogo 3D com Projeção Perspectiva
- Projeção perspectiva implementada via matriz de perspectiva
- Ambiente 3D completo com profundidade
- FOV configurável e aspect ratio dinâmico

### ✅ 2+ Personagens Complexos
1. **Hoverbike do Jogador**: Modelo complexo com 8+ componentes (corpo, cockpit, asas, propulsores, detalhes neon)
2. **Robô Perseguidor**: Modelo articulado com corpo, cabeça, olhos, braços, mãos, pernas, pés e detalhes

### ✅ Múltiplas Posições de Câmera
4 modos de câmera (tecla C para alternar):
1. **Câmera Traseira**: Visão clássica de jogo de corrida
2. **Câmera Lateral**: Perspectiva diagonal
3. **Câmera Primeira Pessoa**: Visão do cockpit
4. **Câmera de Topo**: Visão aérea

### ✅ Múltiplas Fontes de Luz
4 fontes de luz dinâmicas:
1. Luz frontal cyan (dinâmica)
2. Luz lateral esquerda magenta
3. Luz lateral direita amarela
4. Luz de fundo branca pulsante

Sistema de iluminação Blinn-Phong com:
- Componente ambiente
- Componente difusa
- Componente especular
- Atenuação por distância

### ✅ Múltiplas Texturas
5 texturas procedurais:
1. **Neon Grid**: Textura de grid para a pista
2. **Metálica**: Textura metálica para o robô
3. **Holográfica**: Textura ondulada para a hoverbike
4. **Cristal**: Textura facetada para obstáculos
5. **Partículas**: Textura para efeitos futuros

### ✅ Jogabilidade
- Controles responsivos com teclado
- Física de pulo com gravidade
- Movimento lateral entre 3 faixas
- Ação de abaixar para obstáculos altos
- Sistema de dificuldade progressiva

### ✅ Sistema de Pontuação
- Timer em tempo real mostrando tempo de sobrevivência
- Melhor pontuação salva no localStorage
- Exibição de pontuação final ao perder

### ✅ Objetivo/Conclusão
- **Objetivo**: Sobreviver o máximo possível desviando de obstáculos
- **Game Over**: Colisão com obstáculos
- **Replay**: Sistema de reinício completo

## Como Jogar

### Controles

- **← →** ou **A D**: Mover lateralmente entre faixas
- **↑** ou **W** ou **Espaço**: Pular
- **↓** ou **S**: Abaixar
- **C**: Trocar modo de câmera

### Obstáculos

1. **Barreira Baixa (Magenta)**: Pule para passar por cima
2. **Barreira Média (Cyan)**: Pule alto para passar
3. **Barreira Alta (Amarela)**: Abaixe para passar por baixo

### Dicas

- Fique atento aos obstáculos que aparecem
- Use a câmera que preferir (C para alternar)
- O robô perseguidor está sempre te seguindo
- Quanto mais tempo sobreviver, melhor sua pontuação

## Estrutura do Código

```
.
├── index.html      # Estrutura HTML e UI do jogo
├── style.css       # Estilização tema cyberpunk/neon
├── math.js         # Sistema de matemática 3D (Mat4, Vec3)
├── shaders.js      # Vertex e Fragment shaders GLSL
├── models.js       # Modelos 3D dos personagens e objetos
├── textures.js     # Sistema de texturas procedurais
└── game.js         # Lógica principal do jogo
```

## Funcionalidades Técnicas

### Sistema de Matemática 3D (math.js)
- Matrizes 4x4: identidade, perspectiva, translação, rotação, escala
- Vetores 3D: operações básicas, normalização, produto escalar/vetorial
- LookAt para posicionamento de câmera
- Inversão de matrizes para cálculo de normais

### Sistema de Shaders (shaders.js)
- Vertex Shader com transformações de modelo/view/projeção
- Fragment Shader com iluminação Blinn-Phong
- Suporte a múltiplas luzes (até 4)
- Efeito rim lighting para bordas neon
- Suporte a texturas e cores por vértice

### Modelos 3D (models.js)
- Geometria procedural para todos os objetos
- Sistema de buffers WebGL otimizado
- Normais calculadas para iluminação correta
- Cores por vértice para efeitos neon

### Sistema de Texturas (textures.js)
- Geração procedural de texturas
- Configuração de wrapping e filtering
- Geração automática de mipmaps

### Engine do Jogo (game.js)
- Loop de jogo com delta time
- Sistema de física com gravidade
- Detecção de colisão por AABB
- Geração procedural de obstáculos
- Múltiplos estados de jogo (menu, jogando, game over)
- Sistema de câmera multi-modo
- Gerenciamento de luzes dinâmicas

## Como Executar

1. Clone o repositório
2. Abra o arquivo `index.html` em um navegador moderno
3. Clique em "INICIAR" para começar a jogar

Não é necessário servidor web, o jogo roda direto no navegador!

## Requisitos do Navegador

- Navegador com suporte a WebGL 1.0
- JavaScript habilitado
- Navegadores testados:
  - Chrome 90+
  - Firefox 88+
  - Edge 90+
  - Safari 14+

## Recursos Adicionais

- Animações suaves com interpolação
- Efeitos visuais neon
- Interface responsiva
- Som ambiente (desabilitado por padrão)
- Salvamento de melhor pontuação

## Desenvolvedor

Desenvolvido como projeto para a disciplina de Computação Gráfica.

## Licença

Este projeto é para fins educacionais.
