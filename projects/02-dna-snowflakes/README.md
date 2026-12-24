# 02. DNA Snowflakes

Type a name, turn it into DNA and watch it grow into a snowflake with sound.

Open `index.html` in a browser. No installation is needed.

Use **Download video** to record the growth with sound (MP4 or WebM, depending on the browser). Keep the tab visible while it records.

## How it works

- The name is read as UTF-8 bytes, and every two bits become one base (00=A, 01=C, 10=G, 11=T).
- Each base adds one segment: A a plain stem, T short twigs, G long twigs, C a crystal plate.
- The arm is repeated six times.
- The HBB buttons compare the first 60 nucleotides of the human gene with the sickle cell variant.

This is art driven by sequence data, not a model of ice or protein structure.
