"""Bake original image-generated color maps and estimated normal/roughness maps.
No network access. Reproducible with Python, Pillow and numpy. Not measured PBR.
"""
from pathlib import Path
import base64, json, hashlib
from PIL import Image, ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parent
A=ROOT/'assets-3d'; source=ROOT/'art-source/original-atlas.png'
image=Image.open(source).convert('RGB'); w,h=image.size
names=['ashlar','flagstone','rubble','oak']; catalog=json.loads((A/'catalog.json').read_text()); receipt={'schema':1,'origin':'AI-generated original texture sheet, OpenAI, for Dungeon Deep; derived maps are estimates','sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'files':[]}; packed={}
# Blend opposing margins symmetrically so first/last rows and columns coincide.
def periodic(arr,band=24):
    arr=arr.copy()
    for axis in (0,1):
        x=np.swapaxes(arr,axis,0)
        for i in range(band):
            weight=.5*(1+np.cos(np.pi*i/band))*.5
            first=x[i].copy();last=x[-1-i].copy()
            x[i]=(1-weight)*first+weight*last; x[-1-i]=(1-weight)*last+weight*first
    return arr
for i,name in enumerate(names):
    x=(i%2)*w//2;y=(i//2)*h//2
    tile=image.crop((x+3,y+3,x+w//2-3,y+h//2-3)).resize((512,512),Image.Resampling.LANCZOS)
    rgb=periodic(np.asarray(tile,dtype=np.float32)); rgb=np.clip(np.rint(rgb),0,255).astype('uint8')
    gray=np.asarray(Image.fromarray(rgb).convert('L').filter(ImageFilter.GaussianBlur(1.2)),dtype=np.float32)/255
    dx=(np.roll(gray,-1,1)-np.roll(gray,1,1))*3.5;dy=(np.roll(gray,-1,0)-np.roll(gray,1,0))*3.5
    normal=np.stack([-dx,dy,np.ones_like(dx)],axis=-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
    normal=np.clip(np.rint((normal*.5+.5)*255),0,255).astype('uint8')
    rough=np.clip(np.rint((.88-.18*gray if i!=3 else .79-.23*gray)*255),0,255).astype('uint8')
    entry={'author':'OpenAI image generation; processed for Dungeon Deep','license':'Original generated for this project; use subject to applicable rights','source':'art-source/original-atlas.png; maps derived from image, not scanned'}
    for key,arr in [('color',rgb),('normal',normal),('roughness',rough)]:
        fn=f'dd-{name}-{key}.png';p=A/fn;Image.fromarray(arr).save(p,optimize=True);entry[key]=fn;receipt['files'].append({'file':fn,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size})
    catalog['surfaces'][str(i)]=entry
    small=Image.fromarray(rgb).resize((256,256),Image.Resampling.LANCZOS);packed[str(i)]=base64.b64encode(small.tobytes()).decode('ascii')
(A/'catalog.json').write_text(json.dumps(catalog,indent=2)+'\n');(A/'ORIGINAL-RECEIPT.json').write_text(json.dumps(receipt,indent=2)+'\n')
(ROOT/'authored-materials.mjs').write_text('// Generated from original texture sheet by prepare-original-materials.py. RGB, 256x256.\nexport const AUTHORED_RGB='+json.dumps(packed,separators=(',',':'))+';\n')
print('4 original material sets / 12 texture files and embedded color maps')
