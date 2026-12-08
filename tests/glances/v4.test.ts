import { liftV4Payload, uptimeSecondsOf } from '../../server/glances/v4.ts';

describe('liftV4Payload', () => {
  it('moves list plugins under data and gives the rates their Glances 5 names', () => {
    const lifted = liftV4Payload({
      network: [{ interface_name: 'eth0', bytes_recv: 300, bytes_recv_rate_per_sec: 100, bytes_sent_rate_per_sec: 50 }],
      diskio: [{ disk_name: 'sda', read_bytes_rate_per_sec: 7, write_bytes_rate_per_sec: 8 }],
      fs: [{ mnt_point: '/' }],
    });
    expect(lifted).toMatchObject({
      network: { data: [{ interface_name: 'eth0', bytes_recv: 100, bytes_sent: 50 }] },
      diskio: { data: [{ disk_name: 'sda', read_bytes: 7, write_bytes: 8 }] },
      fs: { data: [{ mnt_point: '/' }] },
    });
  });

  it('turns the version and the uptime into objects', () => {
    expect(liftV4Payload({ version: '4.5.7', uptime: '2 days, 1:00:00' })).toEqual({
      version: { version: '4.5.7' },
      uptime: { seconds: 2 * 86_400 + 3600 },
    });
  });

  it('leaves single-value plugins and anything that is not an object alone', () => {
    const cpu = { total: 12 };
    expect(liftV4Payload({ cpu })).toEqual({ cpu });
    expect(liftV4Payload('nope')).toBe('nope');
  });
});

describe('uptimeSecondsOf', () => {
  it('reads every form Python words a timedelta in', () => {
    expect(uptimeSecondsOf('4:05:06')).toBe(14_706);
    expect(uptimeSecondsOf('1 day, 0:00:05')).toBe(86_405);
    expect(uptimeSecondsOf('11 days, 19:38:21')).toBe(1_021_101);
    expect(uptimeSecondsOf('0:00:01.500000')).toBe(1);
  });

  it('gives null for anything else', () => {
    expect(uptimeSecondsOf('a while')).toBeNull();
  });
});
