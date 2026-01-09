import {
  Component,
  ElementRef,
  inject,
  OnInit,
  ViewChild,
} from '@angular/core';
import { OrderService } from '../../../core/services/order.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Order } from '../../../shared/models/order';
import { MatCard } from '@angular/material/card';
import { CommonModule, DatePipe } from '@angular/common';
import { AddressPipe } from '../../../shared/pipes/address.pipe';
import { PaymentCardPipe } from '../../../shared/pipes/payment-card.pipe';
import { MatButton } from '@angular/material/button';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { AccountService } from '../../../core/services/account.service';
import { AdminService } from '../../../core/services/admin.service';
import { map, mergeAll, Observable, timer } from 'rxjs';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-order-details',
  imports: [
    MatCard,
    DatePipe,
    CommonModule,
    AddressPipe,
    PaymentCardPipe,
    RouterLink,
    MatButton,
  ],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.scss',
})
export class OrderDetailsComponent implements OnInit {
  private orderService = inject(OrderService);
  private activatedRoute = inject(ActivatedRoute);
  private accountService = inject(AccountService);
  private adminService = inject(AdminService);
  private router = inject(Router);
  private snackbarService = inject(SnackbarService);
  order?: Order;
  buttonText = this.accountService.isAdmin()
    ? 'Return to admin'
    : 'Return to orders';
  @ViewChild('orderSummary') orderSummary!: ElementRef;

  ngOnInit(): void {
    this.loadOrder();
  }

  onReturn() {
    if (this.accountService.isAdmin()) {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/orders']);
    }
  }

  loadOrder() {
    const id = this.activatedRoute.snapshot.paramMap.get('id');
    if (!id || isNaN(+id)) {
      this.onReturn();
      return;
    }

    this.getOrderData(+id).subscribe({
      next: (order) => (this.order = order),
      error: () => {
        this.snackbarService.error('No order found with id ' + id);
        this.onReturn();
      },
    });
  }

  getOrderData(id: number): Observable<Order> {
    return timer(500).pipe(
      map(() => {
        return this.accountService.isAdmin()
          ? this.adminService.getOrder(+id)
          : this.orderService.getOrderDetails(+id);
      }),
      mergeAll() // Flatten Observable<Observable<Order>> → Observable<Order>
    );
  }

  printOrder() {
    const userName = this.accountService.currentUser()?.email;
    const currentDate = new Date().toLocaleDateString();
    const logoUrl = '/images/logo.png'; // مسار صورة اللوجو

    html2canvas(this.orderSummary.nativeElement, { scale: 3 }).then(
      (canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const marginTop = 25; // هامش أعلى لترك مساحة للهيدر
        const imgHeight = (canvas.height * pdfWidth) / canvas.width;
        const img = new Image();
        img.src = logoUrl;
        // ===== إضافة الهيدر  =====
        pdf.addImage(img, 'PNG', pdfWidth / 2 - 12, 7, 32, 9); // (x, y, width, height)
        pdf.setFontSize(14);
        pdf.text(`Printed on: ${currentDate}`, 5, 15);
        pdf.text(`Printed by: ${userName}`, 5, 22);

        // ===== إضافة محتوى التقرير =====
        pdf.addImage(imgData, 'PNG', 0, marginTop, pdfWidth, imgHeight);

        // ===== فتح نافذة الطباعة =====
        const blob = pdf.output('blob');
        const blobUrl = URL.createObjectURL(blob);
        const printWindow = window.open(blobUrl, '_blank');

        if (printWindow) {
          printWindow.onload = () => {
            printWindow.focus();
            // printWindow.print();
          };
        }
      }
    );
  }
}
