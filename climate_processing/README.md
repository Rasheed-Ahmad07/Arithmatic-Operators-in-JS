# Solomon Islands Climate Data — Time-Slice Processing

CDO + Bash script for standardizing the time dimension of CMIP/GeoMIP NetCDF
files clipped to the Solomon Islands region.

## Quick Start

```bash
chmod +x time_slice_solomon.sh
./time_slice_solomon.sh /path/to/BASE_DIR
```

### Directory Layout

**Input:**
```
BASE_DIR/solomon_islands/1x1_grid_data/<variable>/<scenario>/*.nc
```

**Output:**
```
BASE_DIR/solomon_islands/time_slice_data/<variable>/<scenario>/*.nc
```

### Time-Slice Rules

| Scenario   | Date Range                |
|------------|---------------------------|
| historical | 1995-01-01 → 2014-12-31   |
| All others | 2020-01-01 → 2099-12-31   |

---

## Why CDO Is Optimal Here

1. **Streaming I/O** — CDO reads and writes NetCDF data in a streaming fashion.
   It never loads the full file into RAM; it processes one time-step (or record)
   at a time. This makes it safe for multi-GB daily-resolution files on machines
   with limited memory.

2. **CF-convention aware** — CDO natively understands CF-compliant time axes,
   calendar types (365-day, 360-day, gregorian), and unit strings
   (`days since …`). `seldate` resolves calendar-aware date selection without
   manual index math.

3. **Single binary, zero dependencies** — No Python interpreter, no virtual
   environments, no pip installs. CDO is a self-contained C/C++ binary
   available in every major HPC module system and Linux package manager.

4. **Proven at scale** — CDO is the de-facto standard in the CMIP/CORDEX
   community for post-processing. It is maintained by the Max Planck Institute
   and battle-tested on petabyte-scale ESGF archives.

## Why This Workflow Is Safe for Large Climate Datasets

| Safety feature | How it's implemented |
|---|---|
| **Skip existing** | Output file existence is checked before any CDO call, avoiding redundant work and accidental overwrites. |
| **Atomic cleanup** | Input files are only deleted when *both* conditions hold: CDO exited 0 **and** the output file exists on disk. |
| **Fail-safe** | On CDO failure, the input is preserved and any partial output is removed, leaving the dataset in a consistent state. |
| **Idempotent** | Re-running the script is always safe — already-processed files are skipped with a log message. |
| **No in-place mutation** | Input and output live in separate directory trees (`1x1_grid_data/` vs `time_slice_data/`), so the original data is never modified in place. |

## Why Bash Batching Is Preferred over Python for This Step

1. **No overhead** — Bash invokes CDO directly as a subprocess. Python would add
   a layer of `subprocess.run()` or `os.system()` calls around the same CDO
   binary, adding process-spawn overhead and complexity with no analytical
   benefit.

2. **Native glob and path handling** — Bash's `for f in dir/*.nc` is a zero-cost
   glob expansion handled by the shell. Python's `pathlib.glob()` or `os.walk()`
   achieve the same thing but require more boilerplate.

3. **HPC portability** — SLURM job scripts, PBS scripts, and module
   environments are Bash-native. A pure Bash script can be pasted directly into
   a job submission file with no Python version or venv concerns.

4. **Reproducibility** — The script has exactly one external dependency (CDO).
   No `requirements.txt`, no `conda env`, no version conflicts.

5. **Transparency** — Every operation is a visible shell command. There is no
   hidden state, no object model, and no abstraction layers to debug.
