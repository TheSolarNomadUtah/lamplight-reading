import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
print(json.dumps({'w': im.size[0], 'h': im.size[1], 'd': list(im.tobytes())}))
