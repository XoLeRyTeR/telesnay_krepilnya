import { Component } from '@angular/core';
import { NzSpinModule } from 'ng-zorro-antd/spin';

@Component({
  selector: 'app-loading',
  imports: [NzSpinModule],
  templateUrl: './loading.html',
  styleUrl: './loading.css',
})
export class Loading {

}
