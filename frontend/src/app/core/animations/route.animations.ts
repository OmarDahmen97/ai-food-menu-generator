import {
  trigger,
  transition,
  style,
  query,
  animate,
  group,
  animateChild
} from '@angular/animations';

// Main route animation trigger
export const routeAnimations = trigger('routeAnimations', [
  // Login/Register to Builder/Dashboard (slide up + fade)
  transition('LoginPage => *, RegisterPage => *', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(30px) scale(0.98)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0, transform: 'translateY(-30px) scale(0.98)' }))
      ], { optional: true }),
      query(':enter', [
        animate('500ms 100ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ]),

  // Builder to Dashboard (slide right)
  transition('BuilderPage => DashboardPage', [
    style({ position: 'relative', overflow: 'hidden' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'translateX(100%)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('450ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0, transform: 'translateX(-50%)' }))
      ], { optional: true }),
      query(':enter', [
        animate('450ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ]),

  // Dashboard to Builder (slide left)
  transition('DashboardPage => BuilderPage', [
    style({ position: 'relative', overflow: 'hidden' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'translateX(-100%)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('450ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0, transform: 'translateX(50%)' }))
      ], { optional: true }),
      query(':enter', [
        animate('450ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ]),

  // Login <-> Register (crossfade with scale)
  transition('LoginPage <=> RegisterPage', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'scale(0.95)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('300ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0, transform: 'scale(1.05)' }))
      ], { optional: true }),
      query(':enter', [
        animate('400ms 100ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'scale(1)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ]),

  // Any other navigation to auth pages (slide down)
  transition('* => LoginPage, * => RegisterPage', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(-30px) scale(0.98)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0, transform: 'translateY(30px) scale(0.98)' }))
      ], { optional: true }),
      query(':enter', [
        animate('500ms 100ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ]),

  // Default fallback transition (fade with subtle scale)
  transition('* <=> *', [
    style({ position: 'relative' }),
    query(':enter, :leave', [
      style({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%'
      })
    ], { optional: true }),
    query(':enter', [
      style({ opacity: 0, transform: 'scale(0.98)' })
    ], { optional: true }),
    group([
      query(':leave', [
        animate('350ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 0 }))
      ], { optional: true }),
      query(':enter', [
        animate('400ms 50ms cubic-bezier(0.4, 0, 0.2, 1)',
          style({ opacity: 1, transform: 'scale(1)' }))
      ], { optional: true })
    ]),
    query('@*', animateChild(), { optional: true })
  ])
]);

// Additional reusable animations for components
export const fadeInAnimation = trigger('fadeIn', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateY(10px)' }),
    animate('300ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 1, transform: 'translateY(0)' }))
  ])
]);

export const slideInAnimation = trigger('slideIn', [
  transition(':enter', [
    style({ opacity: 0, transform: 'translateX(-20px)' }),
    animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 1, transform: 'translateX(0)' }))
  ])
]);

export const scaleInAnimation = trigger('scaleIn', [
  transition(':enter', [
    style({ opacity: 0, transform: 'scale(0.9)' }),
    animate('350ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 1, transform: 'scale(1)' }))
  ])
]);

export const staggerAnimation = trigger('stagger', [
  transition('* => *', [
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(15px)' }),
      animate('300ms cubic-bezier(0.4, 0, 0.2, 1)',
        style({ opacity: 1, transform: 'translateY(0)' }))
    ], { optional: true })
  ])
]);

// Language switch animation (LTR <-> RTL)
export const languageSwitchAnimation = trigger('languageSwitch', [
  // English to Arabic (slide from right)
  transition('ltr => rtl', [
    style({ opacity: 1 }),
    animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 0, transform: 'translateX(-30px) scale(0.98)' })),
    style({ transform: 'translateX(30px) scale(0.98)' }),
    animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 1, transform: 'translateX(0) scale(1)' }))
  ]),
  // Arabic to English (slide from left)
  transition('rtl => ltr', [
    style({ opacity: 1 }),
    animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 0, transform: 'translateX(30px) scale(0.98)' })),
    style({ transform: 'translateX(-30px) scale(0.98)' }),
    animate('400ms cubic-bezier(0.4, 0, 0.2, 1)',
      style({ opacity: 1, transform: 'translateX(0) scale(1)' }))
  ])
]);
