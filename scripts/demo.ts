import { demoSpend } from "./fixture";
const r = await demoSpend();
console.log(
  "Simulation · no cash value\nIsolated fixture · Dragon (borrowed) + Ice = Ice Dragon",
);
console.table({
  Team: r.team_satang,
  "Input A · Dragon": r.a_satang,
  "Input B · Ice": r.b_satang,
  "Result · Ice Dragon": r.result_satang,
});
console.log(
  "Total",
  r.team_satang + r.a_satang + r.b_satang + r.result_satang,
  "satang",
);
