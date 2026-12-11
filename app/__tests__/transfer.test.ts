import { b64urlDecode, b64urlEncode, decodeProgress, encodeProgress } from '../src/progress/transfer';

describe('transfer codes', () => {
  it('round-trips Arabic names', () => {
    const s = 'عمر جعلي يوسف ✓ 😀';
    expect(b64urlDecode(b64urlEncode(s))).toBe(s);
  });
  it('matches the browser encoding used by the website', () => {
    const s = JSON.stringify({ v: 2, name: 'عمر', done: { 'PATH-G4': 1 } });
    const browser = Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    expect(b64urlEncode(s)).toBe(browser);
  });
  it('encodes and decodes progress', () => {
    const code = encodeProgress({ v: 2, name: 'عمر', done: { 'PATH-G4': 1, 'INF-M2': 1 } });
    expect(code.startsWith('AWASI1.')).toBe(true);
    expect(decodeProgress(code)).toMatchObject({ name: 'عمر', done: { 'PATH-G4': 1, 'INF-M2': 1 } });
    expect(decodeProgress(`awasitracker://import?code=${code}`)!.done['INF-M2']).toBe(1);
    expect(decodeProgress(`  شوف الكود: ${code}  `)!.done['PATH-G4']).toBe(1);
  });
  it('reads an offline copy of the website', () => {
    const html = '<html><script id="seedScript">window.__MY_SEED__={"v":2,"name":"Sara \\u003c3","done":{"EYE-1":1},"autoMode":true};</script><script id="myScript">var x={};</script></html>';
    expect(decodeProgress(html)).toMatchObject({ name: 'Sara <3', done: { 'EYE-1': 1 } });
  });
  it('reads an old v1 offline copy', () => {
    const html = '<script id="seedScript">window.__MY_SEED__={"name":"","done":{"s3t1":1}};</script>';
    expect(decodeProgress(html)!.done).toEqual({ 'EYE-2': 1 });
  });
  it('returns null for unrelated text', () => {
    expect(decodeProgress('hello')).toBeNull();
    expect(decodeProgress('AWASI1.!!!')).toBeNull();
  });
});
