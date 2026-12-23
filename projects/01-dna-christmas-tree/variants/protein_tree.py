"""Translate HBB (or a coding FASTA file) and draw the protein as a tree."""
import sys
from math import isqrt
from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from dna_tree import HBB, load_fasta
from mutation_game import CODE

GROUPS = {
    "Hydrophobic": ("AVILMFWP", "#ffd166"),
    "Polar / glycine": ("STNQCYG", "#4cc9f0"),
    "Positive": ("KRH", "#9d8df1"),
    "Negative": ("DE", "#e63946"),
}


def translate(dna):
    """Translate frame 1 up to the first stop or unreadable codon."""
    protein = ""
    for i in range(0, len(dna) - 2, 3):
        residue = CODE.get(dna[i:i + 3], "*")
        if residue == "*":
            break
        protein += residue
    return protein


def main():
    dna = load_fasta(sys.argv[1]) if len(sys.argv) > 1 else HBB
    protein = translate(dna.replace("U", "T"))
    rows = min(isqrt(len(protein)), 12)
    if rows < 3:
        sys.exit("Need at least 9 amino acids in frame 1.")
    color = {aa: c for letters, c in GROUPS.values() for aa in letters}

    fig, ax = plt.subplots(figsize=(8, 9), facecolor="#0b132b")
    positions = [(c - r, -r) for r in range(rows) for c in range(2 * r + 1)]
    for (x, y), aa in zip(positions, protein):
        ax.scatter(x, y, s=(6 / rows) ** 2 * 1100, color=color[aa])
        ax.text(x, y, aa, color="#0b132b", ha="center", va="center",
                fontsize=18 * min(1, 6 / rows), fontweight="bold")
    ax.scatter(0, 0.9, marker="*", s=900, color="#ffd166")
    ax.add_patch(plt.Rectangle((-0.6, -rows - 0.6), 1.2, 1.1, color="#7f5539"))
    ax.set_title(f"From DNA to protein\nFirst {rows * rows} amino acids",
                 color="white", fontsize=16)
    handles = [Line2D([], [], marker="o", ls="", ms=12, color=c, label=name)
               for name, (_, c) in GROUPS.items()]
    ax.legend(handles=handles, loc="upper center", bbox_to_anchor=(0.5, 0),
              ncol=2, frameon=False, labelcolor="white", fontsize=12)
    ax.set_xlim(-rows, rows)
    ax.set_ylim(-rows - 1, 1.8)
    ax.axis("off")
    fig.savefig("protein_tree.png", dpi=200, bbox_inches="tight",
                facecolor=fig.get_facecolor())


if __name__ == "__main__":
    main()
