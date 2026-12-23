import sys
from math import isqrt
import matplotlib.pyplot as plt

# Start of the human HBB coding sequence (beta-globin)
HBB = (
    "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAAC"
    "GTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAG"
    "AGGTTCTTTGAG"
)
COLORS = {"A": "#e63946", "T": "#ffd166", "G": "#4cc9f0", "C": "#f8f9fa"}

def load_fasta(path):
    """Return the first record of a FASTA file."""
    parts, started = [], False
    with open(path) as handle:
        for line in handle:
            if line.startswith(">"):
                if started:
                    break
                started = True
            else:
                parts.append(line.strip().upper())
    return "".join(parts)

def draw_tree(seq, name):
    seq = "".join(base for base in seq if base in COLORS)
    rows = min(isqrt(len(seq)), 20)  # row i holds 2i + 1 bases
    if rows < 3:
        sys.exit("Need at least 9 valid bases.")
    shown = seq[:rows * rows]
    gc = 100 * (shown.count("G") + shown.count("C")) / len(shown)

    fig, ax = plt.subplots(figsize=(8, 10), facecolor="#0b132b")
    index = 0
    for row in range(rows):
        for col in range(2 * row + 1):
            base = shown[index]
            x, y = col - row, -row
            ax.scatter(x, y, s=330, color="#1b4332")
            ax.text(x, y, base, color=COLORS[base], ha="center",
                    va="center", fontsize=11, fontweight="bold")
            index += 1

    ax.scatter(0, 1.2, marker="*", s=900, color="#ffd166")
    ax.add_patch(plt.Rectangle((-1, -rows - 1.5), 2, 2, color="#7f5539"))
    ax.set_title(f"Merry Christmas\n{name} | {len(shown)} nt | GC {gc:.1f}%",
                 color="white", fontsize=16)
    ax.set_xlim(-rows, rows)
    ax.set_ylim(-rows - 2, 2.5)
    ax.axis("off")
    fig.savefig("dna_tree.png", dpi=200, bbox_inches="tight",
                facecolor=fig.get_facecolor())

if __name__ == "__main__":
    if len(sys.argv) > 1:
        draw_tree(load_fasta(sys.argv[1]), sys.argv[1])
    else:
        draw_tree(HBB, "Human HBB")
