// Catalogue completeness and accidental untranslated interface text, without extra dependencies.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
const catalog=JSON.parse(fs.readFileSync('src/i18n/catalog.json','utf8'))
const keys=JSON.parse(fs.readFileSync('src/i18n/keys.json','utf8'))
const tokens=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort()
for(const key of keys)for(const locale of ['zh','es','ja']){
 assert(catalog[key]?.[locale]?.trim(),`Missing ${locale}: ${key}`)
 assert.deepEqual(tokens(catalog[key][locale]),tokens(key),`Interpolation mismatch: ${locale} ${key}`)
}
let checked=0
function scan(dir){for(const name of fs.readdirSync(dir)){
 const file=path.join(dir,name)
 if(fs.statSync(file).isDirectory()){scan(file);continue}
 if(!/\.(ts|tsx)$/.test(file))continue
 const source=fs.readFileSync(file,'utf8'),ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,file.endsWith('tsx')?ts.ScriptKind.TSX:ts.ScriptKind.TS)
 function visit(n){
  if(ts.isCallExpression(n)&&n.expression.getText(ast)==='t'&&ts.isStringLiteral(n.arguments[0])){
   assert(catalog[n.arguments[0].text],`Uncatalogued translation ${file}: ${n.arguments[0].text}`);checked++
  }
  if(ts.isJsxExpression(n)&&n.expression&&ts.isPropertyAccessExpression(n.expression)&&['tag','title','body','question','answer','name','label'].includes(n.expression.name.text)&&!ts.isJsxAttribute(n.parent)&&!file.endsWith('LanguageSwitcher.tsx')&&!(file.endsWith('LanguageWelcome.tsx')&&n.expression.getText(ast)==='language.label'))assert.fail(`Untranslated dynamic text ${file}: ${n.expression.getText(ast)}`)
  if(ts.isJsxText(n)&&/[a-zA-Z]/.test(n.text)&&!file.endsWith('Brand.tsx'))assert.fail(`Untranslated JSX ${file}: ${n.text}`)
  if(ts.isJsxAttribute(n)&&['aria-label','placeholder','title'].includes(n.name.getText(ast))&&n.initializer&&ts.isStringLiteral(n.initializer))assert.fail(`Untranslated attribute ${file}`)
  if(ts.isPropertyAssignment(n)&&['title','description','body','question','answer','label'].includes(n.name.getText(ast))&&ts.isStringLiteral(n.initializer)&&!file.includes('i18n'))assert(catalog[n.initializer.text],`Uncatalogued data ${file}: ${n.initializer.text}`)
  ts.forEachChild(n,visit)
 }
 visit(ast)
}}
scan('src')
console.log(JSON.stringify({passed:true,englishKeys:keys.length,translations:keys.length*3,staticTranslationCalls:checked,checks:['complete locales','interpolation tokens','JSX text and accessibility labels','content records']},null,2))
