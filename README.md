# TEEM

**Task-Guided Event Evidence Memory for Long-Horizon Manipulation**

Bang Hu, Jiacheng Liu, Ping Chen, Fan Zhang, Wei Cao

> Project page: `https://blackhole-h.github.io/TEEM/` · Paper: [arXiv:2611.37109](https://arxiv.org/abs/2611.37109)

TEEM keeps the visual evidence a long-horizon task needs before it leaves the
view. At task initialisation a VLM planner turns the instruction into ordered
subtasks linked to target regions and evidence slots; during execution, event
cues propose candidate moments and target-conditioned scoring decides which
observations are worth a record. The selected RGB observations enter the
receiving VLA policy through its native memory pathway, with no change to its
backbone or action-generation mechanism.

## Structure

```
TEEM/
├─ docs/        project page (GitHub Pages serves this folder)
├─ teem/        method implementation  (to be released)
├─ scripts/     training / evaluation entry points  (to be released)
├─ LICENSE
└─ README.md
```

## Code

The implementation, configs and checkpoints will be released here. Until then
the project page in `docs/` documents the method and the evaluation.

## Citation

```bibtex
@misc{hu2026teem,
  title         = {TEEM: Task-Guided Event Evidence Memory for Long-Horizon Manipulation},
  author        = {Hu, Bang and Liu, Jiacheng and Chen, Ping and Zhang, Fan and Cao, Wei},
  year          = {2026},
  eprint        = {2611.37109},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2611.37109}
}
```

## License

MIT — see [LICENSE](LICENSE).
