import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MenuStateService } from '../../../core/services/menu-state.service';
import { GenerationService } from '../../../core/services/generation.service';
import { MenuItem, MenuSection } from '../../../core/models/menu.model';

type PageItem =
  | { type: 'header'; title: string; sIdx: number; isContinuation?: boolean }
  | { type: 'dish'; item: MenuItem; sIdx: number; iIdx: number };

// Font configurations for different star ratings (matching TypeScript version)
const STAR_FONTS: Record<number, { header: string; body: string; headerAr: string; bodyAr: string }> = {
  1: { header: 'font-comic', body: 'font-sans', headerAr: 'font-arabic', bodyAr: 'font-arabic' },
  2: { header: 'font-sans', body: 'font-sans', headerAr: 'font-arabicModern', bodyAr: 'font-arabicModern' },
  3: { header: 'font-serif', body: 'font-sans', headerAr: 'font-arabicSerif', bodyAr: 'font-arabicModern' },
  4: { header: 'font-sans', body: 'font-serif', headerAr: 'font-arabicModern', bodyAr: 'font-arabicSerif' },
  5: { header: 'font-luxury', body: 'font-serif', headerAr: 'font-arabicSerif', bodyAr: 'font-arabicSerif' }
};

@Component({
  selector: 'app-menu-preview',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="w-full flex flex-col items-center py-8 bg-gray-200 dark:bg-brand-greenDark print:bg-white print:p-0 print:w-full h-full overflow-y-auto overflow-x-hidden transition-colors duration-300 print:overflow-visible print:block">
      <!-- Navigation - Hidden in print -->
      <div class="flex items-center justify-between w-[210mm] mb-6 no-print px-4" [dir]="menuState.isRTL() ? 'rtl' : 'ltr'">
        <button
          (click)="prevPage()"
          [disabled]="activePageIndex() === 0"
          class="flex items-center px-4 py-2 bg-white dark:bg-brand-teal rounded-lg shadow-md transition-all"
          [class]="activePageIndex() === 0
            ? 'opacity-30 cursor-not-allowed text-slate-400'
            : 'text-[#007846] dark:text-primary-light hover:bg-emerald-50 dark:hover:bg-primary/20 hover:shadow-emerald-900/10 active:scale-95 border-2 border-transparent hover:border-emerald-200'"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" [class.rotate-180]="menuState.isRTL()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          {{ menuState.isRTL() ? 'السابق' : 'Previous' }}
        </button>

        <div class="flex flex-col items-center">
          <span class="font-bold text-slate-600 dark:text-neutral-gray300">
            {{ activePageIndex() === 0 ? (menuState.isRTL() ? 'صفحة الغلاف' : 'Cover Page') : (menuState.isRTL() ? 'صفحة ' + activePageIndex() + ' من ' + (pages().length - 1) : 'Page ' + activePageIndex() + ' of ' + (pages().length - 1)) }}
          </span>
          <span class="text-xs text-slate-400 dark:text-neutral-gray500 mt-1 font-medium">
            {{ menuState.isRTL() ? getLayoutLabel().ar : getLayoutLabel().en }}
          </span>
        </div>

        <button
          (click)="nextPage()"
          [disabled]="activePageIndex() === pages().length - 1"
          class="flex items-center px-4 py-2 bg-white dark:bg-brand-teal rounded-lg shadow-md transition-all"
          [class]="activePageIndex() === pages().length - 1
            ? 'opacity-30 cursor-not-allowed text-slate-400'
            : 'text-[#007846] dark:text-primary-light hover:bg-emerald-50 dark:hover:bg-primary/20 hover:shadow-emerald-900/10 active:scale-95 border-2 border-transparent hover:border-emerald-200'"
        >
          {{ menuState.isRTL() ? 'التالي' : 'Next' }}
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-2" [class.rotate-180]="menuState.isRTL()" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <!-- Pages Container -->
      <div class="print:w-full print:block">
        @for (page of pages(); track $index; let pIdx = $index) {
          <div
            class="menu-page w-[210mm] h-[297mm] shadow-2xl mx-auto relative overflow-hidden transition-all duration-300 mb-8"
            [class.hidden]="pIdx !== activePageIndex()"
            [class.block]="pIdx === activePageIndex()"
            [ngClass]="getFontClass('body') + ' ' + (menuState.isMenuRTL() ? 'rtl font-arabic' : 'ltr')"
            [style.backgroundColor]="branding().quaternaryColor"
            [style.color]="branding().primaryColor"
            [dir]="menuState.isMenuRTL() ? 'rtl' : 'ltr'"
          >
          <div class="h-full w-full p-12 flex flex-col relative z-10">
            <!-- Decorative line for Theme 2 -->
            @if (menuState.menuRequest().layout === 2 && pIdx !== 0) {
              <div
                class="absolute top-0 bottom-0 border-l border-dashed pointer-events-none opacity-20"
                [class.right-8]="menuState.isMenuRTL()"
                [class.left-8]="!menuState.isMenuRTL()"
                [style.borderColor]="branding().secondaryColor"
              ></div>
            }

            <!-- Cover Page -->
            @if (pIdx === 0) {
              <div class="flex-grow flex flex-col items-center justify-center text-center">
                <!-- Logo Upload Section -->
                <div class="relative group mb-8 no-print">
                  @if (branding().logoUrl) {
                    <div class="relative inline-block group">
                      <img [src]="branding().logoUrl" alt="Logo" class="h-40 w-auto object-contain" />
                      <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4 rounded-lg">
                        <label class="p-3 bg-white rounded-full cursor-pointer hover:bg-indigo-50 text-indigo-600 shadow-xl transition-transform hover:scale-110" [title]="menuState.isRTL() ? 'تغيير الشعار' : 'Change Logo'">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                          <input type="file" class="hidden" accept="image/*" (change)="onLogoUpload($event)" />
                        </label>
                        <button (click)="removeLogo()" class="p-3 bg-white rounded-full hover:bg-red-50 text-red-600 shadow-xl transition-transform hover:scale-110" [title]="menuState.isRTL() ? 'حذف الشعار' : 'Delete Logo'">
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                      </div>
                    </div>
                  } @else {
                    <label class="flex flex-col items-center justify-center w-40 h-40 border-4 border-dashed rounded-2xl cursor-pointer hover:border-emerald-500 hover:bg-white/50 transition-all" [style.borderColor]="branding().secondaryColor" style="opacity: 0.6">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mb-2"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
                      <span class="text-xs font-bold uppercase tracking-widest">{{ menuState.isMenuRTL() ? 'أضف شعار' : 'Add Logo' }}</span>
                      <input type="file" class="hidden" accept="image/*" (change)="onLogoUpload($event)" />
                    </label>
                  }
                </div>
                <!-- Logo for print -->
                @if (branding().logoUrl) {
                  <img [src]="branding().logoUrl" alt="Logo" class="hidden print:block h-40 w-auto mb-8 mx-auto object-contain" />
                }

                <h1 class="text-6xl md:text-7xl font-bold tracking-tight mb-6" [class]="getFontClass('header')" [style.color]="branding().primaryColor">
                  {{ branding().restaurantName || (menuState.isMenuRTL() ? 'اسم المطعم' : 'Restaurant Name') }}
                </h1>
                <div class="w-32 h-1 mb-8 opacity-50" [style.backgroundColor]="branding().tertiaryColor"></div>
                <textarea
                  class="text-3xl uppercase tracking-widest bg-transparent w-full focus:outline-none text-center mb-2 resize-none hover:bg-black/5"
                  [class]="getFontClass('header')"
                  [style.color]="branding().secondaryColor"
                  [value]="menuData()?.title || ''"
                  (input)="updateHeader('title', $event)"
                  rows="2"
                ></textarea>
                <textarea
                  class="text-xl italic opacity-70 bg-transparent w-full focus:outline-none text-center resize-none hover:bg-black/5"
                  [class]="getFontClass('body')"
                  [value]="menuData()?.tagline || ''"
                  (input)="updateHeader('tagline', $event)"
                  rows="2"
                ></textarea>
              </div>
            }

            <!-- Content Pages -->
            @if (pIdx !== 0) {
              <!-- Header bar -->
              <div class="flex justify-between items-center mb-2 border-b pb-2 opacity-30" [style.borderColor]="branding().secondaryColor">
                <span class="font-bold text-sm" [class]="getFontClass('body')">{{ branding().restaurantName }}</span>
                <span class="text-xs" [class]="getFontClass('body')">{{ menuData()?.title }}</span>
              </div>

              <!-- Section Title -->
              @if (getPageHeader(page)) {
                <div class="mt-1 mb-1" [class]="menuState.menuRequest().layout === 5 ? 'text-center' : (menuState.isMenuRTL() ? 'text-right' : 'text-left')">
                  <input
                    type="text"
                    class="text-3xl font-bold bg-transparent w-full focus:outline-none uppercase tracking-wider hover:bg-black/5"
                    [class]="getFontClass('header')"
                    [class.text-center]="menuState.menuRequest().layout === 5"
                    [style.color]="branding().tertiaryColor"
                    [value]="getPageHeader(page)!.title"
                    (input)="updateSectionTitle(getPageHeader(page)!.sIdx, $event)"
                  />
                </div>
              }

              <!-- Dishes - Different layouts based on layout selection -->
              <div class="flex-grow">
                @switch (menuState.menuRequest().layout) {
                  @case (1) {
                    <!-- Theme 1: Grid Layout -->
                    <div class="grid grid-cols-2 gap-x-5 gap-y-2 mt-0">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="border-4 rounded-2xl p-3 flex flex-col h-full shadow-sm" [style.borderColor]="branding().borderColor" [style.backgroundColor]="branding().boxColor">
                          <!-- Image placeholder with upload/generate -->
                          <ng-container *ngTemplateOutlet="dishImageTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, className: 'w-full aspect-[3/2] mb-1 rounded-lg' }"></ng-container>
                          <div class="flex justify-between items-start mb-1">
                            <textarea
                              class="font-bold text-lg bg-transparent w-full focus:outline-none resize-none overflow-hidden hover:bg-black/5"
                              [class]="getFontClass('header')"
                              [style.color]="branding().primaryColor"
                              [value]="d.item.name"
                              rows="2"
                              (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)"
                            ></textarea>
                          </div>
                          <textarea
                            class="text-xs opacity-80 leading-tight bg-transparent w-full resize-none focus:outline-none mb-1 flex-grow hover:bg-black/5"
                            [class]="getFontClass('body')"
                            rows="4"
                            [value]="d.item.description"
                            (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"
                          ></textarea>
                          <ng-container *ngTemplateOutlet="dietaryInfoTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, align: 'left' }"></ng-container>
                          <div class="mt-auto flex pt-1" [class]="menuState.isMenuRTL() ? 'justify-start' : 'justify-end'">
                            <span class="font-bold text-lg px-2 rounded-md flex items-center text-white" [style.backgroundColor]="branding().tertiaryColor">
                              <input class="bg-transparent w-24 focus:outline-none text-white hover:bg-white/10" [class]="menuState.isMenuRTL() ? 'text-left' : 'text-right'" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                              <span [class]="menuState.isMenuRTL() ? 'mr-1' : 'ml-0.5'">SAR</span>
                            </span>
                          </div>
                        </div>
                      }
                    </div>
                  }
                  @case (2) {
                    <!-- Theme 2: The Diner -->
                    <div class="flex flex-col gap-0 mt-1">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="flex gap-4 items-start py-1">
                          <ng-container *ngTemplateOutlet="dishImageTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, className: 'w-32 h-28 rounded-md shadow-sm shrink-0' }"></ng-container>
                          <div class="flex-grow">
                            <div class="flex items-baseline gap-4 border-b border-dotted pb-1 mb-1" [style.borderColor]="branding().secondaryColor">
                              <input class="font-bold text-lg bg-transparent focus:outline-none flex-1 hover:bg-black/5" [class]="getFontClass('header')" [style.color]="branding().primaryColor" [value]="d.item.name" (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)" />
                              <div class="flex items-center font-bold shrink-0" [style.color]="branding().tertiaryColor">
                                <input class="bg-transparent w-16 focus:outline-none hover:bg-black/5" [class]="menuState.isMenuRTL() ? 'text-left' : 'text-right'" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                                <span [class]="menuState.isMenuRTL() ? 'mr-0.5' : '-ml-0.5'">SAR</span>
                              </div>
                            </div>
                            <textarea class="text-sm opacity-70 bg-transparent w-full resize-none focus:outline-none mb-1 hover:bg-black/5" [class]="getFontClass('body')" rows="3" [value]="d.item.description" (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"></textarea>
                            <ng-container *ngTemplateOutlet="dietaryInfoTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, align: 'left' }"></ng-container>
                          </div>
                        </div>
                      }
                    </div>
                  }
                  @case (3) {
                    <!-- Theme 3: Motivational -->
                    <div class="flex flex-col gap-0 mt-1">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="flex flex-col relative w-full py-2">
                          <div class="flex gap-4 items-start w-full mb-1">
                            <ng-container *ngTemplateOutlet="dishImageTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, className: 'w-32 h-28 rounded-lg border-2 border-double flex-shrink-0' }"></ng-container>
                            <div class="flex flex-col pt-1 w-full items-start">
                              <input
                                class="font-bold text-xl bg-transparent focus:outline-none w-full text-start border-b-2 hover:bg-black/5"
                                [class]="getFontClass('header')"
                                [style.color]="branding().primaryColor"
                                [style.borderColor]="branding().tertiaryColor"
                                [value]="d.item.name"
                                (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)"
                              />
                              <div class="w-full">
                                <ng-container *ngTemplateOutlet="dietaryInfoTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, align: 'left' }"></ng-container>
                              </div>
                              <div class="flex items-center gap-0.5 font-bold text-lg mt-1 opacity-70" [style.color]="branding().primaryColor">
                                <input class="bg-transparent w-16 focus:outline-none text-start hover:bg-black/5" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                                <span [class]="menuState.isMenuRTL() ? 'mr-0' : '-ml-1.5'">SAR</span>
                              </div>
                            </div>
                          </div>
                          <textarea
                            class="text-sm italic opacity-80 bg-transparent w-full resize-none focus:outline-none text-start mb-1 hover:bg-black/5"
                            [class]="getFontClass('body')"
                            rows="2"
                            [value]="d.item.description"
                            (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"
                          ></textarea>
                        </div>
                      }
                    </div>
                  }
                  @case (4) {
                    <!-- Theme 4: Minimalist Row -->
                    <div class="flex flex-col gap-0 mt-1">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="flex items-center gap-6 py-4 border-b" [style.borderColor]="branding().secondaryColor">
                          <div class="flex-grow flex flex-col justify-center">
                            <input class="font-light uppercase tracking-widest text-xl bg-transparent focus:outline-none mb-2 hover:bg-black/5" [class]="getFontClass('header')" [style.color]="branding().primaryColor" [value]="d.item.name" (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)" />
                            <textarea class="text-sm opacity-60 bg-transparent w-full resize-none focus:outline-none mb-1 hover:bg-black/5" [class]="getFontClass('body')" rows="2" [value]="d.item.description" (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"></textarea>
                            <div class="mb-2 flex justify-start w-full">
                              <ng-container *ngTemplateOutlet="dietaryInfoTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, align: 'left' }"></ng-container>
                            </div>
                            <div class="text-xl font-medium flex items-center gap-0.5 justify-start" [style.color]="branding().tertiaryColor">
                              <input class="bg-transparent w-16 focus:outline-none shrink-0 hover:bg-black/5" [class]="menuState.isMenuRTL() ? 'text-right' : 'text-left'" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                              <span [class]="menuState.isMenuRTL() ? 'mr-0' : '-ml-1.5'">SAR</span>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  }
                  @case (5) {
                    <!-- Theme 5: Royal Luxury -->
                    <div class="flex flex-col gap-6 mt-2 items-center">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="flex flex-col items-center text-center w-4/5">
                          <div class="flex flex-col items-center w-full">
                            <input class="text-2xl tracking-widest bg-transparent text-center focus:outline-none w-full mb-1 uppercase hover:bg-black/5" [class]="getFontClass('header')" [style.color]="branding().primaryColor" [value]="d.item.name" (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)" />
                            <div class="w-8 h-[1px] mb-2 opacity-50" [style.backgroundColor]="branding().tertiaryColor"></div>
                            <textarea class="italic text-sm opacity-70 bg-transparent w-full resize-none focus:outline-none text-center mb-1 hover:bg-black/5" [class]="getFontClass('body')" rows="2" [value]="d.item.description" (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"></textarea>
                            <div class="w-full flex justify-center">
                              <ng-container *ngTemplateOutlet="dietaryInfoTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, align: 'center' }"></ng-container>
                            </div>
                            <div class="text-lg mt-1 opacity-90 flex justify-center items-center gap-0.5" [class]="getFontClass('header')" [style.color]="branding().primaryColor">
                              <input class="bg-transparent w-16 focus:outline-none hover:bg-black/5" [class]="menuState.isMenuRTL() ? 'text-left' : 'text-right'" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                              <span [class]="menuState.isMenuRTL() ? 'mr-1' : '-ml-0.5'">SAR</span>
                            </div>
                          </div>
                        </div>
                      }
                    </div>
                  }
                  @default {
                    <!-- Default: Theme 2 -->
                    <div class="flex flex-col gap-0 mt-1">
                      @for (d of getPageDishes(page); track $index) {
                        <div class="flex gap-4 items-start py-2">
                          <ng-container *ngTemplateOutlet="dishImageTemplate; context: { item: d.item, sIdx: d.sIdx, iIdx: d.iIdx, className: 'w-32 h-28 rounded-md shadow-sm shrink-0' }"></ng-container>
                          <div class="flex-grow">
                            <div class="flex items-baseline gap-4 border-b border-dotted pb-1 mb-1" [style.borderColor]="branding().secondaryColor">
                              <input class="font-bold text-lg bg-transparent focus:outline-none flex-1 hover:bg-black/5" [value]="d.item.name" (input)="updateItem(d.sIdx, d.iIdx, 'name', $event)" />
                              <div class="flex items-center font-bold shrink-0" [style.color]="branding().tertiaryColor">
                                <input class="bg-transparent w-16 focus:outline-none text-right hover:bg-black/5" [value]="d.item.price" (input)="updateItem(d.sIdx, d.iIdx, 'price', $event)" />
                                <span>SAR</span>
                              </div>
                            </div>
                            <textarea class="text-sm opacity-70 bg-transparent w-full resize-none focus:outline-none mb-1 hover:bg-black/5" rows="2" [value]="d.item.description" (input)="updateItem(d.sIdx, d.iIdx, 'description', $event)"></textarea>
                          </div>
                        </div>
                      }
                    </div>
                  }
                }
              </div>

              <!-- Footer -->
              <footer class="mt-auto pt-6 text-center text-[10px] opacity-40 border-t" [class]="getFontClass('body')" [style.borderColor]="branding().secondaryColor">
                <div class="flex justify-between items-center">
                  <span>{{ menuState.isMenuRTL() ? 'صفحة' : 'Page' }} {{ pIdx }}</span>
                  <span class="font-semibold uppercase tracking-widest" [style.color]="branding().primaryColor">{{ branding().restaurantName }}</span>
                  <span>{{ menuState.isMenuRTL() ? 'الأسعار بالريال السعودي' : 'Prices in SAR' }}</span>
                </div>
              </footer>
            }
          </div>
        </div>
      }

      <!-- Dish Image Template -->
      <ng-template #dishImageTemplate let-item="item" let-sIdx="sIdx" let-iIdx="iIdx" let-className="className">
        @if (item.imageUrl) {
          <div class="relative overflow-hidden rounded-lg shadow-sm group/img" [class]="className">
            @if (item.isGeneratingImage) {
              <div class="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center backdrop-blur-sm">
                <svg class="animate-spin mb-2 text-emerald-600 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span class="text-[10px] font-medium text-emerald-800">{{ menuState.isMenuRTL() ? 'جاري التوليد...' : 'Regenerating...' }}</span>
              </div>
            }
            <img [src]="item.imageUrl" [alt]="item.name" class="w-full h-full object-cover" />
            @if (!item.isGeneratingImage) {
              <div class="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-3 no-print">
                <button
                  (click)="generateImage(sIdx, iIdx)"
                  class="p-2 bg-white rounded-full hover:bg-emerald-50 text-emerald-600 shadow-lg transition-transform hover:scale-105"
                  [title]="menuState.isRTL() ? 'إعادة توليد' : 'Regenerate'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                </button>
                <label [for]="'replace-upload-' + sIdx + '-' + iIdx" class="p-2 bg-white rounded-full cursor-pointer hover:bg-gray-50 text-gray-700 shadow-lg transition-transform hover:scale-105" [title]="menuState.isRTL() ? 'رفع صورة' : 'Upload Photo'">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                </label>
                <input
                  type="file"
                  [id]="'replace-upload-' + sIdx + '-' + iIdx"
                  class="hidden"
                  accept="image/*"
                  (change)="uploadImage(sIdx, iIdx, $event)"
                />
                <button
                  (click)="removeImage(sIdx, iIdx)"
                  class="p-2 bg-white rounded-full hover:bg-red-50 text-red-600 shadow-lg transition-transform hover:scale-105"
                  [title]="menuState.isRTL() ? 'إزالة الصورة' : 'Remove Image'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                </button>
              </div>
            }
          </div>
        } @else {
          <div class="relative flex items-center justify-center bg-gray-50/10 border border-current/20 rounded-lg hover:border-emerald-500 transition-all overflow-hidden no-print group/placeholder" [class]="className">
            @if (item.isGeneratingImage) {
              <div class="flex flex-col items-center">
                <svg class="animate-spin mb-2 text-emerald-600 h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                <span class="text-[10px] font-medium text-emerald-800">{{ menuState.isMenuRTL() ? 'جاري الإنشاء...' : 'Creating...' }}</span>
              </div>
            } @else {
              <div class="flex flex-col gap-2 items-center w-full px-1">
                <div class="text-[10px] opacity-40 mb-1 font-sans">{{ menuState.isRTL() ? 'أضف صورة' : 'Add Photo' }}</div>
                <div class="flex gap-2 w-full justify-center">
                  <button
                    (click)="generateImage(sIdx, iIdx)"
                    class="flex items-center justify-center gap-1 bg-white/90 shadow-sm px-2 py-1 rounded text-[10px] font-medium text-gray-700 hover:text-emerald-600 hover:bg-white transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
                    <span>AI</span>
                  </button>
                  <label
                    [for]="'upload-' + sIdx + '-' + iIdx"
                    class="flex items-center justify-center gap-1 bg-white/90 shadow-sm px-2 py-1 rounded text-[10px] font-medium text-gray-700 hover:text-emerald-600 cursor-pointer hover:bg-white transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
                    <span>Up</span>
                  </label>
                </div>
                <input
                  type="file"
                  [id]="'upload-' + sIdx + '-' + iIdx"
                  class="hidden"
                  accept="image/*"
                  (change)="uploadImage(sIdx, iIdx, $event)"
                />
              </div>
            }
          </div>
        }
      </ng-template>

      <!-- Dietary Info Template -->
      <ng-template #dietaryInfoTemplate let-item="item" let-sIdx="sIdx" let-iIdx="iIdx" let-align="align">
        <div class="flex flex-col gap-1 text-[10px] opacity-60 mt-1 w-full" [class]="align === 'center' ? 'items-center text-center' : (menuState.isMenuRTL() ? 'items-start text-right' : 'items-start text-left')">
          @if (branding().showCalories) {
            <div class="flex items-center gap-1 w-full max-w-full overflow-hidden">
              <span class="opacity-50 text-[9px] shrink-0">{{ menuState.isMenuRTL() ? 'السعرات:' : 'Cal:' }}</span>
              <input
                class="bg-transparent border-b border-dashed border-gray-300 focus:outline-none flex-grow px-1 hover:bg-black/5"
                [class]="align === 'center' ? 'text-center' : (menuState.isMenuRTL() ? 'text-right' : 'text-left')"
                [value]="item.calories || ''"
                [placeholder]="menuState.isMenuRTL() ? '350 سعرة' : '350 kcal'"
                (input)="updateItem(sIdx, iIdx, 'calories', $event)"
              />
            </div>
          }
          @if (branding().showAllergens) {
            <div class="flex items-center gap-1 w-full max-w-full overflow-hidden">
              <span class="opacity-50 text-[9px] whitespace-nowrap pt-0.5 shrink-0">{{ menuState.isMenuRTL() ? 'مسببات الحساسية:' : 'Allergens:' }}</span>
              <input
                class="bg-transparent border-b border-dashed border-gray-300 focus:outline-none px-1 hover:bg-black/5 flex-grow"
                [class]="align === 'center' ? 'text-center' : (menuState.isMenuRTL() ? 'text-right' : 'text-left')"
                [value]="item.tags?.join(', ') || ''"
                [placeholder]="menuState.isMenuRTL() ? 'القمح, الحليب' : 'Wheat, Dairy'"
                (input)="updateItemTags(sIdx, iIdx, $event)"
              />
            </div>
          }
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    @media print {
      :host {
        display: block !important;
        width: 100% !important;
        height: auto !important;
        overflow: visible !important;
        background: white !important;
        padding: 0 !important;
        margin: 0 !important;
      }

      /* Show ALL pages during print, even hidden ones */
      .menu-page {
        display: block !important;
        visibility: visible !important;
        position: relative !important;
        page-break-after: always !important;
        page-break-inside: avoid !important;
        break-after: page !important;
        break-inside: avoid !important;
        width: 210mm !important;
        height: 297mm !important;
        margin: 0 !important;
        padding: 0 !important;
        overflow: hidden !important;
        box-shadow: none !important;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }

      .menu-page:last-child {
        page-break-after: auto !important;
        break-after: auto !important;
      }

      /* Critical: Force hidden pages to show */
      .menu-page.hidden {
        display: block !important;
        visibility: visible !important;
      }

      /* Hide interactive elements */
      .no-print,
      .group\\/img > div:last-child,
      .group\\/placeholder {
        display: none !important;
      }

      /* Keep inputs/textareas visible but remove borders */
      input, textarea {
        border: none !important;
        background: transparent !important;
        -webkit-appearance: none !important;
        appearance: none !important;
        resize: none !important;
      }

      input::placeholder, textarea::placeholder {
        color: transparent !important;
      }
    }
  `]
})
export class MenuPreviewComponent {
  menuState = inject(MenuStateService);
  private generationService = inject(GenerationService);
  activePageIndex = signal(0);

  menuData = computed(() => this.menuState.menuData());
  branding = computed(() => this.menuState.branding());

  layoutLabels: Record<number, { en: string; ar: string }> = {
    1: { en: 'Grid Layout', ar: 'تخطيط شبكي' },
    2: { en: 'Classic Row Layout', ar: 'تخطيط صفوف كلاسيكي' },
    3: { en: 'Motivational Layout', ar: 'تخطيط تحفيزي' },
    4: { en: 'Minimalist Layout', ar: 'تخطيط بسيط' },
    5: { en: 'Royal Layout', ar: 'تخطيط ملكي' }
  };

  pages = computed(() => {
    const data = this.menuData();
    if (!data) return [[]];

    const _pages: PageItem[][] = [];
    _pages.push([]); // Cover page

    const layout = this.menuState.menuRequest().layout;
    let limit = 6;
    if (layout === 1) limit = 4;
    else if (layout >= 3) limit = 5;

    data.sections.forEach((section, sIdx) => {
      let currentPageItems: PageItem[] = [];
      currentPageItems.push({ type: 'header', title: section.title, sIdx, isContinuation: false });

      let dishCountOnPage = 0;

      section.items.forEach((item, iIdx) => {
        if (dishCountOnPage >= limit) {
          _pages.push(currentPageItems);
          currentPageItems = [];
          dishCountOnPage = 0;
          currentPageItems.push({ type: 'header', title: section.title, sIdx, isContinuation: true });
        }
        currentPageItems.push({ type: 'dish', item, sIdx, iIdx });
        dishCountOnPage++;
      });

      if (currentPageItems.length > 0) {
        _pages.push(currentPageItems);
      }
    });

    return _pages;
  });

  getLayoutLabel(): { en: string; ar: string } {
    return this.layoutLabels[this.menuState.menuRequest().layout] || this.layoutLabels[2];
  }

  getFontClass(type: 'header' | 'body'): string {
    const layout = this.menuState.menuRequest().layout;
    const fonts = STAR_FONTS[layout] || STAR_FONTS[2];
    const isRTL = this.menuState.isMenuRTL();
    return type === 'header'
      ? (isRTL ? fonts.headerAr : fonts.header)
      : (isRTL ? fonts.bodyAr : fonts.body);
  }

  prevPage(): void {
    this.activePageIndex.update(i => Math.max(0, i - 1));
  }

  nextPage(): void {
    this.activePageIndex.update(i => Math.min(this.pages().length - 1, i + 1));
  }

  getPageHeader(page: PageItem[]): { title: string; sIdx: number } | null {
    const header = page.find(p => p.type === 'header');
    return header ? { title: (header as any).title, sIdx: (header as any).sIdx } : null;
  }

  getPageDishes(page: PageItem[]): Array<{ item: MenuItem; sIdx: number; iIdx: number }> {
    return page.filter(p => p.type === 'dish') as any[];
  }

  updateHeader(field: 'title' | 'tagline', event: Event): void {
    const input = event.target as HTMLTextAreaElement;
    const data = this.menuData();
    if (data) {
      this.menuState.setMenuData({ ...data, [field]: input.value });
    }
  }

  updateSectionTitle(sIdx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const data = this.menuData();
    if (data) {
      const sections = [...data.sections];
      sections[sIdx] = { ...sections[sIdx], title: input.value };
      this.menuState.setMenuData({ ...data, sections });
    }
  }

  updateItem(sIdx: number, iIdx: number, field: keyof MenuItem, event: Event): void {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement;
    const data = this.menuData();
    if (data) {
      const sections = [...data.sections];
      const items = [...sections[sIdx].items];

      // When name or description changes, clear visualDescription so image generation
      // uses the new description instead of stale AI-generated visual description
      if (field === 'name' || field === 'description') {
        items[iIdx] = { ...items[iIdx], [field]: input.value, visualDescription: undefined };
      } else {
        items[iIdx] = { ...items[iIdx], [field]: input.value };
      }

      sections[sIdx] = { ...sections[sIdx], items };
      this.menuState.setMenuData({ ...data, sections });
    }
  }

  updateItemTags(sIdx: number, iIdx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const tags = input.value.split(',').map(t => t.trim()).filter(t => t);
    const data = this.menuData();
    if (data) {
      const sections = [...data.sections];
      const items = [...sections[sIdx].items];
      items[iIdx] = { ...items[iIdx], tags };
      sections[sIdx] = { ...sections[sIdx], items };
      this.menuState.setMenuData({ ...data, sections });
    }
  }

  // Logo handling
  onLogoUpload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.menuState.updateBranding({ logoUrl: e.target?.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo(): void {
    this.menuState.updateBranding({ logoUrl: undefined });
  }

  // Dish image handling
  generateImage(sIdx: number, iIdx: number): void {
    const data = this.menuData();
    if (!data) return;

    // Capture the current name and description for generation
    // Use description (not visualDescription) to ensure fresh generation based on current content
    const item = data.sections[sIdx].items[iIdx];
    const itemName = item.name;
    const itemDescription = item.description;

    // Set generating flag and store the generation context to detect stale responses
    const sections = [...data.sections];
    const items = [...sections[sIdx].items];
    items[iIdx] = {
      ...items[iIdx],
      isGeneratingImage: true,
      // Store generation context to detect if item changed during generation
      _generatingForName: itemName,
      _generatingForDesc: itemDescription
    };
    sections[sIdx] = { ...sections[sIdx], items };
    this.menuState.setMenuData({ ...data, sections });

    // Call generation service with the captured values
    this.generationService.generateImage(itemName, itemDescription).subscribe({
      next: (response) => {
        const currentData = this.menuData();
        if (currentData) {
          const currentItem = currentData.sections[sIdx]?.items[iIdx];

          // Check if the item has changed during image generation (race condition)
          // If name or description changed, discard this stale image
          if (currentItem &&
              (currentItem.name !== itemName || currentItem.description !== itemDescription)) {
            console.log('Discarding stale image - dish was modified during generation');
            const updatedSections = [...currentData.sections];
            const updatedItems = [...updatedSections[sIdx].items];
            updatedItems[iIdx] = {
              ...updatedItems[iIdx],
              isGeneratingImage: false,
              _generatingForName: undefined,
              _generatingForDesc: undefined
            };
            updatedSections[sIdx] = { ...updatedSections[sIdx], items: updatedItems };
            this.menuState.setMenuData({ ...currentData, sections: updatedSections });
            return;
          }

          const updatedSections = [...currentData.sections];
          const updatedItems = [...updatedSections[sIdx].items];
          updatedItems[iIdx] = {
            ...updatedItems[iIdx],
            imageUrl: `data:image/png;base64,${response.imageData}`,
            isGeneratingImage: false,
            // Store visual description for future reference (matches the generated image)
            visualDescription: itemDescription,
            _generatingForName: undefined,
            _generatingForDesc: undefined
          };
          updatedSections[sIdx] = { ...updatedSections[sIdx], items: updatedItems };
          this.menuState.setMenuData({ ...currentData, sections: updatedSections });
        }
      },
      error: (err) => {
        console.error('Image generation failed:', err);
        const currentData = this.menuData();
        if (currentData) {
          const updatedSections = [...currentData.sections];
          const updatedItems = [...updatedSections[sIdx].items];
          updatedItems[iIdx] = {
            ...updatedItems[iIdx],
            isGeneratingImage: false,
            _generatingForName: undefined,
            _generatingForDesc: undefined
          };
          updatedSections[sIdx] = { ...updatedSections[sIdx], items: updatedItems };
          this.menuState.setMenuData({ ...currentData, sections: updatedSections });
        }
      }
    });
  }

  uploadImage(sIdx: number, iIdx: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = this.menuData();
        if (data) {
          const sections = [...data.sections];
          const items = [...sections[sIdx].items];
          items[iIdx] = { ...items[iIdx], imageUrl: e.target?.result as string };
          sections[sIdx] = { ...sections[sIdx], items };
          this.menuState.setMenuData({ ...data, sections });
        }
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage(sIdx: number, iIdx: number): void {
    const data = this.menuData();
    if (data) {
      const sections = [...data.sections];
      const items = [...sections[sIdx].items];
      items[iIdx] = { ...items[iIdx], imageUrl: undefined };
      sections[sIdx] = { ...sections[sIdx], items };
      this.menuState.setMenuData({ ...data, sections });
    }
  }
}
