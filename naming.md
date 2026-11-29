# Naming

Use **Aurea {Family} {Generation}** in model titles. Use lowercase ASCII separated by hyphens in technical identifiers. Add suffixes in the order size, quantization, specialization when an actual artifact requires them. Omit unknown values.

| Commercial form | Technical form | Meaning | Status |
| --- | --- | --- | --- |
| Aurea Versus 1 | `aurea-versus-1` | Latin for verse. A unit of expression. | Experimental model in development |
| Aurea Lyra 1 | `aurea-lyra-1` | Greek and Latin name for the lyre. Harmony and continuity. | Reserved naming example |
| Aurea Epos 1 | `aurea-epos-1` | Greek for epic verse. Expression at scale. | Reserved naming example |

Present the future families as **Aurea Lyra** and **Aurea Epos**. Avoid generation numbers in availability lists until a model exists. Keep existing provider IDs as configured. For one local Ollama artifact, `ollama create aurea-versus-1 -f Modelfile` registers the current name. Legacy installs may keep their original local tags. See the [compatibility map](https://github.com/aurea-research/research/blob/main/docs/repositories.md) when changing endpoints, folders, or checkpoint references.
