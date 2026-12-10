export interface CommutationRow {
  x: number;
  qx: number;
  px: number;
  lx: number;
  Dx: number;
  Nx: number;
}

/**
 * Builds l_x, D_x and N_x from q_x, as danapensiun's build_commutation_table:
 * l_0 = 100 000, l_x = l_{x-1} p_{x-1}, D_x = v^x l_x, N_x = sum of D_y for y >= x.
 */
export function buildCommutationTable(qx: readonly number[], i: number, l0 = 100_000): CommutationRow[] {
  const v = 1 / (1 + i);
  const rows: CommutationRow[] = [];
  let lx = l0;
  for (let x = 0; x < qx.length; x++) {
    const q = Math.min(qx[x], 1);
    if (x > 0) lx = rows[x - 1].lx * rows[x - 1].px;
    rows.push({ x, qx: q, px: 1 - q, lx, Dx: lx * v ** x, Nx: 0 });
  }
  let n = 0;
  for (let x = rows.length - 1; x >= 0; x--) {
    n += rows[x].Dx;
    rows[x].Nx = n;
  }
  return rows;
}
