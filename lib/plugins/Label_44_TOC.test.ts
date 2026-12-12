import { beforeEach, describe, expect, test } from '@jest/globals';
import { MessageDecoder } from '../MessageDecoder';
import { Label_44_TOC } from './Label_44_TOC';

describe('Label 44 TOC', () => {
  let plugin: Label_44_TOC;
  const message = { label: '44', text: '' };

  beforeEach(() => {
    plugin = new Label_44_TOC(new MessageDecoder());
  });

  test('matches qualifiers', () => {
    expect(plugin.name).toBe('label-44-toc');
    expect(plugin.qualifiers()).toEqual({
      labels: ['44'],
      preambles: ['00TOC01', '00TOC02', '00TOC03', 'TOC01', 'TOC02', 'TOC03'],
    });
  });

  test('decodes a top of climb report', () => {
    // https://app.airframes.io/messages/8418081397
    message.text = '00TOC03,N33597W117518,250,KSNA,KLAS,1212,0025,0056,003.7';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoded).toBe(true);
    expect(decodeResult.decoder.name).toBe('label-44-toc');
    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.formatted.description).toBe('Top of Climb Report');
    expect(decodeResult.raw.position).toEqual({
      latitude: 33 + 59.7 / 60,
      longitude: -(117 + 51.8 / 60),
    });
    expect(decodeResult.raw.altitude).toBe(25000);
    expect(decodeResult.raw.departure_icao).toBe('KSNA');
    expect(decodeResult.raw.arrival_icao).toBe('KLAS');
    expect(decodeResult.raw.month).toBe(12);
    expect(decodeResult.raw.day).toBe(12);
    expect(decodeResult.raw.message_timestamp).toBe(25 * 60);
    expect(decodeResult.raw.eta_time).toBe(56 * 60);
    expect(decodeResult.raw.fuel_remaining).toBe(3.7);
    expect(decodeResult.remaining.text).toBeUndefined();
  });

  test('trims a space-padded airport', () => {
    // https://app.airframes.io/messages/8416158717
    message.text = '00TOC03,N40442W092290,406,KAIO,3J1 ,1211,2052,2233,008.4';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.raw.arrival_icao).toBe('3J1');
  });

  test('leaves out fuel sent as asterisks', () => {
    message.text = 'TOC03,N43566W070175,330,KBGR,KJYO,1211,2210,2316,*****';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoder.decodeLevel).toBe('full');
    expect(decodeResult.raw.fuel_remaining).toBeUndefined();
  });

  test('does not decode invalid', () => {
    message.text = 'TOC03 Bogus message';
    const decodeResult = plugin.decode(message);

    expect(decodeResult.decoded).toBe(false);
    expect(decodeResult.decoder.decodeLevel).toBe('none');
  });
});
