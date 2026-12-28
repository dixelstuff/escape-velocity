/** Explicit removals from new selection; definitions, saved play and achievements remain intact. */
export const withdrawnHoleIds=Object.freeze(['daily-2030-12-06','daily-2031-01-15','daily-2032-04-03']);
const withdrawn=new Set(withdrawnHoleIds);
export const excludedFromHoleSelection=hole=>withdrawn.has(hole?.id);
