"""Build the small UI preset from the original lossless V1 atlases."""
import json
from pathlib import Path
from statistics import median
from PIL import Image, ImageChops
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
src = ROOT / "assets/v1"
dst = ROOT / "assets/s"
dst.mkdir(parents=True, exist_ok=True)
original = json.loads((src / "animation.json").read_text())
sheets = [Image.open(src / p["file"]).convert("RGBA") for p in original["pages"]]
CELL, COLS, ROWS, FPS, COUNT = 96, 6, 6, 18, 72
# Sample the entire original motion, including both endpoints; never redraw the character.
indices = [round(i * (original["frameCount"] - 1) / (COUNT - 1)) for i in range(COUNT)]
frames = []
boxes = []
for index in indices:
    f = original["frames"][index]
    im = sheets[f["page"]].crop((f["x"], f["y"], f["x"]+f["width"], f["y"]+f["height"]))
    im = im.resize((CELL,CELL), Image.Resampling.LANCZOS)
    box = im.getchannel("A").point(lambda x: 255 if x >= 160 else 0).getbbox()
    if box:
        x0,y0,x1,y1=box
        boxes.append((max(x1-x0,y1-y0),(x0+x1)/2,(y0+y1)/2))
    frames.append(im)
atlases=[]
for page in range(2):
    atlas=Image.new("RGBA",(COLS*CELL,ROWS*CELL))
    for j,im in enumerate(frames[page*36:(page+1)*36]):
        atlas.paste(im,((j%COLS)*CELL,(j//COLS)*CELL))
    atlases.append(atlas)
def encode(lossless=False, quality=90):
    out=[]
    for atlas in atlases:
        buf=BytesIO()
        atlas.save(buf,format="WEBP",lossless=lossless,quality=quality,method=6,alpha_quality=100,exact=True)
        out.append(buf.getvalue())
    return out
# Prefer lossless, then highest available quality under 300 KB. Hard cap 400 KB.
blobs=encode(True); encoding="lossless"; quality=100
if sum(map(len,blobs))>300_000:
    for q in (95,92,90,88,85,82,80,75,70):
        blobs=encode(False,q); encoding="lossy"; quality=q
        if sum(map(len,blobs))<=300_000:break
total=sum(map(len,blobs))
assert total<=400_000, f"Preset exceeds budget: {total}"
pages=[]
for n,blob in enumerate(blobs,1):
    name=f"spritesheet-{n}.webp"
    (dst/name).write_bytes(blob)
    decoded=Image.open(BytesIO(blob)).convert("RGBA")
    assert decoded.size==(576,576)
    assert ImageChops.difference(decoded.getchannel("A"),atlases[n-1].getchannel("A")).getbbox() is None, "Alpha changed"
    pages.append({"file":name,"startFrame":(n-1)*36,"frameCount":36,"bytes":len(blob)})
manifest={"name":"Norm S","fps":FPS,"frameCount":COUNT,"cell":{"width":CELL,"height":CELL},"columns":COLS,"rows":ROWS,"loop":"pingpong","loopDurationMs":2*(COUNT-1)*1000/FPS,"pages":pages,"totalBytes":total,"encoding":encoding,"quality":quality,"sourceFrames":indices,"optical":{"dimension":median(b[0] for b in boxes),"cx":median(b[1] for b in boxes),"cy":median(b[2] for b in boxes)}}
(dst/"animation.json").write_text(json.dumps(manifest,indent=2)+"\n")
print(json.dumps(manifest,indent=2))
