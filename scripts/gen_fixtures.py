"""Generate reference fixtures from the original danapensiun engine.

Usage: python -I scripts/gen_fixtures.py <path/to/danapensiun/main.py> <out.json>

Runs only the data and calculation part of main.py (everything before the
Streamlit UI), with a stub in place of streamlit, so the numbers come from the
exact code validated for the thesis.
"""

import json
import sys
import types
from decimal import Decimal

src_path, out_path = sys.argv[1], sys.argv[2]
with open(src_path, encoding="utf-8") as f:
    source = f.read()
engine_src = source.split("# --- 4. UI STREAMLIT ---")[0]

class _SessionState(dict):
    def __contains__(self, _key):  # skip main.py's default-widget block
        return True


class _Streamlit(types.ModuleType):
    session_state = _SessionState()

    @staticmethod
    def cache_data(f):
        return f

    @staticmethod
    def set_page_config(**_):
        return None

    error = staticmethod(print)


sys.modules["streamlit"] = _Streamlit("streamlit")
sys.modules["altair"] = types.ModuleType("altair")

ns: dict = {}
exec(compile(engine_src, src_path, "exec"), ns)

df_male, df_female = ns["load_mortality_data"]()
build = ns["build_commutation_table"]
calc = ns["calculate_actuarial_values_excel_logic"]

CASES = [
    dict(name="default-male", sex="L", e=30, x=40, r=65, salary=36_000_000, i=4.0, s=4.0, k=2.5),
    dict(name="default-female", sex="P", e=30, x=40, r=65, salary=36_000_000, i=4.0, s=4.0, k=2.5),
    dict(name="young-entry-low-rate", sex="L", e=22, x=22, r=56, salary=60_000_000, i=2.5, s=6.0, k=2.0),
    dict(name="late-entry-high-rate", sex="P", e=45, x=59, r=60, salary=120_000_000, i=9.5, s=3.0, k=3.0),
    dict(name="zero-salary-growth", sex="L", e=25, x=50, r=58, salary=48_000_000, i=6.0, s=0.0, k=2.5),
]


def d(v):
    return str(v)


def run(case):
    i = Decimal(str(case["i"])) / Decimal(100)
    s = Decimal(str(case["s"])) / Decimal(100)
    k = Decimal(str(case["k"])) / Decimal(100)
    raw = df_female if case["sex"] == "P" else df_male
    comm = build(raw, i, l0=100000)
    metrics, df = calc(comm, case["e"], case["x"], case["r"], i, k, Decimal(case["salary"]), s)

    na_puc = Decimal(0)
    for _, row in df.iterrows():
        na_puc += row["Iuran Normal (PUC)"] * (Decimal(1) + i) ** (case["r"] - row["Usia"])

    rows = [
        {
            "age": int(row["Usia"]),
            "pvfb": d(row["PVFB"]),
            "ncEan": d(row["Iuran Normal (EAN)"]),
            "ncAan": d(row["Iuran Normal (AAN)"]),
            "ncPuc": d(row["Iuran Normal (PUC)"]),
            "alEan": d(row["Kewajiban Aktuaria (EAN)"]),
            "alAan": d(row["Kewajiban Aktuaria (AAN)"]),
            "alPuc": d(row["Kewajiban Aktuaria (PUC)"]),
        }
        for _, row in df.iterrows()
    ]
    commutation = [
        {"x": int(r["x"]), "lx": d(r["lx"]), "Dx": d(r["Dx"]), "Nx": d(r["Nx"])}
        for _, r in comm.iterrows()
    ]
    return {
        "input": case,
        "metrics": {
            "salaryBeforeRetirement": d(metrics["Sr_minus_1"]),
            "benefit": d(metrics["B_r"]),
            "pvfbEntry": d(metrics["PVFB_entry_AAN"]),
            "pvfbNow": d(metrics["PVFB_x_now"]),
            "naEan": d(metrics["NA_ean_total"]),
            "naAan": d(metrics["NA_aan_total"]),
            "naPuc": d(na_puc),
        },
        "rows": rows,
        "commutation": commutation,
    }


with open(out_path, "w", encoding="utf-8", newline="\n") as f:
    json.dump([run(c) for c in CASES], f, indent=1)
    f.write("\n")
print(f"wrote {len(CASES)} cases to {out_path}")
