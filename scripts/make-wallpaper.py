# -*- coding: utf-8 -*-
"""生成一张同源壁纸，让 WebGL 玻璃有东西可折射。"""
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(7)
W, H = 1920, 1200
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
xn, yn = xx / W, yy / H


def blob(cx, cy, rx, ry, color, strength):
    d = np.sqrt(((xn - cx) / rx) ** 2 + ((yn - cy) / ry) ** 2)
    f = np.clip(1 - d, 0, 1) ** 2 * strength
    return f[..., None] * np.array(color, dtype=np.float32)


img = np.ones((H, W, 3), dtype=np.float32) * np.array([13, 15, 26], dtype=np.float32)
img += blob(0.18, 0.10, 0.55, 0.55, [106, 76, 255], 1.00)
img += blob(0.88, 0.92, 0.55, 0.60, [0, 194, 255], 0.85)
img += blob(0.72, 0.22, 0.35, 0.40, [255, 94, 168], 0.45)
img += blob(0.38, 0.78, 0.40, 0.45, [88, 132, 255], 0.35)

sheen = np.clip(xn * 0.8 + yn * 0.6, 0, 1)
img += (np.sin(sheen * np.pi * 1.4) ** 8)[..., None] * 18.0
img += rng.normal(0, 3.2, (H, W, 1)).astype(np.float32)

im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")
im = im.filter(ImageFilter.GaussianBlur(1.2))
im.save("public/assets/wallpaper.jpg", quality=88, optimize=True)
print("wallpaper", im.size)
