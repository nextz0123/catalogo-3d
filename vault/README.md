# Kim Library Vault

Índice público de bonecos, roupas, armas e VFX da Kim Library, gerado a partir dos dados e arquivos publicados no site.

## Endereços

- [Índice completo](https://nextz0123.github.io/catalogo-3d/vault/index.json)
- [Bonecos](https://nextz0123.github.io/catalogo-3d/vault/bonecos.json)
- [Roupas](https://nextz0123.github.io/catalogo-3d/vault/roupas.json)
- [Armas](https://nextz0123.github.io/catalogo-3d/vault/armas.json)
- [VFX](https://nextz0123.github.io/catalogo-3d/vault/vfx.json)
- [Schema JSON](https://nextz0123.github.io/catalogo-3d/vault/schema.json)
- [Referências em três vistas](https://nextz0123.github.io/catalogo-3d/vault/references/index.json)

## Estrutura

`items` contém um registro por entrada do catálogo. `id` combina coleção e número local, como `bonecos-197`. `source_id` é o número original. `name` é o nome do item no catálogo. `categories` e `tags` servem para filtrar. `anime` e `character` são classificações do catálogo, acompanhadas por notas quando a identificação é provável.

`downloads` é uma lista de arquivos reais. Cada arquivo informa `format`, `url`, `media_type`, `bytes` e, quando calculado, `sha256`. Todos os endereços são absolutos. Modelos visualmente idênticos podem compartilhar o mesmo arquivo exportado, indicado por `export.shared_with`. O agrupamento considera os dados de geometria, materiais e transformações do GLB, ignorando apenas o nome do objeto raiz.

`availability.geometry` pode ser `available`, `partial`, `unavailable` ou `engine_specific`. `availability.glb` informa a existência do download estático. `availability.blend` informa a existência de projeto nativo. `quality.flags` e `quality.notes` mantêm as limitações do visualizador e da exportação.

`references.thumbnail` é uma imagem de consulta rápida. Quando há um conjunto de vistas, `references.views` contém `front`, `side` e `back`. `relations.body` e `relations.outfit` vinculam corpo e roupa. `details_url` aponta para os metadados completos de um único item, para evitar ler o catálogo inteiro em cada tarefa.

## Uso em uma IA

Selecione uma coleção, filtre os registros e verifique disponibilidade e qualidade. Baixe o formato disponível para a ferramenta de destino. O visualizador HTML serve para inspeção humana. Um modelo de linguagem precisa de ferramentas de download e de edição 3D para manipular os arquivos.

```python
import json
from urllib.request import urlopen

url = 'https://nextz0123.github.io/catalogo-3d/vault/armas.json'
items = json.load(urlopen(url))['items']
kunais = [x for x in items if 'Kunais' in x['categories'] and x['availability']['glb']]
for item in kunais:
    print(item['id'], item['name'], item['downloads'])
```

Os arquivos são estáticos. Filtros em parâmetros de URL não são uma API de consulta. O filtro deve ser aplicado no cliente.

## Reconstruções e VFX

As exportações GLB usam a representação atual do catálogo. Podem ser adaptações, ter materiais aproximados ou conter somente parte da geometria original. Algumas roupas incluem uma base de personagem para exibir estampas; consulte `export.scope`. As imagens de referência e os previews não constituem prova de rigging ou compatibilidade com avatar Roblox.

VFX têm arquivos Roblox, dados de componentes, cenas e previews em loop. Emissão contínua, rastros ilustrativos, feixes aproximados e malhas indisponíveis são indicados nos metadados. O vault não fornece uma animação Blender equivalente ao mecanismo Roblox para esses efeitos.

A identificação de anime segue o catálogo e pode ser provável. A licença dos assets não está especificada. Não há credenciais ou acesso privado nos arquivos deste vault.

## Skills

- [Consultar e baixar recursos](https://nextz0123.github.io/catalogo-3d/skills/kim-library-vault/SKILL.md)
- [Modelar usando as referências](https://nextz0123.github.io/catalogo-3d/skills/kim-library-modeling/SKILL.md)

Essas instruções ajudam a escolher e estudar referências. A semelhança de um novo modelo depende do trabalho de modelagem e das verificações realizadas.
