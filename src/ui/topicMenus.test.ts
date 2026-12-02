import { describe, expect, it, vi } from 'vitest';
import { bitRowMenu, controlLineMenu, fileRowMenu, gateMenu } from './topicMenus';

const labels = (menu: { commands: { label: string }[] }) => menu.commands.map(({ label }) => label);

describe('bitRowMenu', () => {
  const row = { name: 'A', bits: [1, 0, 0, 1] as const, bit: 1, chosen: null };
  const actions = () => ({ flip: vi.fn(), choose: vi.fn(), copy: vi.fn() });

  it('flips the bit clicked in a row of switches, to the value it does not hold', () => {
    const done = actions();
    const menu = bitRowMenu({ ...row, mode: 'flip' }, done);
    expect(menu.label).toBe('A, bit by bit');
    expect(bitRowMenu({ ...row, name: 'the sum', mode: 'flip' }, actions()).label).toBe(
      'The sum, bit by bit'
    );
    expect(labels(menu)).toEqual(['Flip bit 1 to 1', 'Copy as binary']);
    menu.commands[0].run();
    expect(done.flip).toHaveBeenCalledWith(1);
  });

  it('picks the bit clicked in a row of picks, unless it is the one picked', () => {
    const menu = bitRowMenu({ ...row, mode: 'choose', chosen: 1 }, actions());
    expect(labels(menu)[0]).toBe('Pick bit 1');
    expect(menu.commands[0].disabled).toBe(true);
  });

  it('only copies a row that is read, or one whose only switch is bit 0', () => {
    expect(labels(bitRowMenu({ ...row, mode: 'static' }, actions()))).toEqual(['Copy as binary']);
    expect(labels(bitRowMenu({ ...row, mode: 'lowest' }, actions()))).toEqual(['Copy as binary']);
    expect(labels(bitRowMenu({ ...row, mode: 'lowest', bit: 0 }, actions()))[0]).toBe(
      'Flip bit 0 to 0'
    );
  });

  it('copies the row with its top bit first, as it is drawn', () => {
    const done = actions();
    bitRowMenu({ ...row, mode: 'static', bit: null }, done).commands[0].run();
    expect(done.copy).toHaveBeenCalledWith('1001', 'A as binary');
  });

  it('leaves the section around it to follow', () => {
    expect(bitRowMenu({ ...row, mode: 'flip' }, actions()).then).toBeUndefined();
  });
});

describe('gateMenu', () => {
  const gate = { kind: 'xor', name: 'the sum', stuck: null, chosen: false, nandShown: false };
  const actions = () => ({ choose: vi.fn(), stick: vi.fn(), repair: vi.fn(), toggleNand: vi.fn() });

  it('picks, breaks and repairs the gate clicked, and is followed by nothing', () => {
    const done = actions();
    const menu = gateMenu(gate, done);
    expect(menu.label).toBe('XOR gate: the sum');
    expect(menu.then).toBeNull();
    expect(labels(menu)).toEqual([
      'Pick this gate',
      'Show it as NAND gates',
      'Break it: stuck at 0',
      'Break it: stuck at 1',
      'Repair it'
    ]);
    menu.commands[3].run();
    expect(done.stick).toHaveBeenCalledWith(1);
    expect(menu.commands[4].disabled).toBe(true);
  });

  it('picks a gate before drawing it as NAND gates, which are drawn for the gate picked', () => {
    const done = actions();
    gateMenu(gate, done).commands[1].run();
    expect(done.choose).toHaveBeenCalled();
    expect(done.toggleNand).toHaveBeenCalled();
  });

  it('hides the NAND gates of the gate picked', () => {
    const done = actions();
    const menu = gateMenu({ ...gate, chosen: true, nandShown: true, stuck: 0 }, done);
    expect(menu.commands[0].disabled).toBe(true);
    expect(menu.commands[1].label).toBe('Hide its NAND gates');
    menu.commands[1].run();
    expect(done.choose).not.toHaveBeenCalled();
    expect(menu.commands[2].disabled).toBe(true);
  });
});

describe('controlLineMenu', () => {
  const line = { label: 'RegWrite', stuck: null, picked: false, link: 'Storage', canOpen: true };
  const actions = () => ({ pick: vi.fn(), stick: vi.fn(), repair: vi.fn(), open: vi.fn() });

  it('picks, breaks and mends the line, and opens the topic that shows what it switches', () => {
    const done = actions();
    const menu = controlLineMenu(line, done);
    expect(menu.label).toBe('Control line RegWrite');
    expect(labels(menu)).toEqual([
      'Pick this line',
      'Break it: stuck at 0',
      'Break it: stuck at 1',
      'Mend it',
      'Storage: show what it switches'
    ]);
    menu.commands[4].run();
    expect(done.open).toHaveBeenCalled();
  });

  it('cannot open the topic for a word the CPU did not run, and has none for a line at 0', () => {
    expect(controlLineMenu({ ...line, canOpen: false }, actions()).commands[4].disabled).toBe(true);
    expect(labels(controlLineMenu({ ...line, link: null }, actions()))).not.toContain(
      'Storage: show what it switches'
    );
  });
});

describe('fileRowMenu', () => {
  it('shows the register above and copies its value', () => {
    const show = vi.fn();
    const copy = vi.fn();
    const menu = fileRowMenu({ name: 't0', value: '0x0000000A', wired: false }, { show, copy });
    menu.commands[0].run();
    menu.commands[1].run();
    expect(show).toHaveBeenCalled();
    expect(copy).toHaveBeenCalledWith('0x0000000A', 'the value of t0');
  });

  it('has no flip-flops to show for a register wired to 0', () => {
    const menu = fileRowMenu(
      { name: 'zero', value: '0', wired: true },
      { show: vi.fn(), copy: vi.fn() }
    );
    expect(menu.commands[0].disabled).toBe(true);
  });
});
