import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzResultModule } from 'ng-zorro-antd/result';

@Component({
  selector: 'app-forbidden',
  imports: [RouterModule, NzResultModule, NzButtonModule],
  templateUrl: './forbidden.html',
  styleUrl: './forbidden.css'
})
export class Forbidden {}
