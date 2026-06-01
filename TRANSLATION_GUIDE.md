# Automatic Translation for Parainmigrantes RSS Feed

## Overview
The Parainmigrantes RSS feed articles are automatically translated from Spanish to Arabic using the **MyMemory Translation API**.

## How It Works

### 1. Translation Service
- **API**: MyMemory Translation API (https://mymemory.translated.net/)
- **Free Tier**: 1000 words per day per IP address
- **No API Key Required**: Completely free to use
- **Language Pair**: Spanish (es) → Arabic (ar)

### 2. Translation Process
When the backend fetches Parainmigrantes RSS feed:
1. Fetches articles from `https://www.parainmigrantes.info/feed/`
2. Extracts title and description from each article
3. Translates both title and description to Arabic
4. Stores both original (Spanish) and translated (Arabic) versions
5. Saves to static JSON file and uploads to Cloudinary CDN

### 3. Data Structure
Each Parainmigrantes article includes:
```json
{
  "id": "article-id",
  "title": "Translated Arabic title",
  "titleEs": "Original Spanish title",
  "description": "Translated Arabic description",
  "descriptionEs": "Original Spanish description",
  "content": "Full content (Spanish)",
  "link": "https://www.parainmigrantes.info/...",
  "pubDate": "2026-06-01T10:00:00Z",
  "image": "image-url",
  "source": "parainmigrantes.info",
  "author": "Author name"
}
```

### 4. Rate Limiting
- Delay between translations: 800ms
- Prevents API rate limiting
- Ensures reliable translation for all articles

## Files Modified

### Backend
- `backend/utils/publishStatic.js` - Added translation functions and integrated into RSS fetch
- `backend/scripts/testTranslation.js` - Test script for translation API

## Usage

### Automatic Updates
The translation happens automatically:
- On server startup
- Every 30 minutes (via scheduled job)
- When manually triggered via `/api/v1/test/trigger-uploads`

### Manual Testing
Test the translation API:
```bash
cd backend
node scripts/testTranslation.js
```

### Trigger Manual Update
```bash
curl https://crossworld-backend.onrender.com/api/v1/test/trigger-uploads
```

## Frontend Display
The frontend automatically displays the translated Arabic titles and descriptions for Parainmigrantes articles in:
- Home page news section (`src/components/home/NewsSection.jsx`)
- Articles list page (`src/pages/ArticlesList.jsx`)

## Fallback Behavior
If translation fails:
- Original Spanish text is used
- Warning logged to console
- No errors thrown (graceful degradation)

## API Limits
**MyMemory Free Tier:**
- 1000 words/day per IP
- No registration required
- Sufficient for ~30 articles with titles + descriptions

**Estimated Usage:**
- 30 articles × (10 words title + 20 words description) = ~900 words
- Well within free tier limits

## Alternative APIs (if needed)
If MyMemory reaches limits, alternatives:
1. **Google Translate API** - Requires API key, paid after free tier
2. **DeepL API** - Better quality, requires API key
3. **LibreTranslate** - Self-hosted option, completely free

## Monitoring
Check translation status in backend logs:
```
✅ Translation completed for Parainmigrantes articles
```

## Notes
- Translation quality is good for news headlines and summaries
- Original Spanish content is preserved in `titleEs` and `descriptionEs` fields
- Users can click through to original Spanish article on parainmigrantes.info
