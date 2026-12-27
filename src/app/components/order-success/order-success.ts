
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-order-success',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './order-success.html',
  styleUrl: './order-success.css'
})
export class OrderSuccess {

  order: any = history.state.order;

}
