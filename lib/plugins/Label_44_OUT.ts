import { DateTimeUtils } from '../DateTimeUtils';
import { DecodeResult, Options } from '../DecoderPluginInterface';
import { ResultFormatter } from '../utils/result_formatter';
import { Label_44_Base } from './Label_44_Base';

// Out Gate Report: the out time, then the fuel, with an ETA between them when there are eight
// fields.
//   OUT03,N32585W096501,KADS,KOPF,1212,1107,013.1
//   OUT02,N40513W074032,KTEB,KFLL,1212,0437,0650,013.4
export class Label_44_OUT extends Label_44_Base {
  name = 'label-44-out';
  get description() {
    return 'Out Gate Report';
  }
  get minFields() {
    return 7;
  }

  qualifiers() {
    return {
      labels: ['44'],
      preambles: ['00OUT01', '00OUT02', '00OUT03', 'OUT01', 'OUT02', 'OUT03'],
    };
  }

  decodeEventFields(
    result: DecodeResult,
    data: string[],
    _options: Options,
  ): void {
    ResultFormatter.out(result, DateTimeUtils.convertHHMMSSToTod(data[5]));
    if (data.length === 7) {
      this.parseFuel(result, data[6]);
      return;
    }
    ResultFormatter.eta(result, DateTimeUtils.convertHHMMSSToTod(data[6]));
    this.parseFuel(result, data[7]);
    this.addRemainingFields(result, data, 8);
  }
}
