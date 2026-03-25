import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'emailFormat',
  standalone: true
})
export class EmailFormatPipe implements PipeTransform {
  transform(email: string): string {
    if (!email) return '';
    const [username, domain] = email.split('@');
    return `${username} @ ${domain}`;
  }
}