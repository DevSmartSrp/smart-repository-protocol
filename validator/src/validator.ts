
import * as fs from "fs";
import * as path from "path";
import { parse as parseYaml } from "yaml";

export interface SrpError { code: string; path: string; message: string; severity: "error"|"warning"; }
export interface ValidationResult { ok: boolean; target: string; errors: SrpError[]; checked: string[]; impact?: Impact; impacts?: Impact[]; }
export interface Impact { systemChange: string; affected: string[]; consumers: string[]; risk: string; }

// Registro de erros: subconjunto Core alinhado às categorias do SRP (21 códigos no documento;
// aqui os códigos exercitados pelo validador de referência, prefixo SRP-.
export const ERROR_CODES = {
  IDENTITY_FORMAT:"SRP-ID-001", IDENTITY_TYPE:"SRP-ID-002", IDENTITY_VERSION_IN_ID:"SRP-ID-003",
  MANIFEST_MISSING:"SRP-MANIFEST-001", MANIFEST_PARSE:"SRP-MANIFEST-002", REQUIRED_FIELD:"SRP-SCHEMA-001",
  TYPE_MISMATCH:"SRP-SCHEMA-002", ADDITIONAL_PROPERTY:"SRP-SCHEMA-003", ENUM_VALUE:"SRP-SCHEMA-004",
  SPEC_VERSION:"SRP-VERSION-001", REFERENCE_UNRESOLVED:"SRP-REF-001", DUPLICATE_ID:"SRP-REF-002",
  CONTRACT_BROKEN:"SRP-CONTRACT-001", SECRET_PRESENT:"SRP-SEC-001", PROVENANCE_MISSING:"SRP-KNOW-001",
  CONFIDENCE_INVALID:"SRP-KNOW-002", UNKNOWN_FIELD_X:"SRP-EXT-001"
} as const;

export const KNOWN_TYPES = new Set(["repository","component","agent","knowledge","assertion","relationship","resource","capability","policy","event","workflow","federation","specification","profile","schema","event-type","transport","predicate","test-suite","contract","decision","system-change","error","discovery"]);

const ID_RE = /^urn:srp:([a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+):([a-z][a-z0-9-]*):([a-z0-9][a-z0-9._/-]*[a-z0-9]|[a-z0-9])(?:@([0-9]+\.[0-9]+\.[0-9]+))?$/;

export function validateIdentity(value: unknown, p="$"): SrpError[] {
  const errs:SrpError[]=[]; const e=(code:string,message:string)=>errs.push({code,path:p,message,severity:"error"});
  if(typeof value!=="string"){e(ERROR_CODES.TYPE_MISMATCH,"identity must be string");return errs;}
  if(/^urn:srp:(spec|schema|event|capability|specification):/.test(value) && !value.includes("."))
    {e(ERROR_CODES.IDENTITY_FORMAT,"type-first reserved namespace is not a current identity; use urn:srp:{authority}:{type}:{local-id}");return errs;}
  const m=ID_RE.exec(value);
  if(!m){ 
    if(/urn:srp:[^:]*:[^:]*:[^:]*:[0-9]+\.[0-9]+\.[0-9]+$/.test(value)) e(ERROR_CODES.IDENTITY_VERSION_IN_ID,"version must be outside identity, use @version");
    else e(ERROR_CODES.IDENTITY_FORMAT,"identity must match urn:srp:{authority}:{type}:{local-id}[@version], lowercase authority/type, local-id [a-z0-9._/-] without // or leading/trailing slash");
    return errs;
  }
  if(m[3].includes("//")||m[3].startsWith("/")||m[3].endsWith("/")) e(ERROR_CODES.IDENTITY_FORMAT,"local-id must not contain // or leading/trailing slash");
  if(!KNOWN_TYPES.has(m[2])) e(ERROR_CODES.IDENTITY_TYPE,`unknown closed-registry type '${m[2]}'`);
  return errs;
}
function isObj(v:any){return v!==null&&typeof v==="object"&&!Array.isArray(v);}
function req(obj:any,fields:string[],p:string,errs:SrpError[]){for(const f of fields) if(!(f in obj)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.${f}`,message:`missing required field '${f}'`,severity:"error"});}
function closed(obj:any,allowed:string[],p:string,errs:SrpError[]){for(const k of Object.keys(obj)){ if(k.startsWith("x-")) continue; if(!allowed.includes(k)) errs.push({code:ERROR_CODES.ADDITIONAL_PROPERTY,path:`${p}.${k}`,message:`additional property '${k}' not allowed (closed schema; extensions use x- prefix)`,severity:"error"});}}
function secretScan(v:any,p:string,errs:SrpError[]){ if(typeof v==="string"&&/(sk-[A-Za-z0-9]{16,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/.test(v)) errs.push({code:ERROR_CODES.SECRET_PRESENT,path:p,message:"secret-like value present; secrets only by reference",severity:"error"}); else if(Array.isArray(v))v.forEach((x,i)=>secretScan(x,`${p}[${i}]`,errs)); else if(isObj(v))Object.entries(v).forEach(([k,x])=>secretScan(x,`${p}.${k}`,errs)); }

export function validateManifest(m:any):SrpError[]{const errs:SrpError[]=[];
 if(!isObj(m)) return [{code:ERROR_CODES.TYPE_MISMATCH,path:"$",message:"manifest must be object",severity:"error"}];
 if("srp" in m||"repository" in m) return validateNormativeManifest(m);
 req(m,["specification_version","identity","name","commands","components","contracts","policies"],"$",errs);
 closed(m,["specification_version","identity","name","description","commands","components","contracts","dependencies","policies","knowledge","agents","x-"],"$",errs);
 if(m.specification_version!=="0.1.0") errs.push({code:ERROR_CODES.SPEC_VERSION,path:"$.specification_version",message:'specification_version must be "0.1.0" for current material',severity:"error"});
 if("identity" in m) errs.push(...validateIdentity(m.identity,"$.identity"));
 if(isObj(m.commands)){req(m.commands,["build","run","test","lint"],"$.commands",errs);closed(m.commands,["build","run","test","lint"],"$.commands",errs);
   for(const [k,v] of Object.entries(m.commands)){ if(typeof v!=="string"||!v) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.commands.${k}`,message:"command must be non-empty string",severity:"error"});
     else if(/^(unknown|não executado)/i.test(v)) errs.push({code:ERROR_CODES.UNKNOWN_FIELD_X,path:`$.commands.${k}`,message:"command declared unknown/not executed: explicit unknown, not a runnable command",severity:"warning"});}}
 else if("commands" in m) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.commands",message:"commands must be object",severity:"error"});
 for(const arr of ["components","contracts","dependencies","knowledge","agents"]) if(arr in m && !Array.isArray(m[arr])) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.${arr}`,message:`${arr} must be array`,severity:"error"});
 secretScan(m,"$",errs); return errs;}

function validateCommands(commands:any,errs:SrpError[],allowNull:boolean){
 if(!isObj(commands)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.commands",message:"commands must be object",severity:"error"});return;}
 req(commands,["build","run","test","lint"],"$.commands",errs); closed(commands,["build","run","test","lint"],"$.commands",errs);
 for(const [k,v] of Object.entries(commands)){
  if(allowNull&&(k==="run"||k==="lint")&&v===null) continue;
  if(typeof v!=="string"||!v) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.commands.${k}`,message:"command must be non-empty string"+(allowNull&&(k==="run"||k==="lint")?" or explicit null":""),severity:"error"});
  else if(/^(unknown|não executado)/i.test(v)) errs.push({code:ERROR_CODES.UNKNOWN_FIELD_X,path:`$.commands.${k}`,message:"command declared unknown/not executed: explicit unknown, not a runnable command",severity:"warning"});
 }
}

// Manifesto normativo da Parte 0.7 / schemas/manifest.schema.json:
// exatamente um de .srp/manifest.yaml ou .srp/manifest.json, mesmo conteúdo.
export function validateNormativeManifest(m:any):SrpError[]{const errs:SrpError[]=[];
 if(!isObj(m)) return [{code:ERROR_CODES.TYPE_MISMATCH,path:"$",message:"manifest must be object",severity:"error"}];
 req(m,["srp","repository","capabilities","commands"],"$",errs);
 closed(m,["srp","repository","capabilities","commands","paths","dependencies","policies","agent","extensions"],"$",errs);
 if(isObj(m.srp)){req(m.srp,["specification_version"],"$.srp",errs);closed(m.srp,["specification_version"],"$.srp",errs);
  if(m.srp.specification_version!=="0.1.0") errs.push({code:ERROR_CODES.SPEC_VERSION,path:"$.srp.specification_version",message:'specification_version must be "0.1.0" for current material',severity:"error"});}
 else if("srp" in m) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.srp",message:"srp must be object",severity:"error"});
 if(isObj(m.repository)){req(m.repository,["id","name"],"$.repository",errs);closed(m.repository,["id","name","description","source"],"$.repository",errs);
  if("id" in m.repository){errs.push(...validateIdentity(m.repository.id,"$.repository.id"));
   if(typeof m.repository.id==="string"&&!/:repository:/.test(m.repository.id)) errs.push({code:ERROR_CODES.IDENTITY_TYPE,path:"$.repository.id",message:"repository.id must use type 'repository'",severity:"error"});}
  if("name" in m.repository&&(typeof m.repository.name!=="string"||!m.repository.name)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.repository.name",message:"repository.name must be non-empty string",severity:"error"});
  if(isObj(m.repository.source)){req(m.repository.source,["type"],"$.repository.source",errs);closed(m.repository.source,["type","default_branch","url"],"$.repository.source",errs);
   if(!["git","mercurial","subversion","none"].includes(m.repository.source.type)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.repository.source.type",message:"source.type must be git|mercurial|subversion|none",severity:"error"});}
  else if("source" in m.repository) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.repository.source",message:"repository.source must be object",severity:"error"});}
 else if("repository" in m) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.repository",message:"repository must be object",severity:"error"});
 if(isObj(m.capabilities)){const allowed=["knowledge","semantic_graph","semantic_identity","contracts","federation","evidence","governance"];
  if(Object.keys(m.capabilities).length===0) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:"$.capabilities",message:"capabilities must declare at least one capability",severity:"error"});
  for(const [k,v] of Object.entries(m.capabilities)){
   if(!allowed.includes(k)&&!/^x-[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+(-[a-z0-9]+)*$/.test(k)) errs.push({code:ERROR_CODES.ADDITIONAL_PROPERTY,path:`$.capabilities.${k}`,message:`unknown capability '${k}'; extensions use x-{authority}.{name}`,severity:"error"});
   if(typeof v!=="boolean") errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.capabilities.${k}`,message:"capability value must be boolean",severity:"error"});}}
 else if("capabilities" in m) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.capabilities",message:"capabilities must be object",severity:"error"});
 if("commands" in m) validateCommands(m.commands,errs,true);
 if("paths" in m){if(!isObj(m.paths)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.paths",message:"paths must be object",severity:"error"});
  else{closed(m.paths,["identity","knowledge","contracts","decisions","changes","evidence","policies","dependencies"],"$.paths",errs);
   for(const [k,v] of Object.entries(m.paths)) if(typeof v!=="string"||!v||v.startsWith("/")||v.split("/").includes("..")) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.paths.${k}`,message:"path must be non-empty and relative to the repository, without ..",severity:"error"});}}
 if("dependencies" in m){if(!Array.isArray(m.dependencies)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.dependencies",message:"dependencies must be array",severity:"error"});
  else m.dependencies.forEach((d:any,i:number)=>{if(!isObj(d)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.dependencies[${i}]`,message:"dependency must be object with id",severity:"error"});return;}
   req(d,["id"],`$.dependencies[${i}]`,errs);closed(d,["id","contracts"],`$.dependencies[${i}]`,errs);
   if("id" in d) errs.push(...validateIdentity(d.id,`$.dependencies[${i}].id`));
   if("contracts" in d){if(!Array.isArray(d.contracts)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`$.dependencies[${i}].contracts`,message:"contracts must be array",severity:"error"});
    else d.contracts.forEach((c:any,j:number)=>errs.push(...validateIdentity(c,`$.dependencies[${i}].contracts[${j}]`)));}});}
 if("policies" in m){if(!isObj(m.policies)||Object.keys(m.policies).length===0) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.policies",message:"policies must be non-empty object",severity:"error"});
  else{closed(m.policies,["reconciliation","evidence_required"],"$.policies",errs);
   if("reconciliation" in m.policies&&!["manual","hybrid","automatic"].includes(m.policies.reconciliation)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.policies.reconciliation",message:"reconciliation must be manual|hybrid|automatic",severity:"error"});
   if("evidence_required" in m.policies&&typeof m.policies.evidence_required!=="boolean") errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.policies.evidence_required",message:"evidence_required must be boolean",severity:"error"});}}
 if("agent" in m){if(!isObj(m.agent)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.agent",message:"agent must be object",severity:"error"});
  else{req(m.agent,["ownership_mode"],"$.agent",errs);closed(m.agent,["ownership_mode","contract"],"$.agent",errs);
   if("ownership_mode" in m.agent&&m.agent.ownership_mode!=="repository-scoped"&&!/^x-[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+(-[a-z0-9]+)*$/.test(String(m.agent.ownership_mode))) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.agent.ownership_mode",message:"ownership_mode must be repository-scoped or governed x-{authority}.{name} extension",severity:"error"});
   if("contract" in m.agent&&(typeof m.agent.contract!=="string"||m.agent.contract.startsWith("/")||m.agent.contract.split("/").includes("..")||!/\.ya?ml$/.test(m.agent.contract))) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.agent.contract",message:"agent.contract must be a relative .yaml/.yml path",severity:"error"});}}
 if("extensions" in m&&!isObj(m.extensions)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.extensions",message:"extensions must be object",severity:"error"});
 secretScan(m,"$",errs); return errs;}


export function validateKnowledgeObject(o:any):SrpError[]{const errs:SrpError[]=[];
 if(!isObj(o)) return [{code:ERROR_CODES.TYPE_MISMATCH,path:"$",message:"knowledge object must be object",severity:"error"}];
 if("id" in o||"definition" in o||"issuer" in o){
  // Forma do schema normativo schemas/knowledge-object.schema.json (subconjunto conferido aqui).
  req(o,["id","type","schema","created_at","issuer","version","definition"],"$",errs);
  if("id" in o) errs.push(...validateIdentity(o.id,"$.id"));
  if("issuer" in o) errs.push(...validateIdentity(o.issuer,"$.issuer"));
  if("definition" in o){if(!isObj(o.definition)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.definition",message:"definition must be object",severity:"error"});
   else{req(o.definition,["label","description"],"$.definition",errs);
    if("label" in o.definition&&(typeof o.definition.label!=="string"||!o.definition.label)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.definition.label",message:"definition.label must be non-empty string",severity:"error"});}}
  if("version" in o){if(!isObj(o.version)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.version",message:"version must be object (schemas/version.schema.json)",severity:"error"});
   else{req(o.version,["id","number","status"],"$.version",errs);
    if("number" in o.version&&(!Number.isInteger(o.version.number)||o.version.number<1)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.version.number",message:"version.number must be integer >= 1",severity:"error"});
    if("status" in o.version&&!["draft","active","superseded","deprecated","retracted"].includes(o.version.status)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.version.status",message:"version.status must be draft|active|superseded|deprecated|retracted",severity:"error"});}}
  secretScan(o,"$",errs); return errs;
 }
 req(o,["identity","category","title","provenance","confidence"],"$",errs);
 closed(o,["identity","category","title","statement","provenance","confidence","references","freshness"],"$",errs);
 if("identity" in o) errs.push(...validateIdentity(o.identity,"$.identity"));
 const cats=["STRUCTURAL","SEMANTIC","ARCHITECTURAL","BUSINESS","CONTRACT","OPERATIONAL","SECURITY","TESTING"];
 if("category" in o&&!cats.includes(o.category)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.category",message:`category must be one of ${cats.join(", ")}`,severity:"error"});
 if(!isObj(o.provenance)||!o.provenance.source||!o.provenance.author) errs.push({code:ERROR_CODES.PROVENANCE_MISSING,path:"$.provenance",message:"provenance with source and author is required",severity:"error"});
 if(isObj(o.provenance)) closed(o.provenance,["source","author","captured_at","commit"],"$.provenance",errs);
 if(isObj(o.confidence)) closed(o.confidence,["value","basis","assessor","assessed_at"],"$.confidence",errs);
 if(isObj(o.freshness)&&o.freshness.expires_at&&String(o.freshness.expires_at)<new Date().toISOString().slice(0,10))
   errs.push({code:ERROR_CODES.UNKNOWN_FIELD_X,path:"$.freshness.expires_at",message:"knowledge expired: stale must not be presented as current",severity:"warning"});
 const c=o.confidence;
 if(!isObj(c)||typeof c.value!=="number"||c.value<0||c.value>1||!c.basis||!c.assessor||!c.assessed_at)
   errs.push({code:ERROR_CODES.CONFIDENCE_INVALID,path:"$.confidence",message:"confidence must be {value 0..1, basis, assessor, assessed_at}",severity:"error"});
 if(isObj(c)&&c.assessed_at&&!/^\d{4}-\d{2}-\d{2}/.test(String(c.assessed_at))) errs.push({code:ERROR_CODES.CONFIDENCE_INVALID,path:"$.confidence.assessed_at",message:"assessed_at must be ISO date",severity:"error"});
 secretScan(o,"$",errs); return errs;}

export function validateContract(o:any):SrpError[]{const errs:SrpError[]=[];
 if(!isObj(o)) return [{code:ERROR_CODES.TYPE_MISMATCH,path:"$",message:"contract must be object",severity:"error"}];
 req(o,["identity","provider","consumers","version","compatibility"],"$",errs);
 closed(o,["identity","provider","consumers","version","compatibility","operations"],"$",errs);
 if("identity" in o) errs.push(...validateIdentity(o.identity,"$.identity"));
 if("provider" in o) errs.push(...validateIdentity(o.provider,"$.provider"));
 if(Array.isArray(o.consumers)) o.consumers.forEach((x:any,i:number)=>errs.push(...validateIdentity(x,`$.consumers[${i}]`)));
 if(!["compatible","breaking","unknown"].includes(o.compatibility)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.compatibility",message:"compatibility must be compatible|breaking|unknown",severity:"error"});
 if("operations" in o&&(!Array.isArray(o.operations)||o.operations.length===0)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:"$.operations",message:"contract operations must be non-empty when declared",severity:"error"});
 // Perfil de efeitos e impacto (EI-1): x-effects opcional, vocabulário fechado;
 // ausência = não declarado (nunca "nenhum efeito"); [] = pureza afirmada pelo dono.
 if("x-effects" in o){const fx=o["x-effects"];
  if(!Array.isArray(fx)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.x-effects",message:"x-effects must be array of declared capabilities (EI-1.2)",severity:"error"});
  else fx.forEach((x:any,i:number)=>{if(!["filesystem","network","clock","random","environment","process"].includes(x)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`$.x-effects[${i}]`,message:"effect must be filesystem|network|clock|random|environment|process; unclassified capability is a formal unknown (EI-1.1)",severity:"error"});});}
 if(o.compatibility==="unknown") errs.push({code:ERROR_CODES.UNKNOWN_FIELD_X,path:"$.compatibility",message:"compatibility unknown declared: explicit unknown requires resolution before breaking reliance",severity:"warning"});
 secretScan(o,"$",errs);
 if(typeof o.version!=="string"||!/^[0-9]+\.[0-9]+\.[0-9]+$/.test(o.version)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.version",message:"version must be semver x.y.z",severity:"error"});
 return errs;}

// Perfil de processo (docs/perfil-de-processo.md, PP-1 a PP-5): campos opcionais e
// aditivos da System Change. Sem código de erro novo (documento: 21 códigos);
// violações reutilizam os códigos existentes deste subconjunto.
const LIFECYCLE_STAGES=["intent","design","plan","execution","verification"];
function nonEmptyString(v:any){return typeof v==="string"&&v.length>0;}
function validateLifecycle(lc:any,errs:SrpError[]){
 if(!Array.isArray(lc)||lc.length===0){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.lifecycle",message:"lifecycle must be non-empty array of stages (PP-3)",severity:"error"});return;}
 const byStage=new Map<string,any>(); let lastIndex=-1;
 lc.forEach((s:any,i:number)=>{const p=`$.lifecycle[${i}]`;
  if(!isObj(s)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:p,message:"lifecycle stage must be object",severity:"error"});return;}
  req(s,["stage","status"],p,errs);
  closed(s,["stage","status","approved_by","approved_at","evidence_refs","note"],p,errs);
  if("stage" in s&&!LIFECYCLE_STAGES.includes(s.stage)){errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.stage`,message:`stage must be ${LIFECYCLE_STAGES.join("|")}`,severity:"error"});return;}
  if("status" in s&&!["pending","approved","rejected","skipped"].includes(s.status)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.status`,message:"status must be pending|approved|rejected|skipped",severity:"error"});
  if(byStage.has(s.stage)) errs.push({code:ERROR_CODES.DUPLICATE_ID,path:`${p}.stage`,message:`duplicate lifecycle stage '${s.stage}'`,severity:"error"});
  byStage.set(s.stage,s);
  const idx=LIFECYCLE_STAGES.indexOf(s.stage);
  if(idx<lastIndex) errs.push({code:ERROR_CODES.CONTRACT_BROKEN,path:`${p}.stage`,message:"lifecycle stages out of order: intent|design|plan|execution|verification (PP-3.1)",severity:"error"});
  lastIndex=Math.max(lastIndex,idx);
  if(s.status==="approved"){
   if(!nonEmptyString(s.approved_by)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.approved_by`,message:"approved stage requires approved_by: silence never approves (PP-3.3)",severity:"error"});
   if(!nonEmptyString(s.approved_at)||!/^\d{4}-\d{2}-\d{2}/.test(s.approved_at)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.approved_at`,message:"approved stage requires approved_at ISO date (PP-3.1)",severity:"error"});
   for(const earlier of LIFECYCLE_STAGES.slice(0,idx))
    if(byStage.get(earlier)?.status!=="approved") errs.push({code:ERROR_CODES.CONTRACT_BROKEN,path:`${p}.status`,message:`stage '${s.stage}' approved before '${earlier}' approved (PP-3.2)`,severity:"error"});
   if(s.stage==="verification"&&(!Array.isArray(s.evidence_refs)||s.evidence_refs.length===0||!s.evidence_refs.every(nonEmptyString)))
    errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.evidence_refs`,message:"approved verification stage requires evidence references (PP-1, PP-3.2)",severity:"error"});
  }
  if(s.status==="skipped"&&!nonEmptyString(s.note)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.note`,message:"skipped stage requires justification in note (PP-3.1)",severity:"error"});
  if("evidence_refs" in s&&(!Array.isArray(s.evidence_refs)||!s.evidence_refs.every(nonEmptyString)))
   errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.evidence_refs`,message:"evidence_refs must be array of non-empty strings",severity:"error"});
 });
}
function validatePlan(plan:any,errs:SrpError[]){
 if(!isObj(plan)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.plan",message:"plan must be object with steps (PP-3.4)",severity:"error"});return;}
 req(plan,["steps"],"$.plan",errs); closed(plan,["steps"],"$.plan",errs);
 if(!Array.isArray(plan.steps)||plan.steps.length===0){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.plan.steps",message:"plan.steps must be non-empty array",severity:"error"});return;}
 plan.steps.forEach((s:any,i:number)=>{const p=`$.plan.steps[${i}]`;
  if(!isObj(s)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:p,message:"plan step must be object",severity:"error"});return;}
  req(s,["description","paths","affected_contracts","expected_evidence"],p,errs);
  closed(s,["description","paths","affected_contracts","expected_evidence"],p,errs);
  if("description" in s&&!nonEmptyString(s.description)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.description`,message:"description must be non-empty string",severity:"error"});
  if("paths" in s){if(!Array.isArray(s.paths)||s.paths.length===0) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.paths`,message:"plan step requires exact paths (PP-3.4)",severity:"error"});
   else s.paths.forEach((x:any,j:number)=>{if(!nonEmptyString(x)||x.startsWith("/")||x.split("/").includes("..")) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.paths[${j}]`,message:"path must be exact, relative and without ..",severity:"error"});});}
  if("affected_contracts" in s){if(!Array.isArray(s.affected_contracts)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.affected_contracts`,message:"affected_contracts must be array of contract identities",severity:"error"});
   else s.affected_contracts.forEach((x:any,j:number)=>errs.push(...validateIdentity(x,`${p}.affected_contracts[${j}]`)));}
  if("expected_evidence" in s&&!nonEmptyString(s.expected_evidence)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.expected_evidence`,message:"plan step requires expected_evidence (PP-3.4)",severity:"error"});
 });
}
function validateCompletionClaims(claims:any,errs:SrpError[]){
 if(!Array.isArray(claims)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.completion_claims",message:"completion_claims must be array (PP-1)",severity:"error"});return;}
 claims.forEach((c:any,i:number)=>{const p=`$.completion_claims[${i}]`;
  if(!isObj(c)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:p,message:"completion claim must be object",severity:"error"});return;}
  req(c,["claim_id","subject_ref","statement","evidence","coverage","claimed_by","claimed_at"],p,errs);
  closed(c,["claim_id","subject_ref","statement","evidence","coverage","claimed_by","claimed_at","status"],p,errs);
  if("statement" in c&&!nonEmptyString(c.statement)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.statement`,message:"statement must be non-empty string",severity:"error"});
  if("evidence" in c){if(!Array.isArray(c.evidence)||c.evidence.length===0) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.evidence`,message:"completion claim requires executed verification evidence: agent report is not evidence (PP-1.1, PP-1.3)",severity:"error"});
   else c.evidence.forEach((ev:any,j:number)=>{const q=`${p}.evidence[${j}]`;
    if(!isObj(ev)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:q,message:"evidence entry must be object",severity:"error"});return;}
    req(ev,["ref","kind","executed_at","result"],q,errs);
    closed(ev,["ref","kind","command","exit_code","executed_at","result"],q,errs);
    if("ref" in ev&&!nonEmptyString(ev.ref)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${q}.ref`,message:"evidence ref must be non-empty string",severity:"error"});
    if("kind" in ev&&!["command-output","diff","test-run","validator-report","artifact"].includes(ev.kind)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${q}.kind`,message:"kind must be command-output|diff|test-run|validator-report|artifact",severity:"error"});
    if("executed_at" in ev&&!/^\d{4}-\d{2}-\d{2}/.test(String(ev.executed_at))) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${q}.executed_at`,message:"executed_at must be ISO date: fresh evidence (PP-1.4)",severity:"error"});
    if("result" in ev&&!nonEmptyString(ev.result)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${q}.result`,message:"result must be non-empty string",severity:"error"});});}
  if("coverage" in c){if(!isObj(c.coverage)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.coverage`,message:"coverage must be object {covers, does_not_cover} (PP-1.5)",severity:"error"});
   else{req(c.coverage,["covers","does_not_cover"],`${p}.coverage`,errs);closed(c.coverage,["covers","does_not_cover"],`${p}.coverage`,errs);
    for(const k of ["covers","does_not_cover"]) if(k in c.coverage&&(!Array.isArray(c.coverage[k])||c.coverage[k].length===0||!c.coverage[k].every(nonEmptyString)))
     errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.coverage.${k}`,message:`coverage.${k} must be non-empty array: state coverage and non-coverage (PP-1.1)`,severity:"error"});}}
  if("status" in c&&!["claimed","verified","retracted"].includes(c.status)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.status`,message:"status must be claimed|verified|retracted",severity:"error"});
 });
}
function validateReviews(reviews:any,errs:SrpError[]){
 if(!Array.isArray(reviews)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.reviews",message:"reviews must be array (PP-4)",severity:"error"});return;}
 reviews.forEach((r:any,i:number)=>{const p=`$.reviews[${i}]`;
  if(!isObj(r)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:p,message:"review record must be object",severity:"error"});return;}
  req(r,["review_id","subject_ref","pass","reviewer","reviewed_at","findings","verdict"],p,errs);
  closed(r,["review_id","subject_ref","pass","reviewer","reviewed_at","findings","verdict"],p,errs);
  if("pass" in r&&!["spec","quality"].includes(r.pass)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.pass`,message:"pass must be spec|quality (PP-4.1, PP-4.2)",severity:"error"});
  if("verdict" in r&&!["approved","changes-requested","blocked"].includes(r.verdict)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.verdict`,message:"verdict must be approved|changes-requested|blocked",severity:"error"});
  if("findings" in r){if(!Array.isArray(r.findings)) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.findings`,message:"findings must be array",severity:"error"});
   else r.findings.forEach((f:any,j:number)=>{const q=`${p}.findings[${j}]`;
    if(!isObj(f)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:q,message:"finding must be object",severity:"error"});return;}
    req(f,["finding_id","severity","summary","state"],q,errs);
    closed(f,["finding_id","severity","summary","evidence_refs","state","resolution"],q,errs);
    if("severity" in f&&!["critical","major","minor"].includes(f.severity)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${q}.severity`,message:"severity must be critical|major|minor (PP-4.3)",severity:"error"});
    if("state" in f&&!["open","resolved"].includes(f.state)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${q}.state`,message:"state must be open|resolved",severity:"error"});
    if(f.severity==="critical"&&f.state==="open") errs.push({code:ERROR_CODES.CONTRACT_BROKEN,path:q,message:"critical finding open blocks conformance and completion claim (PP-4.4)",severity:"error"});});}
 });
}

// Perfil de efeitos e impacto (docs/perfil-de-efeitos-e-impacto.md, EI-2/EI-3):
// relatório de impacto opcional na System Change; sem código de erro novo.
function validateImpactReports(reports:any,errs:SrpError[]){
 if(!Array.isArray(reports)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:"$.impact_reports",message:"impact_reports must be array (EI-2)",severity:"error"});return;}
 reports.forEach((r:any,i:number)=>{const p=`$.impact_reports[${i}]`;
  if(!isObj(r)){errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:p,message:"impact report must be object",severity:"error"});return;}
  req(r,["report_id","changed_paths","reached_contracts","untouched_contracts","uncovered_paths","selection_criterion","replay_command","verdict"],p,errs);
  closed(r,["report_id","changed_paths","reached_contracts","untouched_contracts","uncovered_paths","selection_criterion","replay_command","verdict"],p,errs);
  for(const k of ["changed_paths","uncovered_paths"]) if(k in r&&(!Array.isArray(r[k])||!r[k].every(nonEmptyString)))
   errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.${k}`,message:`${k} must be array of non-empty strings (EI-2.1)`,severity:"error"});
  for(const k of ["reached_contracts","untouched_contracts"]) if(k in r){
   if(!Array.isArray(r[k])) errs.push({code:ERROR_CODES.TYPE_MISMATCH,path:`${p}.${k}`,message:`${k} must be array of {contract, reason} (EI-2.1)`,severity:"error"});
   else r[k].forEach((e:any,j:number)=>{const q=`${p}.${k}[${j}]`;
    if(!isObj(e)||!nonEmptyString(e.contract)||!nonEmptyString(e.reason)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:q,message:"impact entry requires contract and reason: skipping declared with reason (EI-2.1)",severity:"error"});});}
  if("selection_criterion" in r&&!nonEmptyString(r.selection_criterion)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.selection_criterion`,message:"selective verification must declare its criterion (EI-2.2)",severity:"error"});
  if("replay_command" in r&&!nonEmptyString(r.replay_command)) errs.push({code:ERROR_CODES.REQUIRED_FIELD,path:`${p}.replay_command`,message:"evidence must carry the exact command to replay it (EI-3.1)",severity:"error"});
  if("verdict" in r&&!["proved","bounded","sampled","unknown"].includes(r.verdict)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:`${p}.verdict`,message:"verdict must be proved|bounded|sampled|unknown: inconclusive never reads as approved (EI-3.3)",severity:"error"});
 });
}

export function validateSystemChange(o:any, knownIds:Set<string>):{errors:SrpError[];impact?:Impact}{const errs:SrpError[]=[];
 if(!isObj(o)) return {errors:[{code:ERROR_CODES.TYPE_MISMATCH,path:"$",message:"system change must be object",severity:"error"}]};
 req(o,["identity","title","affects","compatibility","approval"],"$",errs);
 closed(o,["identity","title","description","affects","consumers","compatibility","approval","rollback","lifecycle","plan","completion_claims","reviews","impact_reports"],"$",errs);
 if("lifecycle" in o) validateLifecycle(o.lifecycle,errs);
 if("plan" in o) validatePlan(o.plan,errs);
 if("completion_claims" in o) validateCompletionClaims(o.completion_claims,errs);
 if("reviews" in o) validateReviews(o.reviews,errs);
 if("impact_reports" in o) validateImpactReports(o.impact_reports,errs);
 if("identity" in o) errs.push(...validateIdentity(o.identity,"$.identity"));
 const affected:string[]=[];
 if(Array.isArray(o.affects)) for(const [i,x] of o.affects.entries()){errs.push(...validateIdentity(x,`$.affects[${i}]`)); if(typeof x==="string"){affected.push(x); if(knownIds.size&&!knownIds.has(x.split("@")[0])) errs.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`$.affects[${i}]`,message:`unresolved reference ${x}`,severity:"error"});}}
 if(o.compatibility==="breaking"&&o.approval!=="human-approved") errs.push({code:ERROR_CODES.CONTRACT_BROKEN,path:"$.approval",message:"breaking change requires human-approved approval",severity:"error"});
 if(!["compatible","breaking"].includes(o.compatibility)) errs.push({code:ERROR_CODES.ENUM_VALUE,path:"$.compatibility",message:"compatibility must be compatible|breaking",severity:"error"});
 const consumers=Array.isArray(o.consumers)?o.consumers:[];
 consumers.forEach((x:any,i:number)=>{errs.push(...validateIdentity(x,`$.consumers[${i}]`)); if(typeof x==="string"&&knownIds.size&&!knownIds.has(x.split("@")[0])) errs.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`$.consumers[${i}]`,message:`unresolved consumer ${x}: citing is not declaring`,severity:"error"});});
 secretScan(o,"$",errs);
 return {errors:errs,impact:{systemChange:String(o.identity??""),affected,consumers,risk:o.compatibility==="breaking"?"high":"low"}};}

function readJson(file:string,errs:SrpError[]):any{try{return JSON.parse(fs.readFileSync(file,"utf8"));}catch(e:any){errs.push({code:ERROR_CODES.MANIFEST_PARSE,path:file,message:`invalid JSON: ${e.message}`,severity:"error"});return null;}}
function readYaml(file:string,errs:SrpError[]):any{try{return parseYaml(fs.readFileSync(file,"utf8"));}catch(e:any){errs.push({code:ERROR_CODES.MANIFEST_PARSE,path:file,message:`invalid YAML: ${e.message}`,severity:"error"});return null;}}
function jsonFiles(dir:string):string[]{return fs.existsSync(dir)?fs.readdirSync(dir).filter(x=>x.endsWith(".json")).sort():[];}
function identityOf(o:any):string|undefined{const v=isObj(o)?(o.identity??o.id):undefined;return typeof v==="string"?v.split("@")[0]:undefined;}

export function validateRepository(dir:string):ValidationResult{
 const errors:SrpError[]=[]; const checked:string[]=[]; let impact:Impact|undefined; const impacts:Impact[]=[];
 const srp=path.join(dir,".srp");
 const yamlPath=path.join(srp,"manifest.yaml"); const jsonPath=path.join(srp,"manifest.json");
 const hasYaml=fs.existsSync(yamlPath); const hasJson=fs.existsSync(jsonPath);
 // Parte 0.7 / D-09: exatamente um manifesto, YAML ou JSON, mesma validação.
 if(hasYaml&&hasJson){errors.push({code:ERROR_CODES.MANIFEST_PARSE,path:srp,message:"both .srp/manifest.yaml and .srp/manifest.json present; exactly one manifest is allowed, with no silent precedence",severity:"error"});return{ok:false,target:dir,errors,checked};}
 if(!hasYaml&&!hasJson){errors.push({code:ERROR_CODES.MANIFEST_MISSING,path:srp,message:".srp/manifest.yaml or .srp/manifest.json not found (exactly one is required)",severity:"error"});return{ok:false,target:dir,errors,checked};}
 const manifestRel=hasYaml?".srp/manifest.yaml":".srp/manifest.json";
 checked.push(manifestRel);
 const manifest=hasYaml?readYaml(yamlPath,errors):readJson(jsonPath,errors);
 const known=new Set<string>(); const declared=new Map<string,string>();
 const declare=(id:string|undefined,where:string)=>{if(!id)return;
  if(declared.has(id)) errors.push({code:ERROR_CODES.DUPLICATE_ID,path:where,message:`duplicate identity ${id} also declared in ${declared.get(id)}`,severity:"error"});
  else declared.set(id,where);
  known.add(id);};
 let repositoryId:string|undefined; const depIds=new Set<string>();
 if(manifest){errors.push(...validateManifest(manifest));
  const normative=isObj(manifest)&&("srp" in manifest||"repository" in manifest);
  repositoryId=normative?manifest.repository?.id:manifest.identity;
  if(typeof repositoryId==="string") declare(repositoryId.split("@")[0],manifestRel);
  for(const d of manifest.dependencies??[]){const id=typeof d==="string"?d:(d?.id??d?.identity); if(typeof id==="string") depIds.add(id.split("@")[0]);}
  if(normative){
   for(const [k,v] of Object.entries(manifest.paths??{})) if(typeof v==="string"&&!fs.existsSync(path.join(dir,v))) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`$.paths.${k}`,message:`declared path '${v}' does not exist in the repository`,severity:"error"});
   const contractPath=manifest.agent?.contract;
   if(typeof contractPath==="string"){checked.push(contractPath);
    if(!fs.existsSync(path.join(dir,contractPath))) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:"$.agent.contract",message:`agent contract '${contractPath}' declared in the manifest does not exist`,severity:"error"});
    else {const before=errors.length; readYaml(path.join(dir,contractPath),errors); if(errors.length>before) errors[errors.length-1].path=contractPath;}}
  } else {
   // Forma plana antiga do exemplo: aceita por compatibilidade; a forma normativa é a aninhada.
   for(const c of manifest.contracts??[]) if(isObj(c)&&c.identity) declare(String(c.identity).split("@")[0],manifestRel);
   for(const [i,c] of (manifest.components??[]).entries()) if(isObj(c)){errors.push(...validateIdentity(c.identity,`$.components[${i}].identity`)); declare(identityOf(c),manifestRel);}
   for(const [i,c] of (manifest.contracts??[]).entries()){errors.push(...validateContract(c).map(e=>({...e,path:e.path.replace("$",`$.contracts[${i}]`)})));
    if(c.provider&&!known.has(String(c.provider).split("@")[0])&&!depIds.has(String(c.provider).split("@")[0])) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`$.contracts[${i}].provider`,message:`provider ${c.provider} not declared in components/dependencies`,severity:"error"});
    for(const cons of c.consumers??[]) if(!known.has(String(cons).split("@")[0])&&!depIds.has(String(cons).split("@")[0])) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`$.contracts[${i}].consumers`,message:`consumer ${cons} not declared in components/dependencies`,severity:"error"});}
  }
 }
 // Identidades e contratos declarados em arquivos próprios resolvem referências.
 for(const sub of ["identity","contracts"]){
  const d=path.join(srp,sub);
  for(const f of jsonFiles(d)){const rel=`.srp/${sub}/${f}`;checked.push(rel);const o=readJson(path.join(d,f),errors);if(!o)continue;
   const id=identityOf(o);
   if(sub==="contracts"){errors.push(...validateContract(o).map(e=>({...e,path:`${rel}${e.path.slice(1)}`})));
    if(o.provider&&!known.has(String(o.provider).split("@")[0])&&!depIds.has(String(o.provider).split("@")[0])) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`${rel}.provider`,message:`provider ${o.provider} not declared in identity/manifest/dependencies`,severity:"error"});
    for(const cons of o.consumers??[]) if(!known.has(String(cons).split("@")[0])&&!depIds.has(String(cons).split("@")[0])) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`${rel}.consumers`,message:`consumer ${cons} not declared in identity/manifest/dependencies: citing is not declaring`,severity:"error"});}
   else if(id) errors.push(...validateIdentity(id,`${rel}.identity`));
   else errors.push({code:ERROR_CODES.REQUIRED_FIELD,path:rel,message:"identity record must declare identity (or id)",severity:"error"});
   declare(id,rel);}
 }
 const discoveryPath=path.join(srp,"discovery.json");
 if(fs.existsSync(discoveryPath)){checked.push(".srp/discovery.json");const o=readJson(discoveryPath,errors);
  if(o){req(o,["record_id","repository_id","type","record_version","publisher","published_at","status","protocol_version","capabilities"],".srp/discovery.json",errors);
   closed(o,["record_id","repository_id","type","record_version","publisher","published_at","status","protocol_version","capabilities","query","endpoints","public_keys","expires_at","updated_at"],".srp/discovery.json",errors);
   if("repository_id" in o){errors.push(...validateIdentity(o.repository_id,".srp/discovery.json.repository_id"));
    if(repositoryId&&o.repository_id!==repositoryId) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:".srp/discovery.json.repository_id",message:`discovery repository_id ${o.repository_id} differs from manifest repository identity ${repositoryId}`,severity:"error"});}
   if("publisher" in o) errors.push(...validateIdentity(o.publisher,".srp/discovery.json.publisher"));
   if("type" in o&&o.type!=="discovery-descriptor") errors.push({code:ERROR_CODES.ENUM_VALUE,path:".srp/discovery.json.type",message:'type must be "discovery-descriptor"',severity:"error"});
   if("status" in o&&!["ACTIVE","DEGRADED","SUSPENDED","EXPIRED","WITHDRAWN"].includes(o.status)) errors.push({code:ERROR_CODES.ENUM_VALUE,path:".srp/discovery.json.status",message:"status must be ACTIVE|DEGRADED|SUSPENDED|EXPIRED|WITHDRAWN",severity:"error"});
   if("protocol_version" in o&&o.protocol_version!=="0.1.0") errors.push({code:ERROR_CODES.SPEC_VERSION,path:".srp/discovery.json.protocol_version",message:'protocol_version must be "0.1.0" for current material',severity:"error"});
   if("capabilities" in o&&!Array.isArray(o.capabilities)) errors.push({code:ERROR_CODES.TYPE_MISMATCH,path:".srp/discovery.json.capabilities",message:"capabilities must be array",severity:"error"});
   secretScan(o,".srp/discovery.json",errors);}}
 const kdir=path.join(srp,"knowledge");
 for(const f of jsonFiles(kdir)){const rel=`.srp/knowledge/${f}`;checked.push(rel);const o=readJson(path.join(kdir,f),errors);if(!o)continue;
  errors.push(...validateKnowledgeObject(o).map(e=>({...e,path:e.path.startsWith("$")?`${rel}${e.path.slice(1)}`:e.path})));
  for(const [i,ref] of (o.references??[]).entries()){errors.push(...validateIdentity(ref,`${rel}.references[${i}]`));
   if(typeof ref==="string"&&!known.has(ref.split("@")[0])&&!depIds.has(ref.split("@")[0])) errors.push({code:ERROR_CODES.REFERENCE_UNRESOLVED,path:`${rel}.references[${i}]`,message:`unresolved knowledge reference ${ref}: citing is not declaring`,severity:"error"});}
  declare(identityOf(o),rel);}
 const cdir=path.join(srp,"changes");
 for(const f of jsonFiles(cdir)){const rel=`.srp/changes/${f}`;checked.push(rel);const o=readJson(path.join(cdir,f),errors);if(!o)continue;
  const knownAll=new Set([...known,...depIds]);const r=validateSystemChange(o,knownAll);
  errors.push(...r.errors.map(e=>({...e,path:e.path.startsWith("$")?`${rel}${e.path.slice(1)}`:e.path})));
  if(r.impact){impacts.push(r.impact);impact=impact??r.impact;}}
 return {ok:errors.filter(e=>e.severity==="error").length===0,target:dir,errors,checked,impact,impacts};
}
