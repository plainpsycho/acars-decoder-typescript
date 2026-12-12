import { beforeEach, describe, expect, test } from '@jest/globals';
import { MessageDecoder } from '../MessageDecoder';
import { Label_44_OUT } from './Label_44_OUT';

describe('Label 44 OUT', () => {
  let plugin: Label_44_OUT;
  const message = { label: '44', text: '' };

  beforeEach(() => {
    plugin = new Label_44_OUT(new MessageDecoder());
  });

  test('matches qualifiers', () => {
    expect(plugin.name).toBe('label-44-out');
    expect(plugin.qualifiers()).toEqual({
      labels: ['44'],
      preambles: ['00OUT01', '00OUT02', '00OUT03', 'OUT01', 'OUT02', 'OUT03'],
    });
  });

  test('decodes an out gate report', () => {
    // https://app.airframes.io/messages/8416235800
    message.text = '00OUT03,N46056W118166,KALW,KCRQ,1211,2054,006.7';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoded).toBe(true);
    expect(decodeResult.decoder.name).toBe('label-44-out');
    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.formatted.description).toBe('Out Gate Report');
    expect(decodeResult.raw.position).toEqual({
      latitude: 46 + 5.6 / 60,
      longitude: -(118 + 16.6 / 60),
    });
    expect(decodeResult.raw.departure_icao).toBe('KALW');
    expect(decodeResult.raw.arrival_icao).toBe('KCRQ');
    expect(decodeResult.raw.month).toBe(12);
    expect(decodeResult.raw.day).toBe(11);
    expect(decodeResult.raw.out_time).toBe(20 * 3600 + 54 * 60);
    expect(decodeResult.raw.eta_time).toBeUndefined();
    expect(decodeResult.raw.fuel_remaining).toBe(6.7);
    expect(decodeResult.remaining.text).toBeUndefined();
  });

  test('decodes an out gate report with an ETA', () => {
    // https://app.airframes.io/messages/8413768718
    message.text = 'OUT02,N38582W077272,KIAD,KLAX,1211,1738,2244,013.7';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.raw.out_time).toBe(17 * 3600 + 38 * 60);
    expect(decodeResult.raw.eta_time).toBe(22 * 3600 + 44 * 60);
    expect(decodeResult.raw.fuel_remaining).toBe(13.7);
  });

  test('trims a space-padded airport', () => {
    // https://app.airframes.io/messages/8415937048
    message.text = '00OUT03,N41242W095027,KAIO,3J1 ,1211,2026,009.5';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.raw.arrival_icao).toBe('3J1');
  });

  test('leaves out fields sent as not available', () => {
    // https://app.airframes.io/messages/8400644167
    message.text = '00OUT03,N44290W079329,CYLS,KLAS,1210,1837,*****';
    let decodeResult = plugin.decode(message);
    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.raw.fuel_remaining).toBeUndefined();

    // https://app.airframes.io/messages/8410904306
    message.text = 'OUT01,N38581W077271,----,----,1211,1351,---.-';
    decodeResult = plugin.decode(message);
    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.raw.departure_icao).toBeUndefined();
    expect(decodeResult.raw.arrival_icao).toBeUndefined();
    expect(decodeResult.raw.fuel_remaining).toBeUndefined();
    expect(decodeResult.raw.out_time).toBe(13 * 3600 + 51 * 60);
  });

  test('does not decode invalid', () => {
    message.text = 'OUT03 Bogus message';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoded).toBe(false);
    expect(decodeResult.decoder.decodeLevel).toBe('none');
  });
});
