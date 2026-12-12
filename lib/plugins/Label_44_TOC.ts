import { Label_44_ETA } from './Label_44_ETA';

// Top of Climb Report: the ETA report's layout.
//   TOC03,N44560E010002,280,LIML,LIRA,1212,1055,1128,005.9
//   position, altitude, departure, arrival, date, time, ETA, fuel
export class Label_44_TOC extends Label_44_ETA {
  name = 'label-44-toc';
  protected description = 'Top of Climb Report';

  qualifiers() {
    return {
      labels: ['44'],
      preambles: ['00TOC01', '00TOC02', '00TOC03', 'TOC01', 'TOC02', 'TOC03'],
    };
  }
}
