"""Streamlit app: paste a DNA sequence and download it as a Christmas tree."""
import io
import sys
from math import isqrt
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import streamlit as st

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from dna_tree import HBB, COLORS


def clean(text):
    """Keep the first FASTA record. Return (sequence, invalid characters)."""
    lines = [l.strip() for l in text.strip().splitlines() if l.strip()]
    if lines and lines[0].startswith(">"):
        lines = lines[1:]
    record = []
    for line in lines:
        if line.startswith(">"):
            break
        record.append(line)
    seq = "".join("".join(record).split()).upper().replace("U", "T")
    return seq, sorted(set(seq) - set("ATGC"))


def make_tree(seq, rows, title):
    fig, ax = plt.subplots(figsize=(8, 10), facecolor="#0b132b")
    positions = [(c - r, -r) for r in range(rows) for c in range(2 * r + 1)]
    for (x, y), base in zip(positions, seq):
        ax.scatter(x, y, s=(11 / rows) ** 2 * 330, color="#1b4332")
        ax.text(x, y, base, color=COLORS[base], ha="center", va="center",
                fontsize=11 * min(1, 11 / rows), fontweight="bold")
    ax.scatter(0, 1.2, marker="*", s=700, color="#ffd166")
    ax.add_patch(plt.Rectangle((-1, -rows - 1.5), 2, 2, color="#7f5539"))
    ax.set_title(title, color="white", fontsize=15, parse_math=False)
    ax.set_xlim(-rows, rows)
    ax.set_ylim(-rows - 2, 2.5)
    ax.axis("off")
    buffer = io.BytesIO()
    fig.savefig(buffer, format="png", dpi=200, bbox_inches="tight",
                facecolor=fig.get_facecolor())
    plt.close(fig)
    return buffer.getvalue()


st.title("Grow your DNA Christmas tree")
text = st.text_area("Paste a DNA or RNA sequence (plain or FASTA)", HBB, height=150)
message = st.text_input("Message on top", "Merry Christmas", max_chars=40)
seq, invalid = clean(text)

if invalid:
    st.error(f"Invalid characters: {', '.join(invalid[:10])}. Use A, T, G, C or U.")
elif len(seq) < 9:
    st.warning("Enter at least 9 bases.")
else:
    rows = min(isqrt(len(seq)), 20)
    shown = seq[:rows * rows]
    gc = 100 * (shown.count("G") + shown.count("C")) / len(shown)
    png = make_tree(shown, rows, f"{message}\n{len(shown)} nt | GC {gc:.1f}%")
    st.image(png)
    if len(seq) > len(shown):
        st.info(f"The tree shows the first {len(shown)} of {len(seq)} bases.")
    st.download_button("Download PNG", png, "my_dna_tree.png", "image/png")
