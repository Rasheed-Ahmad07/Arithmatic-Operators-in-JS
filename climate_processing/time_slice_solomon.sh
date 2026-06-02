#!/usr/bin/env bash
# =============================================================================
# time_slice_solomon.sh
#
# Standardize the time dimension of CMIP/GeoMIP NetCDF files for the
# Solomon Islands region using CDO seldate.
#
# Directory layout expected:
#   BASE_DIR/solomon_islands/1x1_grid_data/<variable>/<scenario>/*.nc
#
# Output written to:
#   BASE_DIR/solomon_islands/time_slice_data/<variable>/<scenario>/*.nc
#
# Usage:
#   ./time_slice_solomon.sh /path/to/BASE_DIR
#
# Requirements: CDO (Climate Data Operators) must be installed and on PATH.
# =============================================================================
set -euo pipefail

# ─────────────────────────────────────────────────────────────────────────────
# Configuration
# ─────────────────────────────────────────────────────────────────────────────
VARIABLES=("hurs" "tasmax")
SCENARIOS=("g6solar" "g6sulfur" "historical" "ssp126" "ssp245" "ssp585")

# Time-slice ranges per scenario type
HIST_START="1995-01-01"
HIST_END="2014-12-31"
FUTURE_START="2020-01-01"
FUTURE_END="2099-12-31"

# Filename date-stamp replacements
HIST_DATE_STAMP="19950101-20141231"
FUTURE_DATE_STAMP="20200101-20991231"

# ─────────────────────────────────────────────────────────────────────────────
# Validate inputs
# ─────────────────────────────────────────────────────────────────────────────
if [[ $# -lt 1 ]]; then
    echo "Usage: $0 <BASE_DIR>"
    echo "  BASE_DIR  Root directory containing solomon_islands/ data tree."
    exit 1
fi

BASE_DIR="$1"
INPUT_ROOT="${BASE_DIR}/solomon_islands/1x1_grid_data"
OUTPUT_ROOT="${BASE_DIR}/solomon_islands/time_slice_data"

if [[ ! -d "${INPUT_ROOT}" ]]; then
    echo "ERROR: Input directory does not exist: ${INPUT_ROOT}"
    exit 1
fi

# Check CDO availability
if ! command -v cdo &>/dev/null; then
    echo "ERROR: CDO is not installed or not on PATH."
    exit 1
fi

# ─────────────────────────────────────────────────────────────────────────────
# Counters
# ─────────────────────────────────────────────────────────────────────────────
processed=0
skipped=0
failed=0

# ─────────────────────────────────────────────────────────────────────────────
# Main processing loop
# ─────────────────────────────────────────────────────────────────────────────
for var in "${VARIABLES[@]}"; do
    for scenario in "${SCENARIOS[@]}"; do

        input_dir="${INPUT_ROOT}/${var}/${scenario}"

        # Skip if input directory does not exist
        if [[ ! -d "${input_dir}" ]]; then
            echo "INFO: No input directory for ${var}/${scenario} — skipping."
            continue
        fi

        # Determine date range and filename stamp based on scenario
        if [[ "${scenario}" == "historical" ]]; then
            sel_start="${HIST_START}"
            sel_end="${HIST_END}"
            new_stamp="${HIST_DATE_STAMP}"
        else
            sel_start="${FUTURE_START}"
            sel_end="${FUTURE_END}"
            new_stamp="${FUTURE_DATE_STAMP}"
        fi

        # Create output directory
        output_dir="${OUTPUT_ROOT}/${var}/${scenario}"
        mkdir -p "${output_dir}"

        # Process every .nc file in the scenario directory
        for infile in "${input_dir}"/*.nc; do

            # Guard against empty glob
            [[ -e "${infile}" ]] || continue

            infile_name="$(basename "${infile}")"

            # Build output filename: replace the old date range with the new one.
            # The date range in filenames follows the pattern YYYYMMDD-YYYYMMDD.
            outfile_name="$(echo "${infile_name}" \
                | sed -E 's/[0-9]{8}-[0-9]{8}/'"${new_stamp}"'/')"

            outfile="${output_dir}/${outfile_name}"

            # ── Skip logic ──────────────────────────────────────────────
            if [[ -f "${outfile}" ]]; then
                echo "skipping existing file: ${outfile_name}"
                (( skipped++ ))
                continue
            fi

            # ── CDO seldate ─────────────────────────────────────────────
            echo "Processing: ${var}/${scenario}/${infile_name}"
            echo "  → ${outfile_name}"

            if cdo seldate,"${sel_start}","${sel_end}" "${infile}" "${outfile}"; then
                # ── Safe cleanup ────────────────────────────────────────
                if [[ -f "${outfile}" ]]; then
                    rm -f "${infile}"
                    echo "  Cleaned up input file."
                    (( processed++ ))
                else
                    echo "  WARNING: CDO returned 0 but output missing. Input kept."
                    (( failed++ ))
                fi
            else
                echo "  ERROR: CDO failed for ${infile_name}. Input file preserved."
                # Remove any partial output CDO may have created
                [[ -f "${outfile}" ]] && rm -f "${outfile}"
                (( failed++ ))
            fi

        done
    done
done

# ─────────────────────────────────────────────────────────────────────────────
# Summary
# ─────────────────────────────────────────────────────────────────────────────
echo ""
echo "=============================="
echo " Time-slice processing complete"
echo "=============================="
echo " Processed : ${processed}"
echo " Skipped   : ${skipped}"
echo " Failed    : ${failed}"
echo "=============================="
