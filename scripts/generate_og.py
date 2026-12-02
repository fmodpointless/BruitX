#!/usr/bin/env python3
"""
Generates assets/og-card.png (1200x630) dynamically from live Discord user info.
Matches the dark ambient embed card layout with PFP, Display Name, Username,
and "Slopped fully with AI" footer.
"""

from __future__ import annotations

import io
import json
import os
import re
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config.js"
OUTPUT_PATH = ROOT / "assets" / "og-card.png"

DEFAULT_USER_ID = "1043565813577293965"
DEFAULT_DISPLAY_NAME = "BruitX"
DEFAULT_USERNAME = "bruiiiit"
DEFAULT_AVATAR_URL = (
    "https://cdn.discordapp.com/avatars/1043565813577293965/"
    "93bbc753cd25feb049d8a0114f7996df.png?size=512"
)


def parse_config() -> tuple[str, str, str, str]:
    user_id = DEFAULT_USER_ID
    accent = "#38e8d6"
    display_name = DEFAULT_DISPLAY_NAME
    username = DEFAULT_USERNAME
    if CONFIG_PATH.exists():
        text = CONFIG_PATH.read_text(encoding="utf-8")
        if m := re.search(r'discordUserId:\s*"([^"]+)"', text):
            user_id = m.group(1)
        if m := re.search(r'accentColor:\s*"([^"]+)"', text):
            accent = m.group(1)
        if m := re.search(r'displayName:\s*"([^"]+)"', text):
            display_name = m.group(1)
        if m := re.search(r'username:\s*"([^"]+)"', text):
            username = m.group(1)
    return user_id, accent, display_name, username


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def fetch_discord_user(user_id: str, fb_name: str, fb_user: str) -> tuple[str, str, bytes]:
    display_name = fb_name
    username = fb_user
    avatar_url = DEFAULT_AVATAR_URL

    try:
        req = urllib.request.Request(
            f"https://japi.rest/discord/v1/user/{user_id}",
            headers={"User-Agent": "BruitX-OG-Generator/1.0"},
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        data = payload.get("data") or {}
        display_name = data.get("global_name") or data.get("username") or display_name
        username = data.get("username") or username
        if data.get("avatarURL"):
            raw_url = data["avatarURL"]
            avatar_url = raw_url if "?" in raw_url else f"{raw_url}?size=512"
    except Exception as exc:
        print(f"[warn] Live Discord lookup failed ({exc}); using fallback profile.")

    req_img = urllib.request.Request(
        avatar_url, headers={"User-Agent": "BruitX-OG-Generator/1.0"}
    )
    with urllib.request.urlopen(req_img, timeout=10) as resp:
        avatar_bytes = resp.read()

    return display_name, username, avatar_bytes


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        [
            r"C:\Windows\Fonts\segoeuib.ttf",
            r"C:\Windows\Fonts\arialbd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ]
        if bold
        else [
            r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def build_og_image() -> None:
    user_id, accent_hex, fb_name, fb_user = parse_config()
    display_name, username, avatar_bytes = fetch_discord_user(user_id, fb_name, fb_user)
    accent_rgb = hex_to_rgb(accent_hex)

    # Render at 2x resolution for crisp anti-aliased edges, then downsample to 1200x630
    scale = 2
    W, H = 1200 * scale, 630 * scale
    canvas = Image.new("RGBA", (W, H), (7, 8, 12, 255))

    # Right-side atmospheric radial glow (matching reference image composition)
    glow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow_layer)
    gx, gy = int(W * 0.80), int(H * 0.48)
    for radius, alpha in [(980, 32), (760, 38), (540, 42), (340, 28)]:
        glow_draw.ellipse(
            (gx - radius, gy - radius, gx + radius, gy + radius),
            fill=(*accent_rgb, alpha),
        )
    # Subtle deep violet undertone lower-right
    vx, vy = int(W * 0.90), int(H * 0.86)
    glow_draw.ellipse(
        (vx - 520, vy - 520, vx + 520, vy + 520),
        fill=(124, 92, 255, 28),
    )
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=140))
    canvas = Image.alpha_composite(canvas, glow_layer)

    # Subtle Liquid Glass outer highlight border
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # Circular PFP with subtle soft glow & crisp rim
    pfp_size = 188 * scale
    pfp_x = 92 * scale
    pfp_y = 86 * scale

    pfp_glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pgd = ImageDraw.Draw(pfp_glow)
    cx = pfp_x + pfp_size // 2
    cy = pfp_y + pfp_size // 2
    r_glow = pfp_size // 2 + 24 * scale
    pgd.ellipse((cx - r_glow, cy - r_glow, cx + r_glow, cy + r_glow), fill=(*accent_rgb, 65))
    pfp_glow = pfp_glow.filter(ImageFilter.GaussianBlur(radius=42))
    canvas = Image.alpha_composite(canvas, pfp_glow)

    avatar = Image.open(io.BytesIO(avatar_bytes)).convert("RGBA")
    avatar = avatar.resize((pfp_size, pfp_size), Image.Resampling.LANCZOS)

    mask = Image.new("L", (pfp_size, pfp_size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, pfp_size - 1, pfp_size - 1), fill=255)
    canvas.paste(avatar, (pfp_x, pfp_y), mask)

    # Crisp glass ring around avatar
    ring_pad = 3 * scale
    od.ellipse(
        (
            pfp_x - ring_pad,
            pfp_y - ring_pad,
            pfp_x + pfp_size + ring_pad,
            pfp_y + pfp_size + ring_pad,
        ),
        outline=(255, 255, 255, 72),
        width=3 * scale,
    )

    # Typography
    font_name = load_font(86 * scale, bold=True)
    font_user = load_font(38 * scale, bold=False)
    font_footer = load_font(34 * scale, bold=False)
    font_footer_accent = load_font(34 * scale, bold=True)

    text_x = pfp_x + pfp_size + 52 * scale
    name_y = pfp_y + 22 * scale
    user_y = name_y + 104 * scale

    od.text((text_x, name_y), display_name, font=font_name, fill=(248, 250, 255, 255))
    od.text((text_x, user_y), f"@{username}", font=font_user, fill=(185, 195, 214, 215))

    # Bottom footer: "Slopped fully with AI"
    footer_x = pfp_x
    footer_y = H - 108 * scale
    prefix = "Slopped fully with "
    suffix = "AI"
    od.text((footer_x, footer_y), prefix, font=font_footer, fill=(170, 180, 198, 225))
    prefix_w = od.textlength(prefix, font=font_footer)
    od.text(
        (footer_x + prefix_w, footer_y),
        suffix,
        font=font_footer_accent,
        fill=(*accent_rgb, 255),
    )

    canvas = Image.alpha_composite(canvas, overlay)
    final = canvas.resize((1200, 630), Image.Resampling.LANCZOS).convert("RGB")
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    final.save(OUTPUT_PATH, format="PNG", optimize=True)
    print(f"Generated {OUTPUT_PATH} ({display_name} / @{username})")


if __name__ == "__main__":
    build_og_image()
