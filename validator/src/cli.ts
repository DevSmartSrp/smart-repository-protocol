
import { validateRepository } from "./validator";
const [cmd,target]=process.argv.slice(2);
if(!["validate","report"].includes(cmd)||!target){console.error("usage: srp <validate|report> <repo-dir>");process.exit(2);}
const r=validateRepository(target);
if(cmd==="validate"){console.log(JSON.stringify(r,null,2));}
else{
  console.log(`# SRP report — ${target}\n`);
  console.log(`- resultado: ${r.ok?"CONFORME":"NÃO CONFORME"}`);
  console.log(`- arquivos verificados: ${r.checked.length} (${r.checked.join(", ")})`);
  console.log(`- erros: ${r.errors.length}`);
  for(const e of r.errors) console.log(`  - [${e.code}] ${e.path}: ${e.message}`);
  if(r.impact) console.log(`- impacto: ${r.impact.systemChange} afeta ${r.impact.affected.join(", ")}; consumidores ${r.impact.consumers.join(", ")||"nenhum"}; risco ${r.impact.risk}`);
}
process.exit(r.ok?0:1);
