// Finds names that the built engine uses but never declares. The bundler lets them through, and the page then stops while it loads.
import ts from 'typescript'

const NAME = 'walkthrough.js'
const MISSING = new Set([2304, 2552, 18004]) // Cannot find name; the same with a suggestion; shorthand property without a value.

export function undeclared(code) {
  const options = {allowJs: true, checkJs: true, noEmit: true, noResolve: true, types: [], target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts']}
  const host = ts.createCompilerHost(options), read = host.getSourceFile
  const source = ts.createSourceFile(NAME, code, ts.ScriptTarget.ESNext, true, ts.ScriptKind.JS)
  host.getSourceFile = (name, ...rest) => name === NAME ? source : read(name, ...rest)
  const lines = code.split('\n')
  return ts.createProgram([NAME], options, host).getSemanticDiagnostics(source).filter((d) => MISSING.has(d.code))
    .map((d) => `${ts.flattenDiagnosticMessageText(d.messageText, ' ')}  ${lines[source.getLineAndCharacterOfPosition(d.start).line].trim().slice(0, 140)}`)
}
