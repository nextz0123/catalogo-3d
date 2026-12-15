---
name: kim-library-modeling
description: Modele ou ajuste personagens, cabelos, roupas e armas no Blender usando as referências 3D e visuais da Kim Library. Use quando a tarefa pedir proporções, construção e acabamento semelhantes aos modelos do catálogo.
---

# Modelar com referências da Kim Library

Escolha o item mais próximo do pedido no [índice JSON](https://nextz0123.github.io/catalogo-3d/vault/index.json). Consulte o [conjunto de referências em três vistas](https://nextz0123.github.io/catalogo-3d/vault/references/index.json). As imagens são renders dos modelos publicados.

## Selecionar uma referência útil

Priorize geometria disponível e confira os avisos em `quality`. Compare o GLB e as vistas frontal, lateral e traseira. Para roupas, use `relations.body` para localizar o corpo correspondente. `export.scope` informa quando a visualização de uma roupa contém uma base de personagem. Cabelos de seis exemplos também estão disponíveis isolados no conjunto de referências.

Alguns pontos de partida são `bonecos-197` para franja curta e casaco com debrum, `bonecos-140` para armadura em camadas, `bonecos-136` para chapéu e manto, `bonecos-182` para assimetria, `bonecos-158` para cabelo claro em pontas e `bonecos-238` para cabelo longo e placas. Escolha pela construção que atende ao pedido.

## Obter semelhança

Importe uma cópia do GLB de referência em uma coleção separada no Blender. Meça a razão entre cabeça e altura total, largura dos ombros, comprimento do tronco, volume do cabelo, espessura das mangas e tamanho das botas. Compare a silhueta nas mesmas três vistas antes de detalhar.

Para editar o modelo fornecido, preserve a escala e os encaixes relevantes ao pedido. Para criar um modelo novo no mesmo estilo, use as medidas e a distribuição de volumes como guias e construa os detalhes solicitados. Uma referência visual fornece direção; a fidelidade depende da modelagem e da comparação efetiva.

- Cabelo deve acompanhar o crânio e manter folga nos olhos, orelhas, nuca e gola. Defina mechas principais, depois as menores. Confira perfil e costas.
- Roupa deve ser provada sobre o corpo de destino. Preserve a origem comum entre corpo e peças. Modele bordas, camadas e pregas que alterem a silhueta. Confira ombros, axilas e cintura.
- Rosto e estampas dependem de UVs corretas. Verifique a posição dos olhos, orientação das imagens, costuras e transparências. Use as texturas disponíveis e identifique as aproximações.
- Armas devem preservar comprimento, espessura, empunhadura e separação dos componentes. A orientação de exibição do catálogo pode ter sido centralizada e girada para inspeção.

## Entregar e verificar

Salve um `.blend` editável com as texturas necessárias incorporadas e exporte o `.glb` solicitado. Reimporte o GLB em uma cena limpa. Compare geometria, materiais, dimensões, frente, perfil e costas com as referências escolhidas. Registre os desvios que permanecerem.

Os GLBs do catálogo representam poses e geometrias estáticas. Rigging, pesos e animações precisam ser preparados e testados quando fizerem parte da tarefa. Compatibilidade como avatar Roblox também exige validação específica no destino. Não prometa um resultado idêntico apenas por ter usado uma skill.
