![BioCode Christmas](assets/cover.png)

# BioCode Christmas

Small festive projects that mix biology and code, built over the 2026 holidays.

## Projects

| # | Project | What it does | Status |
|---|---|---|---|
| 01 | [DNA Christmas Tree](projects/01-dna-christmas-tree) | Turns the human *HBB* gene into an animated, musical tree | Done |
| 02 | Wish hidden in codons | Encodes a message as DNA and decodes it back | Planned |
| 03 | Lights that read a genome | ESP32 simulation with one LED color per base | Planned |
| 04 | My 2026 in data | Dashboard of the year | Planned |
| 05 | Wishes for 2027 | AI greeting card generator | Planned |

## Quick start

```bash
git clone https://github.com/ShegouB/biocodechristmas.git
cd biocodechristmas
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Structure

```
biocodechristmas/
├── assets/                     cover image
├── projects/
│   └── 01-dna-christmas-tree/
│       ├── src/                Python scripts
│       ├── outputs/            images, animation, videos
│       └── README.md
├── requirements.txt
└── LICENSE
```

## Author

Boris Djagou ([@ShegouB](https://github.com/ShegouB))

## License

[MIT](LICENSE)
