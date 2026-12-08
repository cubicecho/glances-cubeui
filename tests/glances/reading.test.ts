import { formatUptime, parseReading } from '../../server/glances/reading.ts';
import { fixtureReading, fixtureReadingV5, GLANCES5_PAYLOAD, SAMPLED_AT, TOP_PROCESS_COUNT } from '../helpers.ts';

/** The three plugins a reading can't do without, as small as they parse. */
const REQUIRED_PLUGINS = {
  system: { hostname: 'bare', os_name: 'Linux' },
  cpu: { total: 12.5 },
  mem: { total: 100, used: 40, available: 60, percent: 40 },
};

describe('parseReading', () => {
  it('reads a captured Glances 4 payload', () => {
    const reading = fixtureReading();
    expect(reading.sampledAt).toBe(SAMPLED_AT.toISOString());
    expect(reading.system.hostname).toBe('fixture-host');
    expect(reading.cores).toHaveLength(8);
    expect(reading.memory.totalBytes).toBeGreaterThan(0);
    expect(reading.filesystems[0]?.mountPoint).toBeTypeOf('string');
    expect(reading.containers[0]).toMatchObject({ name: 'service-1', image: 'example/image:latest' });
    expect(reading.sensors).toContainEqual({ label: 'Package id 0', value: 45, unit: 'C', kind: 'temperature_core' });
  });

  it('reads a Glances 5 payload', () => {
    const reading = fixtureReadingV5();
    expect(reading).toMatchObject({ glancesVersion: '5.0.0', uptime: '1:41:53', uptimeSeconds: 6113 });
    expect(reading.system.hostname).toBe('fixture-host');
    expect(reading.cpu).toMatchObject({ name: '13th Gen Intel(R) Core(TM) i7-13620H', coreCount: 16 });
    expect(reading.filesystems).toEqual([expect.objectContaining({ mountPoint: '/', percent: 55.1 })]);
    expect(reading.networkInterfaces[0]).toEqual({
      name: 'wlp0s20f3',
      receivedBytesPerSecond: 618.7663067953669,
      sentBytesPerSecond: 865.0967161531846,
    });
    expect(reading.disks[0]).toMatchObject({
      name: 'nvme0n1',
      readBytesPerSecond: 0,
      writeBytesPerSecond: 1360645.4332797923,
    });
    expect(reading.gpus.map((gpu) => gpu.id)).toEqual(['intel0', 'intel1']);
    expect(reading.containers).toEqual([
      expect.objectContaining({ name: 'service-1', image: 'example/image:latest', memoryBytes: 52428800 }),
    ]);
    expect(reading.processes[0]).toMatchObject({ name: 'python', cpuPercent: 21.2 });
  });

  it('reads a Glances 4 payload the same way once lifted', () => {
    expect(fixtureReading()).toMatchObject({ glancesVersion: '4.5.7', uptime: '11 days, 19:38:21' });
  });

  it('reads a GPU, keeping what the driver left out as null', () => {
    expect(fixtureReading().gpus).toEqual([
      { id: 'amd0', name: 'AMD GPU', usagePercent: 7, memoryPercent: 24, temperature: 46, fanSpeedPercent: null },
    ]);
  });

  it('reads the core counts and the address', () => {
    const reading = fixtureReading();
    expect(reading.cpu).toMatchObject({ coreCount: 8, physicalCoreCount: 8 });
    expect(reading.ip).toEqual({ address: '172.17.0.2', prefixLength: 16, gateway: null, publicAddress: null });
  });

  it('falls back to the core plugin for the logical core count', () => {
    const withCores = { ...REQUIRED_PLUGINS, core: { phys: 6, log: 12 } };
    expect(parseReading(withCores, SAMPLED_AT, TOP_PROCESS_COUNT).cpu).toMatchObject({
      coreCount: 12,
      physicalCoreCount: 6,
    });
  });

  it('keeps only the busiest processes, busiest first', () => {
    const { processes } = fixtureReading();
    const cpu = processes.map((process) => process.cpuPercent);
    expect(processes).toHaveLength(TOP_PROCESS_COUNT);
    expect(cpu).toEqual(cpu.toSorted((a, b) => b - a));
  });

  it('reads a host with every optional plugin off', () => {
    const reading = parseReading(REQUIRED_PLUGINS, SAMPLED_AT, TOP_PROCESS_COUNT);
    expect(reading.cpu.totalPercent).toBe(REQUIRED_PLUGINS.cpu.total);
    expect(reading).toMatchObject({
      load: null,
      swap: null,
      processCount: null,
      ip: null,
      sensors: [],
      gpus: [],
      containers: [],
    });
  });

  it('says which plugin is missing when the payload is not what Glances sends', () => {
    const { cpu: _cpu, ...withoutCpu } = REQUIRED_PLUGINS;
    expect(() => parseReading(withoutCpu, SAMPLED_AT, TOP_PROCESS_COUNT)).toThrow(/at "cpu"/);
  });

  it('ignores plugins it does not read', () => {
    const withExtra = { ...(GLANCES5_PAYLOAD as object), somethingNew: { a: 1 } };
    expect(parseReading(withExtra, SAMPLED_AT, TOP_PROCESS_COUNT)).toEqual(fixtureReadingV5());
  });
});

describe('formatUptime', () => {
  it('words seconds as Glances 4 did', () => {
    expect(formatUptime(6113)).toBe('1:41:53');
    expect(formatUptime(86_405)).toBe('1 day, 0:00:05');
    expect(formatUptime(1_021_101)).toBe('11 days, 19:38:21');
  });
});
