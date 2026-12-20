import test from 'node:test';
import assert from 'node:assert/strict';
import { runSafePython } from './pythonSandbox';

test('runSafePython evaluates basic print, variables, and arithmetic', () => {
  const res = runSafePython(`
a = 15
b = 4
print("Tong:", a + b)
print("Chia lay nguyen:", a // b)
`);
  assert.equal(res.success, true);
  assert.equal(res.output, 'Tong: 19\nChia lay nguyen: 3\n');
  assert.equal(res.variables.a, '15');
  assert.equal(res.variables.b, '4');
});

test('runSafePython handles if/elif/else and for loops', () => {
  const res = runSafePython(`
tong = 0
for i in range(1, 6):
    if i % 2 == 0:
        tong += i
print(tong)
`);
  assert.equal(res.success, true);
  assert.equal(res.output, '6\n');
});

test('runSafePython handles input() with provided stdin lines', () => {
  const res = runSafePython(
    `
ten = input("Nhap ten: ")
tuoi = int(input("Nhap tuoi: "))
print(f"Chao {ten}, sang nam ban {tuoi + 1} tuoi.")
`,
    'Minh\n15'
  );
  assert.equal(res.success, true);
  assert.match(res.output, /Chao Minh, sang nam ban 16 tuoi\./);
});

test('runSafePython blocks infinite loops cleanly without hanging', () => {
  const res = runSafePython(`
x = 1
while x > 0:
    x += 1
`);
  assert.equal(res.success, false);
  assert.match(res.error ?? '', /lặp vô hạn|vượt quá/i);
});

test('runSafePython prevents unsafe function execution like eval or __import__', () => {
  const res = runSafePython(`eval("1+1")`);
  assert.equal(res.success, false);
  assert.match(res.error ?? '', /chưa được hỗ trợ/);
});
