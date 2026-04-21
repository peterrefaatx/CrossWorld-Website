# Aero Hero Component Integration Guide

## ✅ Integration Complete!

The Aero Hero component has been successfully integrated into your CrossWorld Website project.

## 📁 Files Created

1. **Component**: `src/components/ui/aero-hero.jsx`
2. **Demo Page**: `src/pages/AeroHeroDemo.jsx`
3. **Route Added**: `/aero-hero-demo`

## 🎨 Customizations Made

The component was adapted to match your CrossWorld theme:

### Colors
- **Background**: Your deep navy `#011420` and `#032c48`
- **Accent**: Your orange `#EA580C` (accent color)
- **Text**: White for contrast

### Typography
- Used your `font-changa` for headings (Arabic font)
- Maintained responsive text sizing

### Content
- **Heading**: "شريكك القانوني للإقامة في إسبانيا"
- **Description**: "نساعد المحترفين والعائلات على الانتقال والاستقرار في إسبانيا بشكل قانوني"
- **CTA Button**: "ابدأ رحلتك" (Start Your Journey)

### Background Image
- Used Unsplash stock image of a professional team/office setting
- Added dark overlay (40% black) for text readability

## 🚀 How to Use

### View the Demo
Navigate to: `http://localhost:5173/aero-hero-demo`

### Use in Your Pages

#### Option 1: Replace Existing Hero
```jsx
import AeroHero from "@/components/ui/aero-hero";

export default function YourPage() {
  return (
    <div>
      <AeroHero />
      {/* Rest of your content */}
    </div>
  );
}
```

#### Option 2: Customize the Component
```jsx
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CustomHero() {
  return (
    <section className="relative flex h-screen w-full items-center justify-center">
      {/* Grid Overlay */}
      <div className="absolute inset-0 z-10 size-full">
        <div className="grid w-full grid-cols-12 divide-x divide-white/20">
          <div className="col-span-1 h-screen" />
          <div className="col-span-3 h-screen" />
          <div className="col-span-4 h-screen" />
          <div className="col-span-3 h-screen" />
          <div className="col-span-1 h-screen" />
        </div>
      </div>

      {/* Your custom background */}
      <div
        className="absolute inset-0 bg-center bg-cover"
        style={{
          backgroundImage: "url(YOUR_IMAGE_URL)",
        }}
      >
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Your custom content */}
      <div className="relative z-20 max-w-5xl px-6 text-center text-white">
        <h1 className="text-5xl md:text-6xl lg:text-8xl font-bold mb-6">
          Your Heading
        </h1>
        <p className="text-lg md:text-xl mb-8">
          Your description
        </p>
        <Button>Your CTA</Button>
      </div>
    </section>
  );
}
```

## 🎯 Component Features

### 1. Grid Overlay
- Creates a sophisticated architectural grid
- 12-column layout with vertical dividers
- Adds depth and structure to the design

### 2. Background Image
- Full-screen background with parallax-ready structure
- Dark overlay for text contrast
- Easy to swap images

### 3. Animated CTA Button
- Two-part button with icon animation
- Smooth color transitions on hover
- Arrow icon slides in/out effect
- Fully accessible with keyboard navigation

### 4. Responsive Design
- Mobile: Smaller text, adjusted spacing
- Tablet: Medium text sizes
- Desktop: Large, impactful typography
- Full-screen height on all devices

## 🔧 Customization Options

### Change Background Image
```jsx
style={{
  backgroundImage: "url(https://your-image-url.com/image.jpg)",
}}
```

### Adjust Overlay Darkness
```jsx
<div className="absolute inset-0 bg-black/40" /> {/* 40% = 0.4 opacity */}
<div className="absolute inset-0 bg-black/60" /> {/* Darker */}
<div className="absolute inset-0 bg-black/20" /> {/* Lighter */}
```

### Change Grid Columns
```jsx
<div className="grid w-full grid-cols-12 divide-x divide-white/20">
  <div className="col-span-2 h-screen" /> {/* Wider columns */}
  <div className="col-span-8 h-screen" />
  <div className="col-span-2 h-screen" />
</div>
```

### Modify Button Colors
```jsx
<span className="rounded-full bg-accent px-6 py-3 text-white 
  group-hover:bg-[#032c48] group-hover:text-accent">
  {/* Change bg-accent and hover colors */}
</span>
```

### Change Button Link
```jsx
<a href="#contact">  {/* Change to your target section */}
  {/* Button content */}
</a>
```

## 📱 Responsive Breakpoints

- **Mobile**: `< 768px` - Single column, smaller text
- **Tablet**: `768px - 1024px` - Medium text, adjusted grid
- **Desktop**: `> 1024px` - Full size, large typography

## ♿ Accessibility Features

- ✅ Semantic HTML structure
- ✅ Keyboard navigation support
- ✅ High contrast text (white on dark)
- ✅ Focus states on interactive elements
- ✅ Screen reader friendly

## 🎨 Design Principles Used

1. **Visual Hierarchy**: Large heading → Description → CTA
2. **Contrast**: Dark background with white text
3. **Depth**: Grid overlay creates layers
4. **Motion**: Subtle button animations
5. **Whitespace**: Generous padding for breathing room

## 🔄 Integration with Existing Pages

### Replace Home Hero
```jsx
// In src/pages/Home.jsx
import AeroHero from "@/components/ui/aero-hero";

export default function Home() {
  return (
    <div>
      <AeroHero />
      {/* Keep your existing sections */}
      <ServicesSection />
      <TestimonialsSection />
      {/* ... */}
    </div>
  );
}
```

### Use in Service Pages
```jsx
// In src/pages/NomadasDigitales.jsx
import AeroHero from "@/components/ui/aero-hero";

export default function NomadasDigitales() {
  return (
    <div>
      <AeroHero />
      {/* Service-specific content */}
    </div>
  );
}
```

## 📦 Dependencies Installed

- ✅ `@base-ui/react` - For advanced button functionality
- ✅ `lucide-react` - Already installed (for ArrowUpRight icon)
- ✅ `class-variance-authority` - Already installed
- ✅ `tailwind-merge` - Already installed

## 🎯 Next Steps

1. **Test the demo**: Visit `/aero-hero-demo` to see it in action
2. **Customize content**: Update text, colors, and images
3. **Replace existing hero**: Integrate into your Home page
4. **Add more variants**: Create service-specific versions
5. **Optimize images**: Use WebP format for better performance

## 💡 Pro Tips

- Use high-quality images (1920x1080 minimum)
- Keep text concise and impactful
- Test on mobile devices for touch interactions
- Consider adding video background for premium feel
- Use lazy loading for background images

## 🐛 Troubleshooting

### Button not working?
- Check that the link href matches your route
- Verify Button component is imported correctly

### Grid not showing?
- Ensure `divide-white/20` has sufficient contrast
- Try increasing opacity: `divide-white/40`

### Image not loading?
- Verify image URL is accessible
- Check CORS settings if using external images
- Use Unsplash or local images

## 📞 Support

If you need help customizing this component, just ask! I can help you:
- Change colors and styling
- Add animations
- Integrate with other pages
- Create variants for different services
- Optimize performance

---

**Created**: April 21, 2026
**Component Version**: 1.0
**Project**: CrossWorld Website
