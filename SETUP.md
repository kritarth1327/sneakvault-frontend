# SneakVault Frontend - Setup & Development Guide

## Overview

This is a production-ready React frontend for SneakVault, an AI-powered visual search platform for sneaker discovery. The frontend is built with:

- **React 19** - Modern UI library
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls
- **Lucide React** - Modern icon library

The design follows an **Industrial Luxury** aesthetic with a dark theme, minimalist layout, and premium interactions.

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a `.env.local` file:**
   ```bash
   # .env.local
   VITE_API_URL=http://localhost:8000/api  # Your FastAPI backend URL
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder. Deploy this folder to:
- **Vercel** (recommended - instant deployment)
- **Netlify**
- **AWS S3 + CloudFront**
- **Traditional hosting** (any static file server)

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Button.jsx      # Button component with variants
│   ├── Input.jsx       # Input field with floating labels
│   ├── ShowroomCard.jsx # Sneaker card component
│   ├── MetricPill.jsx   # Data metric display
│   ├── Layout.jsx       # Main layout wrapper
│   └── index.js         # Component exports
│
├── pages/              # Full page components
│   ├── Discover.jsx    # Browse sneakers gallery
│   ├── Upload.jsx      # Image upload interface
│   └── Results.jsx     # Display recommendations
│
├── hooks/              # Custom React hooks
│   ├── useSneakers.js  # Fetch and manage sneaker data
│   └── useRecommendations.js # Handle image uploads & recommendations
│
├── utils/              # Utility functions
│   └── api.js          # Axios instance & API config
│
├── App.jsx             # Main app with routing
├── main.jsx            # App entry point
└── index.css           # Global styles + Tailwind
```

## Component Guide

### Button
```jsx
<Button variant="primary" size="md">
  Click me
</Button>
```
**Variants:** `primary`, `secondary`, `ghost`
**Sizes:** `sm`, `md`, `lg`

### Input
```jsx
<Input
  label="Search"
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  placeholder="Type to search..."
/>
```

### ShowroomCard
```jsx
<ShowroomCard
  image={imageUrl}
  name="Nike Air Max 90"
  brand="Nike"
  price={7999}
  similarity={0.95}
  onClick={() => handleClick()}
/>
```

### MetricPill
```jsx
<MetricPill
  label="Matches"
  value="124"
  icon={Zap}
/>
```

## Styling System

The project uses **Tailwind CSS** with a custom Industrial Luxury color palette:

### Colors
- **Surfaces:** `surface`, `surface-low`, `surface-container`, `surface-container-high`
- **Text:** `on-surface`, `on-surface-variant`
- **Primary:** Pure white (`#FFFFFF`)
- **Accents:** Error states with `error` and `on-error`

### Typography
- **Display:** `text-display-lg`, `text-display-lg-mobile`
- **Headlines:** `text-headline-lg`, `text-headline-md`
- **Body:** `text-body-lg`, `text-body-md`
- **Labels:** `text-label-lg`, `text-label-sm`

Font family: **Hanken Grotesk** (loaded from Google Fonts)

### Spacing
- **Stack:** `stack-xs` (8px), `stack-sm` (16px), `stack-md` (32px), `stack-lg` (64px)
- **Gutter:** `gutter` (32px horizontal padding)
- **Margins:** `margin-mobile`, `margin-tablet`, `margin-desktop`

### Utility Classes
- `.transition-smooth` - Smooth 300ms transitions
- `.surface-card` - Card styling with border
- `.button-primary` / `.button-secondary` - Quick button styles
- `.input-base` - Base input styling
- `.label-text` - Label styling

## API Integration

The frontend communicates with your FastAPI backend via REST API. Configure the endpoint in `.env.local`:

```
VITE_API_URL=http://localhost:8000/api
```

### Required Endpoints

**1. Get all sneakers**
```
GET /api/sneakers
Returns: [{ id, name, brand, price, image_filename, colorway, description, source, source_url, isTrending }, ...]
```

**2. Get single sneaker**
```
GET /api/sneakers/{id}
Returns: { id, name, brand, price, image_filename, description, colorway, source, source_url, isTrending }
```

**3. Upload image for budget alternatives (SmartBuy)**
```
POST /api/recommendations/upload?max_price=5000
Content-Type: multipart/form-data
Body: file (image)
Returns: { matched_sneaker, matched_score, alternatives: [{ sneaker, similarity_score }], savings_range }
```

**4. Upload image for pure visual similarity**
```
POST /api/recommendations/similar
Content-Type: multipart/form-data
Body: file (image)
Returns: { recommendations: [{ sneaker, similarity_score }] }
```

*(Note: `similarity_score` and `matched_score` are returned on a `0–100` percentage scale, e.g. `89.97`, and `dataTransform.js` also normalizes `0–1` decimals safely.)*

## Customization Guide

### Changing Colors

Edit `tailwind.config.js` in the `colors` section:

```javascript
colors: {
  surface: '#141313',  // Change background
  primary: '#ffffff',  // Change accent
  // ... other colors
}
```

### Changing Typography

Edit `tailwind.config.js` in the `fontSize` section:

```javascript
fontSize: {
  'display-lg': ['64px', { /* settings */ }],
  // ... other sizes
}
```

### Changing Logo

Edit `src/components/Layout.jsx`:

```jsx
<div className="w-8 h-8 bg-primary text-on-primary rounded-lg">
  YOUR_LOGO_HERE
</div>
```

### Adding New Pages

1. Create a new file in `src/pages/YourPage.jsx`
2. Add route in `src/App.jsx`:
   ```jsx
   <Route path="/your-path" element={<YourPage />} />
   ```

### Adding New Components

1. Create in `src/components/YourComponent.jsx`
2. Export from `src/components/index.js`
3. Import in your pages

## Performance Optimization

### Image Optimization
- Images are lazy-loaded
- Use Next-gen formats (WebP) for sneaker images
- Optimize resolution: 1024x1024 or smaller

### Bundle Size
```bash
npm run build
# Check dist/ folder size
```

The production build is typically **< 200KB** (gzipped).

### Caching
- Static assets cached at build time
- API responses can be cached with React Query (future enhancement)

## Deployment

### Deploy to Vercel (Recommended)

1. **Push code to GitHub**
2. **Import project in Vercel:**
   - Go to vercel.com
   - Click "Add New" → "Project"
   - Select your repository
   - Framework: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Add Environment Variables:**
   - Add `VITE_API_URL` to Vercel project settings

4. **Deploy!**

### Deploy to Netlify

```bash
npm run build
# Drag & drop dist/ folder to Netlify
```

Or connect GitHub:
- Build command: `npm run build`
- Publish directory: `dist`

### Deploy to AWS S3 + CloudFront

```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name/
# CloudFront will automatically cache
```

## Troubleshooting

### API Connection Issues
- Check `VITE_API_URL` is correct
- Ensure backend is running
- Check CORS headers in backend

### Styles not loading
```bash
# Rebuild Tailwind cache
rm -rf node_modules/.vite
npm run dev
```

### Image upload fails
- Check file size (< 10MB)
- Verify `Content-Type: multipart/form-data`
- Check backend endpoint

## Future Enhancements

- [ ] Add React Query for better data caching
- [ ] Add user authentication
- [ ] Add wishlist/favorites feature
- [ ] Add advanced filters
- [ ] Add price comparison
- [ ] Add dark/light theme toggle
- [ ] Add PWA support for offline usage
- [ ] Add analytics tracking

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary - SneakVault 2026

## Support

For issues or questions:
1. Check this guide
2. Review React documentation
3. Check Tailwind documentation
4. Open an issue in your project repository
