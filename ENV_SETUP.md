# Environment Variables Setup Guide

## Analysis Summary

After analyzing all files in the GlobeTrotter frontend codebase, here are the environment variables needed:

---

## ✅ REQUIRED Environment Variables

### `NEXT_PUBLIC_API_URL`
- **Location Used**: `src/lib/api.ts` (line 5)
- **Default Value**: `http://localhost:8000`
- **Description**: Backend API base URL
- **Usage**: All API calls use this as the base URL
- **Example**: `http://localhost:8000` or `https://api.globetrotter.com`

**Code Reference:**
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
```

---

## ⚠️ OPTIONAL Environment Variables (Not Currently Used)

The following variables were mentioned in the requirements but are **NOT currently implemented** in the codebase. You can add them if needed for future features:

### `NEXT_PUBLIC_MAPBOX_KEY`
- **Status**: Not implemented
- **Purpose**: Mapbox API key for map integration
- **Where to use**: Could be used for map visualizations in trip views

### `NEXT_PUBLIC_GOOGLE_PLACES`
- **Status**: Not implemented  
- **Purpose**: Google Places API key for enhanced city search
- **Where to use**: Could enhance the city search functionality in itinerary builder

---

## 📝 Environment File Template

Create a `.env.local` file in the root directory with:

```env
# REQUIRED - Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# OPTIONAL - Map/Places APIs (for future use)
# NEXT_PUBLIC_MAPBOX_KEY=your_mapbox_key_here
# NEXT_PUBLIC_GOOGLE_PLACES=your_google_places_key_here
```

---

## 🔍 Complete File Analysis

### Files Checked for Environment Variables:

1. ✅ `src/lib/api.ts` - Contains `NEXT_PUBLIC_API_URL`
2. ✅ `src/app/layout.tsx` - No env vars
3. ✅ `src/app/page.tsx` - No env vars
4. ✅ `src/app/login/page.tsx` - No env vars
5. ✅ `src/app/signup/page.tsx` - No env vars
6. ✅ `src/app/dashboard/page.tsx` - No env vars
7. ✅ `src/app/trips/page.tsx` - No env vars
8. ✅ `src/app/trips/new/page.tsx` - No env vars
9. ✅ `src/app/trips/[id]/page.tsx` - No env vars
10. ✅ `src/app/trips/[id]/edit/page.tsx` - No env vars
11. ✅ `src/app/public/trip/[publicId]/page.tsx` - No env vars
12. ✅ `src/components/Navbar.tsx` - No env vars
13. ✅ `src/components/BudgetBreakdown.tsx` - No env vars
14. ✅ `src/contexts/AuthContext.tsx` - No env vars
15. ✅ `next.config.ts` - No env vars
16. ✅ `package.json` - No env vars

### Environment Variable Usage Summary:

| Variable | Status | Required | Default | Used In |
|----------|--------|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | ✅ Implemented | ✅ Yes | `http://localhost:8000` | `src/lib/api.ts` |
| `NEXT_PUBLIC_MAPBOX_KEY` | ❌ Not implemented | ❌ No | N/A | N/A |
| `NEXT_PUBLIC_GOOGLE_PLACES` | ❌ Not implemented | ❌ No | N/A | N/A |

---

## 🚀 Setup Instructions

1. **Create `.env.local` file** in the project root:
   ```bash
   # Copy and edit
   cp .env.example .env.local  # if .env.example exists
   # OR create new file
   ```

2. **Add the required variable**:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```
   Replace `http://localhost:8000` with your actual backend API URL.

3. **Restart the development server**:
   ```bash
   npm run dev
   ```

4. **For production**, set environment variables in your hosting platform:
   - Vercel: Project Settings → Environment Variables
   - Netlify: Site Settings → Build & Deploy → Environment
   - Other platforms: Refer to their documentation

---

## 📌 Important Notes

1. **NEXT_PUBLIC_ prefix**: Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Only use this prefix for non-sensitive values.

2. **Security**: 
   - ✅ Safe: `NEXT_PUBLIC_API_URL` (public API endpoint)
   - ❌ Never: API keys, secrets, or tokens should NOT use `NEXT_PUBLIC_` prefix

3. **Token Storage**: Authentication tokens are stored in `localStorage` (client-side), NOT in environment variables.

4. **File Priority**: Next.js loads env files in this order:
   - `.env.local` (highest priority, gitignored)
   - `.env.development` / `.env.production`
   - `.env` (lowest priority)

---

## 🔧 Current Implementation Details

### API Configuration
- **File**: `src/lib/api.ts`
- **Function**: All API calls use `API_BASE_URL` from environment
- **Fallback**: Defaults to `http://localhost:8000` if not set
- **Authentication**: Uses Bearer tokens from localStorage (not env vars)

### No Server-Side Environment Variables Needed
All environment variables are client-side (`NEXT_PUBLIC_*`) since this is a frontend-only application that calls an external backend API.

---

## ✅ Verification

To verify your environment variables are loaded correctly:

1. Check browser console (no errors)
2. Check Network tab - API calls should go to the correct URL
3. Test API connection - try logging in or fetching trips

---

**Last Updated**: Based on complete codebase analysis
**Total Files Analyzed**: 16+ files
**Environment Variables Found**: 1 (NEXT_PUBLIC_API_URL)

