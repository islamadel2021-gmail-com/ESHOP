import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root',
})
export class TranslationService {
  direction: 'ltr' | 'rtl' = 'ltr';
  constructor(private translate: TranslateService) {
    translate.addLangs(['en', 'ar']);
    translate.setDefaultLang('en');
    if (localStorage.getItem('LANG_KEY') === null) {
      localStorage.setItem('LANG_KEY', 'en');
    } else {
      this.useLanguage(localStorage.getItem('LANG_KEY') as 'en' | 'ar');
    }
    this.updateDirection();
  }

  useLanguage(lang: 'en' | 'ar') {
    this.translate.use(lang);
    localStorage.setItem('LANG_KEY', lang);
    this.direction = lang === 'ar' ? 'rtl' : 'ltr';
  }

  getCurrentLanguage(): string {
    return this.translate.currentLang;
  }

  instant(key: string): string {
    return this.translate.instant(key);
  }

  updateDirection() {
    const currentLang = localStorage.getItem('LANG_KEY') as 'en' | 'ar';
    this.direction = currentLang === 'ar' ? 'rtl' : 'ltr';
  }

  getStyle(fontSize: string = '16px', fontWeight: string = '500'): string {
    const fontFamily = this.getCurrentLanguage() === 'en' ? 'Cairo' : 'JF-Flat';
    return `font-family: ${fontFamily}; font-size: ${fontSize}; font-weight: ${fontWeight};`;
  }
}
