// Test translation functionality with MyMemory API
const translateToArabic = async (text) => {
  if (!text || text.trim() === '') return text;
  
  try {
    const encodedText = encodeURIComponent(text);
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=es|ar`,
      {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      }
    );

    if (!response.ok) {
      console.warn(`Translation API returned status ${response.status}`);
      return text;
    }

    const data = await response.json();
    
    if (data.responseStatus === 200 && data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }
    
    console.warn('Translation API returned unexpected format');
    return text;
  } catch (error) {
    console.warn('Translation failed:', error.message);
    return text;
  }
};

// Test with sample Spanish text
const testTranslation = async () => {
  console.log('Testing LibreTranslate API...\n');
  
  const testTexts = [
    'Nuevas medidas de inmigración en España',
    'Requisitos para obtener la residencia',
    'Guía completa para extranjeros'
  ];

  for (const text of testTexts) {
    console.log(`Original (ES): ${text}`);
    const translated = await translateToArabic(text);
    console.log(`Translated (AR): ${translated}`);
    console.log('---');
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  console.log('✅ Translation test completed!');
};

testTranslation().catch(console.error);
