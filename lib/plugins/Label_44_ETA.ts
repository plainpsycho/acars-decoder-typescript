import { DateTimeUtils } from '../DateTimeUtils';
import { DecoderPlugin } from '../DecoderPlugin';
import { DecodeResult, Message, Options } from '../DecoderPluginInterface';
import { CoordinateUtils } from '../utils/coordinate_utils';
import { ResultFormatter } from '../utils/result_formatter';
import { label44Field } from './Label_44_Base';

// ETA Report — has a different field layout from the other Label 44 events
// (altitude between coords and airports), so it uses DecoderPlugin directly
// rather than Label_44_Base. Label_44_TOC reads the same layout.
export class Label_44_ETA extends DecoderPlugin {
  name = 'label-44-eta';
  protected description = 'ETA Report';

  qualifiers() {
    return {
      labels: ['44'],
      preambles: ['00ETA01', '00ETA02', '00ETA03', 'ETA01', 'ETA02', 'ETA03'],
    };
  }

  decode(message: Message, options: Options = {}): DecodeResult {
    const result = this.initResult(message, this.description);

    // The comma before the position is sometimes left out (`ETA01N39100W076463,...`).
    const data = message.text
      .replace(/^((?:00)?[A-Z]{3}0\d)(?=[NS]\d)/, '$1,')
      .split(',');
    if (data.length < 9) {
      return this.failUnknown(result, message.text, options);
    }

    this.debug(options, `${this.description}: fields`, data);

    ResultFormatter.position(
      result,
      CoordinateUtils.decodeStringCoordinatesDecimalMinutes(data[1]),
    );
    ResultFormatter.altitude(result, 100 * Number(data[2]));
    const departure = label44Field(data[3]);
    if (departure !== undefined) {
      ResultFormatter.departureAirport(result, departure);
    }
    const arrival = label44Field(data[4]);
    if (arrival !== undefined) {
      ResultFormatter.arrivalAirport(result, arrival);
    }
    ResultFormatter.month(result, Number(data[5].substring(0, 2)));
    ResultFormatter.day(result, Number(data[5].substring(2, 4)));
    ResultFormatter.timestamp(
      result,
      DateTimeUtils.convertHHMMSSToTod(data[6]),
    );
    ResultFormatter.eta(result, DateTimeUtils.convertHHMMSSToTod(data[7]));

    const fuel = Number(label44Field(data[8]));
    if (!isNaN(fuel)) {
      ResultFormatter.remainingFuel(result, fuel);
    }

    if (data.length > 9) {
      ResultFormatter.unknownArr(result, data.slice(9));
    }

    this.setDecodeLevel(result, true, 'full');
    return result;
  }
}
