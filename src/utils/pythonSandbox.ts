/**
 * Safe, deterministic pure-TypeScript Python subset interpreter for classroom sandbox.
 * Strictly avoids eval(), new Function(), or dynamic JS execution.
 */

export type PyValue = string | number | boolean | null | PyValue[];

export interface PythonRunResult {
  success: boolean;
  output: string;
  variables: Record<string, string>;
  stepsExecuted: number;
  error?: string;
  errorLine?: number;
}

const MAX_STEPS = 2000;
const MAX_OUTPUT_CHARS = 12000;

interface ParsedLine {
  lineNumber: number;
  indent: number;
  raw: string;
}

function formatPyValue(val: PyValue): string {
  if (val === null) return 'None';
  if (typeof val === 'boolean') return val ? 'True' : 'False';
  if (Array.isArray(val)) {
    return (
      '[' +
      val
        .map((item) => (typeof item === 'string' ? `'${item}'` : formatPyValue(item)))
        .join(', ') +
      ']'
    );
  }
  return String(val);
}

function isTruthy(val: PyValue): boolean {
  if (val === null || val === false || val === 0 || val === '') return false;
  if (Array.isArray(val) && val.length === 0) return false;
  return true;
}

function stripInlineComment(line: string): string {
  let inQuote: '"' | "'" | null = null;
  let escaped = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inQuote) {
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && !inQuote) {
      inQuote = ch;
    } else if (ch === inQuote) {
      inQuote = null;
    } else if (ch === '#' && !inQuote) {
      return line.slice(0, i);
    }
  }
  return line;
}

function splitTopLevel(expr: string, delimiter: string): string[] {
  const parts: string[] = [];
  let depthParen = 0;
  let depthBracket = 0;
  let inQuote: '"' | "'" | null = null;
  let escaped = false;
  let start = 0;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\' && inQuote) {
      escaped = true;
      continue;
    }
    if ((ch === '"' || ch === "'") && !inQuote) {
      inQuote = ch;
      continue;
    }
    if (ch === inQuote) {
      inQuote = null;
      continue;
    }
    if (inQuote) continue;

    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket--;
    else if (
      depthParen === 0 &&
      depthBracket === 0 &&
      expr.slice(i, i + delimiter.length) === delimiter
    ) {
      // For word operators like 'and', 'or', ensure word boundary
      if (/^[a-z]+$/i.test(delimiter)) {
        const prev = i > 0 ? expr[i - 1] : ' ';
        const next = i + delimiter.length < expr.length ? expr[i + delimiter.length] : ' ';
        if (!/\s|\)/.test(prev) || !/\s|\(/.test(next)) {
          continue;
        }
      }
      parts.push(expr.slice(start, i).trim());
      start = i + delimiter.length;
      i += delimiter.length - 1;
    }
  }
  parts.push(expr.slice(start).trim());
  return parts;
}

class SandboxRuntimeError extends Error {
  lineNumber: number;
  constructor(message: string, lineNumber: number) {
    super(message);
    this.lineNumber = lineNumber;
  }
}

interface ExecContext {
  env: Record<string, PyValue>;
  inputs: string[];
  inputIndex: number;
  outputChunks: string[];
  outputLength: number;
  steps: number;
}

function appendOutput(ctx: ExecContext, text: string, lineNumber: number) {
  if (ctx.outputLength + text.length > MAX_OUTPUT_CHARS) {
    throw new SandboxRuntimeError(
      'Kết quả in ra vượt quá giới hạn an toàn (12.000 ký tự).',
      lineNumber
    );
  }
  ctx.outputChunks.push(text);
  ctx.outputLength += text.length;
}

function evalExpression(rawExpr: string, ctx: ExecContext, lineNumber: number): PyValue {
  const expr = rawExpr.trim();
  if (!expr) {
    throw new SandboxRuntimeError('Biểu thức bị trống hoặc thiếu toán hạng.', lineNumber);
  }

  // Strip matching outer parentheses
  if (expr.startsWith('(') && expr.endsWith(')')) {
    let depth = 0;
    let inQ: '"' | "'" | null = null;
    let esc = false;
    let wrapsAll = true;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === '\\' && inQ) {
        esc = true;
        continue;
      }
      if ((ch === '"' || ch === "'") && !inQ) inQ = ch;
      else if (ch === inQ) inQ = null;
      else if (!inQ) {
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0 && i < expr.length - 1) {
            wrapsAll = false;
            break;
          }
        }
      }
    }
    if (wrapsAll) {
      return evalExpression(expr.slice(1, -1), ctx, lineNumber);
    }
  }

  // String literal
  if (
    (expr.startsWith('"') && expr.endsWith('"')) ||
    (expr.startsWith("'") && expr.endsWith("'"))
  ) {
    // Check that it's a single literal, not `"a" + "b"`
    const q = expr[0];
    let esc = false;
    let closedEarly = false;
    for (let i = 1; i < expr.length - 1; i++) {
      const ch = expr[i];
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === '\\') {
        esc = true;
        continue;
      }
      if (ch === q) {
        closedEarly = true;
        break;
      }
    }
    if (!closedEarly) {
      return expr
        .slice(1, -1)
        .replace(/\\n/g, '\n')
        .replace(/\\t/g, '\t')
        .replace(/\\'/g, "'")
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\');
    }
  }

  // f-string literal f"..." or f'...'
  if (
    (expr.startsWith('f"') && expr.endsWith('"')) ||
    (expr.startsWith("f'") && expr.endsWith("'"))
  ) {
    const body = expr.slice(2, -1);
    return body.replace(/\{([^}]+)\}/g, (_, inner) =>
      formatPyValue(evalExpression(inner, ctx, lineNumber))
    );
  }

  // List literal [...]
  if (expr.startsWith('[') && expr.endsWith(']')) {
    let depth = 0;
    let inQ: '"' | "'" | null = null;
    let wrapsAll = true;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if ((ch === '"' || ch === "'") && !inQ) inQ = ch;
      else if (ch === inQ) inQ = null;
      else if (!inQ) {
        if (ch === '[') depth++;
        else if (ch === ']') {
          depth--;
          if (depth === 0 && i < expr.length - 1) {
            wrapsAll = false;
            break;
          }
        }
      }
    }
    if (wrapsAll) {
      const inner = expr.slice(1, -1).trim();
      if (!inner) return [];
      const items = splitTopLevel(inner, ',').filter((x) => x !== '');
      return items.map((item) => evalExpression(item, ctx, lineNumber));
    }
  }

  // Boolean & None literals
  if (expr === 'True') return true;
  if (expr === 'False') return false;
  if (expr === 'None') return null;

  // Numeric literal
  if (/^-?\d+(\.\d+)?$/.test(expr)) {
    return Number(expr);
  }

  // Logical 'or'
  const orParts = splitTopLevel(expr, 'or');
  if (orParts.length > 1) {
    let last: PyValue = false;
    for (const part of orParts) {
      last = evalExpression(part, ctx, lineNumber);
      if (isTruthy(last)) return last;
    }
    return last;
  }

  // Logical 'and'
  const andParts = splitTopLevel(expr, 'and');
  if (andParts.length > 1) {
    let last: PyValue = true;
    for (const part of andParts) {
      last = evalExpression(part, ctx, lineNumber);
      if (!isTruthy(last)) return last;
    }
    return last;
  }

  // Unary 'not'
  if (/^not\s+/.test(expr)) {
    return !isTruthy(evalExpression(expr.replace(/^not\s+/, ''), ctx, lineNumber));
  }

  // Comparisons: ==, !=, <=, >=, <, >, in
  for (const op of ['==', '!=', '<=', '>=', '<', '>'] as const) {
    const parts = splitTopLevel(expr, op);
    if (parts.length === 2 && parts[0] && parts[1]) {
      const left = evalExpression(parts[0], ctx, lineNumber);
      const right = evalExpression(parts[1], ctx, lineNumber);
      switch (op) {
        case '==':
          return left === right;
        case '!=':
          return left !== right;
        case '<':
          return Number(left) < Number(right);
        case '<=':
          return Number(left) <= Number(right);
        case '>':
          return Number(left) > Number(right);
        case '>=':
          return Number(left) >= Number(right);
      }
    }
  }

  // Addition / Subtraction at top level (left-to-right scan outside quotes/parens)
  {
    let depthParen = 0;
    let depthBracket = 0;
    let inQ: '"' | "'" | null = null;
    let esc = false;
    for (let i = expr.length - 1; i > 0; i--) {
      const ch = expr[i];
      if (ch === '\\' && inQ) {
        esc = !esc;
        continue;
      }
      if ((ch === '"' || ch === "'") && !esc) {
        if (!inQ) inQ = ch;
        else if (inQ === ch) inQ = null;
        continue;
      }
      if (inQ) continue;
      if (ch === ')') depthParen++;
      else if (ch === '(') depthParen--;
      else if (ch === ']') depthBracket++;
      else if (ch === '[') depthBracket--;
      else if (depthParen === 0 && depthBracket === 0 && (ch === '+' || ch === '-')) {
        const leftStr = expr.slice(0, i).trim();
        const rightStr = expr.slice(i + 1).trim();
        // Ensure not unary sign after operator
        if (leftStr && !/[+\-*/%=(,<>\[]$/.test(leftStr)) {
          const lVal = evalExpression(leftStr, ctx, lineNumber);
          const rVal = evalExpression(rightStr, ctx, lineNumber);
          if (ch === '+') {
            if (typeof lVal === 'string' && typeof rVal === 'string') return lVal + rVal;
            if (Array.isArray(lVal) && Array.isArray(rVal)) return [...lVal, ...rVal];
            if (typeof lVal === 'number' && typeof rVal === 'number') return lVal + rVal;
            throw new SandboxRuntimeError(
              `Không thể cộng kiểu ${typeof lVal} với ${typeof rVal}.`,
              lineNumber
            );
          } else {
            return Number(lVal) - Number(rVal);
          }
        }
      }
    }
  }

  // Multiplication, division, floor division, modulo
  {
    let depthParen = 0;
    let depthBracket = 0;
    let inQ: '"' | "'" | null = null;
    for (let i = expr.length - 1; i > 0; i--) {
      const ch = expr[i];
      if (ch === '"' || ch === "'") {
        if (!inQ) inQ = ch;
        else if (inQ === ch) inQ = null;
        continue;
      }
      if (inQ) continue;
      if (ch === ')') depthParen++;
      else if (ch === '(') depthParen--;
      else if (ch === ']') depthBracket++;
      else if (ch === '[') depthBracket--;
      else if (depthParen === 0 && depthBracket === 0) {
        if (ch === '/' && expr[i - 1] === '/') {
          const leftStr = expr.slice(0, i - 1).trim();
          const rightStr = expr.slice(i + 1).trim();
          const lVal = Number(evalExpression(leftStr, ctx, lineNumber));
          const rVal = Number(evalExpression(rightStr, ctx, lineNumber));
          if (rVal === 0) throw new SandboxRuntimeError('Lỗi chia cho 0 (ZeroDivisionError).', lineNumber);
          return Math.floor(lVal / rVal);
        }
        if (ch === '*' && expr[i - 1] === '*') {
          const leftStr = expr.slice(0, i - 1).trim();
          const rightStr = expr.slice(i + 1).trim();
          const lVal = Number(evalExpression(leftStr, ctx, lineNumber));
          const rVal = Number(evalExpression(rightStr, ctx, lineNumber));
          return Math.pow(lVal, rVal);
        }
        if ((ch === '*' && expr[i - 1] !== '*') || (ch === '/' && expr[i - 1] !== '/') || ch === '%') {
          const leftStr = expr.slice(0, i).trim();
          const rightStr = expr.slice(i + 1).trim();
          if (leftStr) {
            const lVal = evalExpression(leftStr, ctx, lineNumber);
            const rVal = evalExpression(rightStr, ctx, lineNumber);
            if (ch === '*') {
              if (typeof lVal === 'string' && typeof rVal === 'number') {
                return lVal.repeat(Math.max(0, Math.floor(rVal)));
              }
              return Number(lVal) * Number(rVal);
            }
            if (ch === '/') {
              if (Number(rVal) === 0) {
                throw new SandboxRuntimeError('Lỗi chia cho 0 (ZeroDivisionError).', lineNumber);
              }
              return Number(lVal) / Number(rVal);
            }
            if (ch === '%') {
              if (Number(rVal) === 0) {
                throw new SandboxRuntimeError('Lỗi chia lấy dư cho 0 (ZeroDivisionError).', lineNumber);
              }
              return Number(lVal) % Number(rVal);
            }
          }
        }
      }
    }
  }

  // Indexing: arr[idx]
  const indexMatch = expr.match(/^([a-zA-Z_]\w*)\[(.+)\]$/);
  if (indexMatch) {
    const varName = indexMatch[1];
    const target = ctx.env[varName];
    if (target === undefined) {
      throw new SandboxRuntimeError(`Biến '${varName}' chưa được khai báo (NameError).`, lineNumber);
    }
    const idxVal = Number(evalExpression(indexMatch[2], ctx, lineNumber));
    if (!Array.isArray(target) && typeof target !== 'string') {
      throw new SandboxRuntimeError(`Không thể truy cập chỉ số trên '${varName}'.`, lineNumber);
    }
    const resolvedIdx = idxVal < 0 ? target.length + idxVal : idxVal;
    if (resolvedIdx < 0 || resolvedIdx >= target.length) {
      throw new SandboxRuntimeError(`Chỉ số ${idxVal} nằm ngoài phạm vi (IndexError).`, lineNumber);
    }
    return target[resolvedIdx];
  }

  // Built-in function calls: name(args)
  const callMatch = expr.match(/^([a-zA-Z_]\w*)\(([\s\S]*)\)$/);
  if (callMatch) {
    const fnName = callMatch[1];
    const rawArgs = callMatch[2].trim();
    const args = rawArgs ? splitTopLevel(rawArgs, ',') : [];

    switch (fnName) {
      case 'print': {
        let sep = ' ';
        let end = '\n';
        const positional: string[] = [];
        for (const arg of args) {
          if (arg.startsWith('sep=')) {
            sep = String(evalExpression(arg.slice(4), ctx, lineNumber));
          } else if (arg.startsWith('end=')) {
            end = String(evalExpression(arg.slice(4), ctx, lineNumber));
          } else {
            positional.push(formatPyValue(evalExpression(arg, ctx, lineNumber)));
          }
        }
        appendOutput(ctx, positional.join(sep) + end, lineNumber);
        return null;
      }
      case 'input': {
        if (args.length > 0) {
          const promptText = formatPyValue(evalExpression(args[0], ctx, lineNumber));
          appendOutput(ctx, promptText, lineNumber);
        }
        const value = ctx.inputs[ctx.inputIndex] ?? '';
        ctx.inputIndex++;
        if (args.length > 0) {
          appendOutput(ctx, value + '\n', lineNumber);
        }
        return value;
      }
      case 'int': {
        const val = evalExpression(args[0] ?? '0', ctx, lineNumber);
        const parsed = typeof val === 'string' ? parseInt(val.trim(), 10) : Math.trunc(Number(val));
        if (Number.isNaN(parsed)) {
          throw new SandboxRuntimeError(`Không thể chuyển '${val}' sang kiểu số nguyên int().`, lineNumber);
        }
        return parsed;
      }
      case 'float': {
        const val = evalExpression(args[0] ?? '0', ctx, lineNumber);
        const parsed = Number(val);
        if (Number.isNaN(parsed)) {
          throw new SandboxRuntimeError(`Không thể chuyển '${val}' sang kiểu số thực float().`, lineNumber);
        }
        return parsed;
      }
      case 'str': {
        if (args.length === 0) return '';
        return formatPyValue(evalExpression(args[0], ctx, lineNumber));
      }
      case 'len': {
        if (args.length !== 1) throw new SandboxRuntimeError('Hàm len() cần đúng 1 tham số.', lineNumber);
        const target = evalExpression(args[0], ctx, lineNumber);
        if (typeof target === 'string' || Array.isArray(target)) return target.length;
        throw new SandboxRuntimeError('Hàm len() chỉ áp dụng cho chuỗi hoặc danh sách.', lineNumber);
      }
      case 'type': {
        const target = evalExpression(args[0], ctx, lineNumber);
        if (typeof target === 'boolean') return "<class 'bool'>";
        if (typeof target === 'number') return Number.isInteger(target) ? "<class 'int'>" : "<class 'float'>";
        if (typeof target === 'string') return "<class 'str'>";
        if (Array.isArray(target)) return "<class 'list'>";
        return "<class 'NoneType'>";
      }
      case 'abs':
        return Math.abs(Number(evalExpression(args[0], ctx, lineNumber)));
      case 'round': {
        const num = Number(evalExpression(args[0], ctx, lineNumber));
        const digits = args[1] ? Number(evalExpression(args[1], ctx, lineNumber)) : 0;
        const factor = Math.pow(10, digits);
        return Math.round(num * factor) / factor;
      }
      case 'min':
        return Math.min(...args.map((a) => Number(evalExpression(a, ctx, lineNumber))));
      case 'max':
        return Math.max(...args.map((a) => Number(evalExpression(a, ctx, lineNumber))));
      case 'sum': {
        const arr = evalExpression(args[0], ctx, lineNumber);
        if (!Array.isArray(arr)) throw new SandboxRuntimeError('Hàm sum() cần một danh sách.', lineNumber);
        return arr.reduce<number>((acc, item) => acc + Number(item), 0);
      }
      case 'range': {
        const vals = args.map((a) => Math.trunc(Number(evalExpression(a, ctx, lineNumber))));
        let start = 0;
        let stop = 0;
        let step = 1;
        if (vals.length === 1) stop = vals[0];
        else if (vals.length === 2) {
          start = vals[0];
          stop = vals[1];
        } else if (vals.length >= 3) {
          start = vals[0];
          stop = vals[1];
          step = vals[2];
        }
        if (step === 0) throw new SandboxRuntimeError('Tham số bước nhảy của range() không thể bằng 0.', lineNumber);
        const result: number[] = [];
        for (let k = start; step > 0 ? k < stop : k > stop; k += step) {
          result.push(k);
          if (result.length > 500) {
            throw new SandboxRuntimeError('range() vượt quá giới hạn 500 phần tử trong sandbox.', lineNumber);
          }
        }
        return result;
      }
      default:
        throw new SandboxRuntimeError(
          `Hàm '${fnName}()' chưa được hỗ trợ trong sandbox an toàn.`,
          lineNumber
        );
    }
  }

  // Variable lookup
  if (/^[a-zA-Z_]\w*$/.test(expr)) {
    if (expr in ctx.env) {
      return ctx.env[expr];
    }
    throw new SandboxRuntimeError(
      `Biến '${expr}' chưa được gán giá trị trước khi sử dụng (NameError).`,
      lineNumber
    );
  }

  throw new SandboxRuntimeError(`Cú pháp biểu thức không hợp lệ: '${expr}'.`, lineNumber);
}

function executeBlock(
  lines: ParsedLine[],
  startIndex: number,
  expectedIndent: number,
  ctx: ExecContext
): number {
  let i = startIndex;
  let lastIfMatched = false;

  while (i < lines.length) {
    const line = lines[i];
    if (line.indent < expectedIndent) {
      break;
    }
    if (line.indent > expectedIndent) {
      throw new SandboxRuntimeError(
        `Lỗi thụt lề không hợp lệ (IndentationError) tại dòng ${line.lineNumber}.`,
        line.lineNumber
      );
    }

    ctx.steps++;
    if (ctx.steps > MAX_STEPS) {
      throw new SandboxRuntimeError(
        'Chương trình vượt quá số bước thực thi cho phép (kiểm tra vòng lặp vô hạn).',
        line.lineNumber
      );
    }

    const stmt = line.raw;

    // if / elif / else
    if (stmt.startsWith('if ') && stmt.endsWith(':')) {
      const condExpr = stmt.slice(3, -1).trim();
      const cond = isTruthy(evalExpression(condExpr, ctx, line.lineNumber));
      lastIfMatched = cond;
      const bodyStart = i + 1;
      const bodyIndent = lines[bodyStart]?.indent ?? expectedIndent;
      if (bodyStart >= lines.length || bodyIndent <= expectedIndent) {
        throw new SandboxRuntimeError(
          `Khối lệnh sau 'if' tại dòng ${line.lineNumber} cần được thụt lề.`,
          line.lineNumber
        );
      }
      if (cond) {
        i = executeBlock(lines, bodyStart, bodyIndent, ctx);
      } else {
        i = skipBlock(lines, bodyStart, expectedIndent);
      }
      continue;
    }

    if (stmt.startsWith('elif ') && stmt.endsWith(':')) {
      const bodyStart = i + 1;
      const bodyIndent = lines[bodyStart]?.indent ?? expectedIndent;
      if (bodyStart >= lines.length || bodyIndent <= expectedIndent) {
        throw new SandboxRuntimeError(
          `Khối lệnh sau 'elif' tại dòng ${line.lineNumber} cần được thụt lề.`,
          line.lineNumber
        );
      }
      if (!lastIfMatched) {
        const condExpr = stmt.slice(5, -1).trim();
        const cond = isTruthy(evalExpression(condExpr, ctx, line.lineNumber));
        if (cond) {
          lastIfMatched = true;
          i = executeBlock(lines, bodyStart, bodyIndent, ctx);
          continue;
        }
      }
      i = skipBlock(lines, bodyStart, expectedIndent);
      continue;
    }

    if (stmt === 'else:') {
      const bodyStart = i + 1;
      const bodyIndent = lines[bodyStart]?.indent ?? expectedIndent;
      if (bodyStart >= lines.length || bodyIndent <= expectedIndent) {
        throw new SandboxRuntimeError(
          `Khối lệnh sau 'else:' tại dòng ${line.lineNumber} cần được thụt lề.`,
          line.lineNumber
        );
      }
      if (!lastIfMatched) {
        lastIfMatched = true;
        i = executeBlock(lines, bodyStart, bodyIndent, ctx);
      } else {
        i = skipBlock(lines, bodyStart, expectedIndent);
      }
      continue;
    }

    lastIfMatched = false;

    // for loop: for x in iterable:
    const forMatch = stmt.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):$/);
    if (forMatch) {
      const iterVar = forMatch[1];
      const iterableVal = evalExpression(forMatch[2], ctx, line.lineNumber);
      const bodyStart = i + 1;
      const bodyIndent = lines[bodyStart]?.indent ?? expectedIndent;
      if (bodyStart >= lines.length || bodyIndent <= expectedIndent) {
        throw new SandboxRuntimeError(
          `Khối lệnh vòng lặp 'for' tại dòng ${line.lineNumber} cần được thụt lề.`,
          line.lineNumber
        );
      }
      const items: PyValue[] = Array.isArray(iterableVal)
        ? iterableVal
        : typeof iterableVal === 'string'
        ? iterableVal.split('')
        : [];
      if (!Array.isArray(iterableVal) && typeof iterableVal !== 'string') {
        throw new SandboxRuntimeError(
          'Đối tượng trong vòng lặp for không thể duyệt qua.',
          line.lineNumber
        );
      }
      let afterLoop = skipBlock(lines, bodyStart, expectedIndent);
      for (const item of items) {
        ctx.env[iterVar] = item;
        afterLoop = executeBlock(lines, bodyStart, bodyIndent, ctx);
      }
      i = afterLoop;
      continue;
    }

    // while loop: while cond:
    if (stmt.startsWith('while ') && stmt.endsWith(':')) {
      const condExpr = stmt.slice(6, -1).trim();
      const bodyStart = i + 1;
      const bodyIndent = lines[bodyStart]?.indent ?? expectedIndent;
      if (bodyStart >= lines.length || bodyIndent <= expectedIndent) {
        throw new SandboxRuntimeError(
          `Khối lệnh vòng lặp 'while' tại dòng ${line.lineNumber} cần được thụt lề.`,
          line.lineNumber
        );
      }
      let afterLoop = skipBlock(lines, bodyStart, expectedIndent);
      while (isTruthy(evalExpression(condExpr, ctx, line.lineNumber))) {
        ctx.steps++;
        if (ctx.steps > MAX_STEPS) {
          throw new SandboxRuntimeError(
            'Vòng lặp while vượt quá giới hạn bước chạy an toàn (có thể lặp vô hạn).',
            line.lineNumber
          );
        }
        afterLoop = executeBlock(lines, bodyStart, bodyIndent, ctx);
      }
      i = afterLoop;
      continue;
    }

    // Augmented assignment: x += 1, x -= 1, x *= 2
    const augMatch = stmt.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=)\s*(.+)$/);
    if (augMatch) {
      const varName = augMatch[1];
      const op = augMatch[2];
      const rhs = evalExpression(augMatch[3], ctx, line.lineNumber);
      const current = ctx.env[varName];
      if (current === undefined) {
        throw new SandboxRuntimeError(`Biến '${varName}' chưa được khai báo.`, line.lineNumber);
      }
      if (op === '+=') {
        if (typeof current === 'string' && typeof rhs === 'string') ctx.env[varName] = current + rhs;
        else ctx.env[varName] = Number(current) + Number(rhs);
      } else if (op === '-=') {
        ctx.env[varName] = Number(current) - Number(rhs);
      } else if (op === '*=') {
        ctx.env[varName] = Number(current) * Number(rhs);
      }
      i++;
      continue;
    }

    // Simple assignment: x = expr (supports multi-assignment a, b = 1, 2)
    const assignIdx = findAssignmentIndex(stmt);
    if (assignIdx !== -1) {
      const lhs = stmt.slice(0, assignIdx).trim();
      const rhs = stmt.slice(assignIdx + 1).trim();
      const lhsVars = lhs.split(',').map((v) => v.trim());
      if (lhsVars.length > 1) {
        const rhsParts = splitTopLevel(rhs, ',');
        if (rhsParts.length !== lhsVars.length) {
          throw new SandboxRuntimeError(
            'Số biến bên trái và giá trị bên phải dấu = không khớp.',
            line.lineNumber
          );
        }
        const evaluated = rhsParts.map((r) => evalExpression(r, ctx, line.lineNumber));
        lhsVars.forEach((vName, idx) => {
          if (!/^[a-zA-Z_]\w*$/.test(vName)) {
            throw new SandboxRuntimeError(`Tên biến '${vName}' không hợp lệ.`, line.lineNumber);
          }
          ctx.env[vName] = evaluated[idx];
        });
      } else {
        const vName = lhsVars[0];
        if (!/^[a-zA-Z_]\w*$/.test(vName)) {
          throw new SandboxRuntimeError(`Tên biến '${vName}' không hợp lệ.`, line.lineNumber);
        }
        ctx.env[vName] = evalExpression(rhs, ctx, line.lineNumber);
      }
      i++;
      continue;
    }

    // Standalone expression (e.g. print(...))
    evalExpression(stmt, ctx, line.lineNumber);
    i++;
  }

  return i;
}

function skipBlock(lines: ParsedLine[], startIndex: number, parentIndent: number): number {
  let i = startIndex;
  while (i < lines.length && lines[i].indent > parentIndent) {
    i++;
  }
  return i;
}

function findAssignmentIndex(stmt: string): number {
  let depthParen = 0;
  let depthBracket = 0;
  let inQ: '"' | "'" | null = null;
  for (let i = 0; i < stmt.length; i++) {
    const ch = stmt[i];
    if (ch === '"' || ch === "'") {
      if (!inQ) inQ = ch;
      else if (inQ === ch) inQ = null;
      continue;
    }
    if (inQ) continue;
    if (ch === '(') depthParen++;
    else if (ch === ')') depthParen--;
    else if (ch === '[') depthBracket++;
    else if (ch === ']') depthBracket--;
    else if (depthParen === 0 && depthBracket === 0 && ch === '=') {
      const prev = stmt[i - 1] ?? '';
      const next = stmt[i + 1] ?? '';
      if (prev !== '=' && prev !== '!' && prev !== '<' && prev !== '>' && next !== '=') {
        return i;
      }
    }
  }
  return -1;
}

export function runSafePython(code: string, stdinText = ''): PythonRunResult {
  const rawLines = code.replace(/\r\n/g, '\n').split('\n');
  const parsedLines: ParsedLine[] = [];

  for (let idx = 0; idx < rawLines.length; idx++) {
    const cleaned = stripInlineComment(rawLines[idx]);
    if (!cleaned.trim()) continue;
    const indentMatch = cleaned.match(/^(\s*)/);
    const indentStr = indentMatch ? indentMatch[1].replace(/\t/g, '    ') : '';
    parsedLines.push({
      lineNumber: idx + 1,
      indent: indentStr.length,
      raw: cleaned.trim(),
    });
  }

  const ctx: ExecContext = {
    env: {},
    inputs: stdinText ? stdinText.replace(/\r\n/g, '\n').split('\n') : [],
    inputIndex: 0,
    outputChunks: [],
    outputLength: 0,
    steps: 0,
  };

  try {
    executeBlock(parsedLines, 0, parsedLines[0]?.indent ?? 0, ctx);
    const formattedVars: Record<string, string> = {};
    for (const [k, v] of Object.entries(ctx.env)) {
      formattedVars[k] = formatPyValue(v);
    }
    return {
      success: true,
      output: ctx.outputChunks.join(''),
      variables: formattedVars,
      stepsExecuted: ctx.steps,
    };
  } catch (err) {
    const formattedVars: Record<string, string> = {};
    for (const [k, v] of Object.entries(ctx.env)) {
      formattedVars[k] = formatPyValue(v);
    }
    if (err instanceof SandboxRuntimeError) {
      return {
        success: false,
        output: ctx.outputChunks.join(''),
        variables: formattedVars,
        stepsExecuted: ctx.steps,
        error: err.message,
        errorLine: err.lineNumber,
      };
    }
    return {
      success: false,
      output: ctx.outputChunks.join(''),
      variables: formattedVars,
      stepsExecuted: ctx.steps,
      error: err instanceof Error ? err.message : 'Lỗi thực thi Python không xác định.',
    };
  }
}
