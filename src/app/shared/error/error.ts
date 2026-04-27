import { Component } from '@angular/core';
import { NzResultModule } from 'ng-zorro-antd/result';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
  selector: 'app-error',
  imports: [NzResultModule, NzButtonModule],
  templateUrl: './error.html',
  styleUrl: './error.css',
})
export class Error {

}
