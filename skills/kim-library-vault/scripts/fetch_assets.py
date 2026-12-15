"""Download selected Kim Library resources from the public JSON index."""
import argparse,hashlib,json,re
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlparse

def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--index',default='https://nextz0123.github.io/catalogo-3d/vault/index.json')
 parser.add_argument('--id',nargs='+',required=True)
 parser.add_argument('--format',default='glb',choices=['glb','blend','rbxmx','thumbnail'])
 parser.add_argument('--destination',type=Path,required=True)
 args=parser.parse_args()
 with urlopen(args.index,timeout=30) as response:index=json.load(response)
 by_id={x['id']:x for x in index['items']};args.destination.mkdir(parents=True,exist_ok=True)
 for uid in args.id:
  item=by_id.get(uid)
  if item is None:raise SystemExit('ID não encontrado '+uid)
  if args.format=='thumbnail':
   thumbnail=item.get('references',{}).get('thumbnail')
   if not thumbnail:raise SystemExit('Miniatura indisponível '+uid)
   asset={'url':thumbnail}
  else:
   asset=next((x for x in item['downloads'] if x['format']==args.format),None)
   if asset is None:raise SystemExit('Formato indisponível '+uid+' '+args.format)
  with urlopen(asset['url'],timeout=60) as response:data=response.read()
  if asset.get('sha256') and hashlib.sha256(data).hexdigest()!=asset['sha256']:raise SystemExit('SHA-256 divergente '+uid)
  filename=re.sub(r'[^a-zA-Z0-9._-]','_',Path(urlparse(asset['url']).path).name)
  target=args.destination/(uid+'--'+filename)
  if target.exists() and target.read_bytes()!=data:raise SystemExit('O destino já contém outro arquivo '+str(target))
  target.write_bytes(data);print(uid,str(target),len(data),flush=True)
if __name__=='__main__':main()
