# M³-Bench project website

Static project page for **M³-Bench: Can Vision-Language Models Read Assembly Manuals Like Humans?**, accepted at AAAI 2027.

## Preview

Run `python -m http.server 4173` in this directory, then open `http://localhost:4173`.
No build, package installation, database, or API key is required.

## Publish with GitHub Pages

Upload the contents of this directory to the repository root. In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, then save.

## Add the arXiv link

Edit `config.js` and set `arxivUrl` to the final HTTPS arXiv URL. The paper button automatically becomes active. Do not edit links in multiple places.

## Files

- `index.html`: page content and metadata
- `styles.css`: responsive layout and design
- `app.js`: sample explorer, result tables, image zoom, copy and CSV controls
- `config.js`: external link configuration
- `data.js`: six dataset questions and three reviewed multi-turn adaptations and the paper's results for 33 models
- `assets/`: optimized paper figures and sample manual images
- `assets/provenance.json`: dataset revision and original image paths

## Content provenance

Figures and model results come from `M3_benchmark_AAAI.zip`, using its current TeX and figures. The comparison table follows Table 1 in that archive. Single-turn questions come from the public Hugging Face dataset at the revision recorded in `assets/provenance.json`. The three multi-turn conversations are explicitly labeled website adaptations: their questions and answers were revised against the displayed manual images on December 4, 2026. They are not verbatim benchmark annotations and do not alter the released dataset or the reported evaluation results. Original session IDs and source image paths are retained for traceability. The site includes selected examples, not the full benchmark.

The site reports 722 multi-turn sessions / 5,234 turns and the manuscript's average of 4.0 images per question. Overall, L1/L2/L3, abstention, and multi-turn metrics retain their distinct definitions.

QA annotations are CC BY 4.0. Manual images remain the property of their original publishers and are provided for non-commercial research. This repository does not grant additional rights to source manual imagery.
