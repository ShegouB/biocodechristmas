# 01. DNA Christmas Tree

![Animated DNA tree](outputs/dna_tree.gif)

The first 121 nucleotides of the human β-globin (*HBB*) coding sequence, drawn as a Christmas tree (GC content 59.5%).

## The biology

*HBB* encodes the β chain of hemoglobin. An A-to-T substitution turns codon `GAG` into `GTG`, replacing glutamate with valine (Glu6Val in the mature protein). Two copies of this variant cause sickle cell anemia. One copy means carrying the sickle cell trait.

## Run

Install the dependencies (see the main README), then run from the `outputs` folder so files are written there:

```bash
cd projects/01-dna-christmas-tree/outputs
python ../src/dna_tree.py       # dna_tree.png
python ../src/animate_tree.py   # dna_tree.gif
python ../src/add_music.py      # dna_tree.mp4 (needs dna_tree.gif)
python ../src/make_video.py     # YouTube and Facebook videos
```

`dna_tree.py` also accepts a FASTA file: `python ../src/dna_tree.py gene.fasta`.

## Outputs

| File | Format |
|---|---|
| [dna_tree.png](outputs/dna_tree.png) | Still image |
| [dna_christmas_youtube.mp4](outputs/dna_christmas_youtube.mp4) | 1920×1080 |
| [dna_christmas_facebook.mp4](outputs/dna_christmas_facebook.mp4) | 1080×1350 |

The music is a synthesized arrangement of "Jingle Bells" (1857, public domain) and a note for each DNA base.
