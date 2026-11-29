#!/usr/bin/env python3
"""Masked low-strength img2img inpaint of the clothing region only.

Init = official-frame plate (from inpaint_yankii.py). Only pixels in the
clothing mask are regenerated; everything else (face, hair, hands, shoes,
FX) is copied back from the official frame. Result colors are re-keyed to
the plate's palette per region. Run inside /workspace/sd/venv.
"""
import argparse, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
import torch
from diffusers import StableDiffusionInpaintPipeline

MODEL = '/workspace/sd/sd15inp'
_pipe = None

def pipe():
    global _pipe
    if _pipe is None:
        torch.set_num_threads(8)
        _pipe = StableDiffusionInpaintPipeline.from_pretrained(
            MODEL, variant='fp16', torch_dtype=torch.float32, safety_checker=None,
            requires_safety_checker=False)
        _pipe.set_progress_bar_config(disable=True)
    return _pipe

def run(plate_rgba, edit_mask, keep_mask, prompt, neg, strength=0.45, steps=24, seed=7,
        long_side=640, guidance=6.5, rekey_regions=()):
    """plate_rgba HxWx4 uint8, edit_mask/keep_mask HxW bool."""
    H, W = edit_mask.shape
    ys, xs = np.where(edit_mask)
    pad = 48
    x0, x1 = max(0, xs.min() - pad), min(W, xs.max() + pad)
    y0, y1 = max(0, ys.min() - pad), min(H, ys.max() + pad)
    bg = np.array([128, 128, 132], np.float32)
    a = plate_rgba[:, :, 3:4].astype(np.float32) / 255.0
    flat = plate_rgba[:, :, :3].astype(np.float32) * a + bg * (1 - a)
    crop = flat[y0:y1, x0:x1]
    m = edit_mask[y0:y1, x0:x1]
    ch, cw = crop.shape[:2]
    sc = long_side / max(ch, cw)
    tw, th = int(round(cw * sc / 8)) * 8, int(round(ch * sc / 8)) * 8
    img = Image.fromarray(crop.astype(np.uint8)).resize((tw, th), Image.LANCZOS)
    mimg = Image.fromarray((m * 255).astype(np.uint8)).resize((tw, th), Image.NEAREST)
    mimg = mimg.filter(ImageFilter.MaxFilter(5))
    g = torch.Generator().manual_seed(seed)
    res = pipe()(prompt=prompt, negative_prompt=neg, image=img, mask_image=mimg,
                 width=tw, height=th, strength=strength, num_inference_steps=steps,
                 guidance_scale=guidance, generator=g).images[0]
    res = np.array(res.resize((cw, ch), Image.LANCZOS)).astype(np.float32)
    # re-key colors per region to the plate palette (mean/std per channel)
    for reg in rekey_regions:
        r = reg[y0:y1, x0:x1] & m
        if r.sum() < 30:
            continue
        for c in range(3):
            src = res[:, :, c][r]; ref = crop[:, :, c][r]
            s_std = src.std() + 1e-3
            res[:, :, c][r] = (src - src.mean()) / s_std * ref.std() + ref.mean()
    # feathered composite into the plate, only inside the edit mask
    feather = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.0))
    f = np.array(feather).astype(np.float32)[..., None] / 255.0
    f = np.where(m[..., None], np.maximum(f, 0.6), f)
    out = plate_rgba.copy()
    region = out[y0:y1, x0:x1, :3].astype(np.float32)
    region = region * (1 - f) + res * f
    out[y0:y1, x0:x1, :3] = np.clip(region, 0, 255).astype(np.uint8)
    out[y0:y1, x0:x1, 3] = np.where(m, 255, out[y0:y1, x0:x1, 3])
    out[keep_mask] = plate_rgba[keep_mask]
    return out
