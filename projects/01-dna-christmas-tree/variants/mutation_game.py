"""Hide one point mutation in the HBB tree. Makes puzzle.png and answer.png."""
import argparse
import random
import sys
from itertools import product
from pathlib import Path
import matplotlib.pyplot as plt

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from dna_tree import HBB, COLORS

ROWS = 11
# Standard genetic code, codons ordered TCAG
CODE = dict(zip(("".join(c) for c in product("TCAG", repeat=3)),
    "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG"))


def classify(pos, new):
    """Return (kind, old codon, new codon) for a substitution."""
    start = pos - pos % 3
    old = HBB[start:start + 3]
    mutated = old[:pos % 3] + new + old[pos % 3 + 1:]
    a, b = CODE[old], CODE[mutated]
    kind = "silent" if a == b else "nonsense" if b == "*" else "missense"
    return kind, old, mutated


def draw(seq, path, title, mark=None):
    fig, ax = plt.subplots(figsize=(8, 10), facecolor="#0b132b")
    positions = [(c - r, -r) for r in range(ROWS) for c in range(2 * r + 1)]
    for i, ((x, y), base) in enumerate(zip(positions, seq)):
        hit = i == mark
        ax.scatter(x, y, s=520 if hit else 330, color="white" if hit else "#1b4332")
        ax.text(x, y, base, color="#d00000" if hit else COLORS[base],
                ha="center", va="center", fontsize=11, fontweight="bold")
    ax.scatter(0, 1.2, marker="*", s=900, color="#ffd166")
    ax.add_patch(plt.Rectangle((-1, -ROWS - 1.5), 2, 2, color="#7f5539"))
    ax.set_title(title, color="white", fontsize=15)
    ax.set_xlim(-ROWS, ROWS)
    ax.set_ylim(-ROWS - 2, 2.5)
    ax.axis("off")
    fig.savefig(path, dpi=200, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--kind", choices=["silent", "missense", "nonsense"],
                        default="missense")
    parser.add_argument("--seed", type=int, default=24)
    args = parser.parse_args()

    # Skip the start codon and the well-known sickle cell position (index 19)
    choices = [(i, n) for i in range(3, ROWS * ROWS) for n in "ATGC"
               if n != HBB[i] and i != 19 and classify(i, n)[0] == args.kind]
    pos, new = random.Random(args.seed).choice(choices)
    _, old_codon, new_codon = classify(pos, new)
    seq = HBB[:pos] + new + HBB[pos + 1:ROWS * ROWS]

    draw(seq, "puzzle.png", "One base has mutated. Can you find it?")
    draw(seq, "answer.png",
         f"Position {pos + 1}: {HBB[pos]} to {new} ({args.kind})\n"
         f"Codon {pos // 3}: {old_codon} to {new_codon}, "
         f"{CODE[old_codon]} to {CODE[new_codon]}", mark=pos)


if __name__ == "__main__":
    main()
