"""Animate the HBB tree: growth, twinkling lights, then the sickle cell variant."""
import random
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation, PillowWriter
from dna_tree import HBB, COLORS

ROWS = 11
SEQ = HBB[:ROWS * ROWS]
MUTATION = 19  # 0-based index: A in codon GAG -> GTG
REVEAL, TWINKLE, HOLD = 61, 30, 36

fig, ax = plt.subplots(figsize=(6, 7.5), facecolor="#0b132b")
fig.subplots_adjust(left=0, right=1, bottom=0, top=0.9)
ax.set_xlim(-ROWS, ROWS)
ax.set_ylim(-ROWS - 2, 2.5)
ax.axis("off")
title = ax.set_title("", color="white", fontsize=14)

positions = [(c - r, -r) for r in range(ROWS) for c in range(2 * r + 1)]
balls, letters = [], []
for (x, y), base in zip(positions, SEQ):
    balls.append(ax.scatter(x, y, s=200, color="#1b4332", visible=False))
    letters.append(ax.text(x, y, base, color=COLORS[base], ha="center",
                           va="center", fontsize=9, fontweight="bold", visible=False))

star = ax.scatter(0, 1.2, marker="*", s=600, color="#ffd166", visible=False)
ax.add_patch(plt.Rectangle((-1, -ROWS - 1.5), 2, 2, color="#7f5539"))
gc = 100 * (SEQ.count("G") + SEQ.count("C")) / len(SEQ)


def update(frame):
    if frame < REVEAL:
        for i in range(min(2 * (frame + 1), len(SEQ))):
            balls[i].set_visible(True)
            letters[i].set_visible(True)
        title.set_text("Growing a tree from the HBB gene")
    elif frame < REVEAL + TWINKLE:
        star.set_visible(True)
        lit = set(random.sample(range(len(SEQ)), 15))
        for i, ball in enumerate(balls):
            ball.set_color("#2d6a4f" if i in lit else "#1b4332")
            ball.set_sizes([270 if i in lit else 200])
        title.set_text(f"Merry Christmas\n{len(SEQ)} nt | GC {gc:.1f}%")
    else:
        for ball in balls:
            ball.set_color("#1b4332")
            ball.set_sizes([200])
        balls[MUTATION].set_color("#ffffff")
        balls[MUTATION].set_sizes([420])
        letters[MUTATION].set_text("T")
        letters[MUTATION].set_color("#d00000")
        title.set_text("One base changes: A to T\nGlu to Val: sickle cell variant")
    return []


random.seed(25)
animation = FuncAnimation(fig, update, frames=REVEAL + TWINKLE + HOLD)
animation.save("dna_tree.gif", writer=PillowWriter(fps=10),
               savefig_kwargs={"facecolor": fig.get_facecolor()})
