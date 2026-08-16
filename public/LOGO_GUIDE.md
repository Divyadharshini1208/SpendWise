# SpendWise Logo - Brand Guide

## Overview
The SpendWise logo features the **Indian Rupee symbol (₹)** integrated into a modern, premium circular badge design. The logo communicates financial management, savings, and budgeting while maintaining a clean, minimal aesthetic suitable for a modern fintech application.

---

## Logo Files

### 1. **logo.svg** - Primary Logo
- **Purpose**: Main logo for all applications
- **Dimensions**: 200x200px (square)
- **Background**: Transparent (use on dark navy/purple backgrounds)
- **Usage**: Dashboard, splash screens, primary branding
- **Features**: 
  - Circular badge design with ₹ symbol
  - Dark navy/purple gradient
  - Subtle glow effects
  - Premium appearance

### 2. **logo-with-text.svg** - Horizontal Logo with Branding
- **Purpose**: Logo with "SpendWise" text and tagline
- **Dimensions**: 300x200px (horizontal layout)
- **Background**: Transparent (use on dark backgrounds)
- **Usage**: Login screen, marketing materials, header graphics
- **Features**:
  - Icon on left, text on right
  - "SpendWise" in bold sans-serif
  - Tagline: "SPEND SMARTER. MANAGE BETTER."
  - Professional appearance

### 3. **icon.svg** - App Icon Version
- **Purpose**: Compact icon for navbar, favicon, app launcher
- **Dimensions**: 180x180px (square with rounded corners)
- **Background**: Built-in gradient background (self-contained)
- **Usage**: 
  - Browser favicon (32x32, 64x64)
  - Mobile app icon (192x192, 512x512)
  - Navbar logo (48x48, 64x64)
  - Dashboard tab icon
- **Features**:
  - Rounded corners for modern appearance
  - Works well at all sizes (16px - 512px)
  - Self-contained with background
  - High contrast for small sizes

### 4. **logo-light.svg** - Light Background Version
- **Purpose**: Use on light or white backgrounds
- **Dimensions**: 200x200px (square)
- **Background**: Light purple (#f3e8ff)
- **Usage**: Light mode interfaces, printed materials, light UI sections
- **Features**:
  - Purple gradients instead of white
  - Light lavender background
  - Professional fintech appearance

---

## Color Palette

### Dark Mode (Primary)
- **Background**: Dark Navy (#1a1a3e, #0f0f25)
- **Accent 1**: Bright Purple (#7c3aed)
- **Accent 2**: Deep Purple (#6d28d9)
- **Symbol Color**: Bright White (#ffffff)
- **Secondary**: Light Purple (#e0e7ff)

### Light Mode (Alternative)
- **Background**: Light Lavender (#f3e8ff)
- **Accent 1**: Medium Purple (#7c3aed)
- **Accent 2**: Deep Purple (#6d28d9)
- **Border**: Light Gray (#ddd6fe)

---

## Implementation in SpendWise

### Option 1: Replace Navbar Logo (Recommended)
Update `src/components/Navbar.jsx`:
```jsx
import logo from '../../public/icon.svg';

// In Navbar component:
<img src={logo} alt="SpendWise" className="navbar-logo" style={{width: '40px', height: '40px'}} />
```

### Option 2: Use Logo with Text on Login Screen
Update `src/pages/Login.jsx`:
```jsx
import logoWithText from '../../public/logo-with-text.svg';

// In component:
<img src={logoWithText} alt="SpendWise" style={{maxWidth: '300px', margin: '0 auto'}} />
```

### Option 3: App Icon/Favicon
Add to `index.html`:
```html
<link rel="icon" type="image/svg+xml" href="/icon.svg" />
<link rel="apple-touch-icon" href="/icon.svg" />
```

### Option 4: Dashboard Welcome Section
Use the square logo (logo.svg or logo-light.svg) in dashboard cards or welcome sections.

---

## Design Specifications

### Logo Characteristics
- **Shape**: Circular badge with ₹ symbol
- **Style**: Minimal, modern fintech aesthetic
- **Symmetry**: Perfectly centered
- **Proportions**: ₹ symbol at 60-70% of circle diameter
- **Glow Effect**: Subtle radial glow for depth
- **Stroke Width**: 1-2px for borders, 4-6px for symbol

### Typography (when used with text)
- **Font Family**: Segoe UI, Helvetica Neue, Arial (sans-serif)
- **Weight**: Bold (700)
- **Color**: White (#ffffff) on dark backgrounds
- **Tagline**: Light Purple (#a78bfa), uppercase, letter-spaced

### Responsive Scaling
- **Very Small (16-32px)**: Use icon.svg only
- **Small (33-64px)**: Use icon.svg or logo.svg
- **Medium (65-128px)**: All versions work
- **Large (129px+)**: logo-with-text.svg recommended

---

## Usage Guidelines

### ✅ DO:
- Use the icon version (icon.svg) for small spaces
- Maintain the circular badge shape
- Keep the ₹ symbol prominent and recognizable
- Use dark backgrounds with the primary logo
- Use light backgrounds with logo-light.svg
- Maintain clear space around logo (min 10% of logo width)
- Preserve the glow and depth effects

### ❌ DON'T:
- Stretch or distort the logo
- Change the color palette significantly
- Remove the ₹ symbol
- Use on heavily patterned backgrounds
- Scale to less than 32px without testing readability
- Rotate or flip the logo
- Add shadows or additional effects

---

## File Formats Available

### SVG (Vector)
- **Best for**: Web use, scalability, responsive design
- **Files**: logo.svg, logo-with-text.svg, icon.svg, logo-light.svg
- **Advantages**: Infinitely scalable, small file size, animatable

### PNG Export Options (for reference)
If you need PNG versions, export from SVG:
- **icon.png**: 512x512px for app stores
- **logo.png**: 400x400px for general use
- **favicon.png**: 32x32px for browser tab

---

## Accessibility

- ✓ High contrast (white ₹ on purple background)
- ✓ Clear at all sizes above 24px
- ✓ SVG format ensures crisp rendering
- ✓ Recognizable symbol (familiar Indian Rupee icon)
- ✓ Works in monochrome (purple tones)

---

## Integration Checklist

- [ ] Replace navbar logo with icon.svg (40x40px)
- [ ] Update favicon in index.html
- [ ] Add logo-with-text.svg to login/splash screens
- [ ] Test scaling at 32px, 64px, 128px, 256px, 512px
- [ ] Verify colors match existing dark navy/purple theme
- [ ] Test on light and dark backgrounds
- [ ] Update any hardcoded logo references
- [ ] Test on mobile devices
- [ ] Verify in production build

---

## Notes
- All SVG files use relative paths and can be served from the `/public` folder
- Logo files are optimized for web (minimal code, efficient rendering)
- The design is production-ready and matches modern fintech applications
- Color palette aligns with SpendWise's existing visual identity
- ₹ symbol remains recognizable at 24px and above

**Logo Version**: 1.0  
**Date**: 2026-08-16  
**Format**: SVG (vector)  
**Color Mode**: Dark/Light variants
